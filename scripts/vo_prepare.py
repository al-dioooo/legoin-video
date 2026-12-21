# /// script
# requires-python = "==3.11.*"
# dependencies = [
#   "deepfilternet==0.5.6",
#   "torch==2.0.1",
#   "torchaudio==2.0.2",
#   "numpy==1.26.4",
#   "scipy==1.13.1",
#   "soundfile==0.12.1",
#   "pyloudnorm==0.1.1",
#   "imageio-ffmpeg==0.6.0",
# ]
# [[tool.uv.index]]
# name = "pytorch-cpu"
# url = "https://download.pytorch.org/whl/cpu"
# explicit = true
# [tool.uv.sources]
# torch = { index = "pytorch-cpu" }
# torchaudio = { index = "pytorch-cpu" }
# ///
"""Turn the recorded VO originals into the clips the video plays.

    pnpm vo:prepare [SOURCE_DIR]     default $VO_SRC, else ../.orchestration/vo-recorded-src

Reads SOURCE_DIR/01.m4a … 11.m4a and leaves them untouched. Writes
public/vo/recorded/NN.wav (48 kHz, 24-bit, mono) and prep-report.json. Per clip:

1. Decode with a pinned static ffmpeg and downmix to mono (mid).
2. Drop the first 0.15 s: AAC priming and the click where the room tone switches on.
3. High-pass at 80 Hz (zero-phase Butterworth) against the rumble.
4. Denoise with DeepFilterNet3, limited to 12 dB so consonants keep their detail, then
   lower the pauses a further 12 dB with a downward expander keyed on speech found in a
   full-strength DeepFilterNet3 pass.
5. Trim to 0.3 s of room tone before the first word and after the last, padding with the
   clip's own room tone where the file stops sooner. Pauses longer than 0.40 s are cut to
   0.40 s inside the silence, joined with an equal-power crossfade.
6. Normalise to the same integrated loudness, with a look-ahead limiter holding the true
   peak under the ceiling.
7. Fade in over 10 ms and out over 30 ms.

Speech is found with a gate on 10 ms RMS after a 120 Hz–6 kHz band-pass, 40 dB under the
clip's loudest frame. The report gives each clip's levels, spans, pause cuts and the
room-tone floor before and after, plus the edit list that maps clip time to source time.
"""

import json
import os
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg
import numpy as np
import pyloudnorm
import soundfile
import torch
from df.enhance import enhance, init_df
from scipy import ndimage, signal

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public/vo/recorded"
SR = 48_000
CLIPS = [f"{n:02d}" for n in range(1, 12)]

CLICK = 0.15
HIGH_PASS = 80
# DeepFilterNet at 20–28 dB took the pauses under −60 dBFS but blurred consonants: the
# prepared clips aligned worse than the source and the free transcript misheard words
# ("unduh", "warnanya") that it heard right in the source. So it stops at 12 dB, mixing
# a quarter of the source back in, and the expander does the rest in the pauses only.
ATTEN_LIM_DB = 12
PAUSE_DB = -12
# Speech plus this much each side stays at full level; the gain ramps over EXPAND_RAMP.
EXPAND_GUARD = 0.06
EXPAND_RAMP = 0.04
GATE_BELOW_PEAK = 40
# The noisy source needs an absolute gate above its −43 dBFS floor.
RAW_GATE_DBFS = -32
HOP = 0.01
ROOM_TONE = 0.3
MAX_PAUSE = 0.40
CROSSFADE = 0.02
TARGET_LUFS = -16.0
CEILING_DBTP = -1.5
FADE_IN = 0.010
FADE_OUT = 0.030
# Pause frames this close to speech are left out of the floor, so decays don't count.
FLOOR_GUARD = 0.06

db = lambda x: 20 * np.log10(np.maximum(x, 1e-12))
rms = lambda x: float(np.sqrt(np.mean(np.square(x)))) if len(x) else 0.0


def decode(path: Path) -> np.ndarray:
    raw = subprocess.run(
        [imageio_ffmpeg.get_ffmpeg_exe(), "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
        check=True,
        capture_output=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)


def true_peak(x: np.ndarray) -> float:
    return float(db(np.abs(signal.resample_poly(x, 4, 1)).max()))


def loudness(x: np.ndarray) -> float:
    return float(pyloudnorm.Meter(SR).integrated_loudness(x))


def speech_regions(x: np.ndarray, gate: float | None = None) -> list[tuple[float, float]]:
    """(start, end) seconds of speech: band-passed 10 ms RMS above the gate, by default
    GATE_BELOW_PEAK under the loudest frame."""
    band = signal.sosfiltfilt(signal.butter(4, [120, 6000], "bandpass", fs=SR, output="sos"), x)
    hop = int(HOP * SR)
    frames = len(band) // hop
    level = db(np.sqrt(np.mean(np.square(band[: frames * hop].reshape(frames, hop)), axis=1)))
    loud = level > (level.max() - GATE_BELOW_PEAK if gate is None else gate)
    # Ignore blips shorter than 30 ms (mouth clicks) and bridge dips shorter than 60 ms.
    loud = ndimage.binary_closing(loud, np.ones(6))
    loud = ndimage.binary_opening(loud, np.ones(3))
    labels, count = ndimage.label(loud)
    return [(s.start * HOP, s.stop * HOP) for (s,) in ndimage.find_objects(labels)][:count]


def pause_floor(x: np.ndarray, regions: list[tuple[float, float]]) -> dict:
    """Full-band RMS of the room tone in each pause, lead and tail included."""
    edges = [(0.0, regions[0][0])] + [(a[1], b[0]) for a, b in zip(regions, regions[1:])] + [(regions[-1][1], len(x) / SR)]
    pauses = []
    for start, end in edges:
        start, end = start + FLOOR_GUARD, end - FLOOR_GUARD
        if end - start >= 0.05:
            pauses.append(round(float(db(rms(x[int(start * SR) : int(end * SR)]))), 1))
    return {"medianDbfs": round(float(np.median(pauses)), 1), "worstDbfs": max(pauses), "pauses": len(pauses)}


def pause_gain(n: int, regions: list[tuple[float, float]]) -> np.ndarray:
    """PAUSE_DB in the pauses and 1 over speech and its guard, with Hann-smoothed ramps."""
    gain = np.full(n, 10 ** (PAUSE_DB / 20))
    for start, end in regions:
        gain[max(0, int((start - EXPAND_GUARD) * SR)) : int((end + EXPAND_GUARD) * SR)] = 1.0
    window = np.hanning(int(EXPAND_RAMP * SR))
    return np.convolve(gain, window / window.sum(), mode="same")


def equal_power_join(a: np.ndarray, b: np.ndarray) -> np.ndarray:
    n = int(CROSSFADE * SR)
    t = np.linspace(0, np.pi / 2, n)
    return np.concatenate([a[:-n], a[-n:] * np.cos(t) + b[:n] * np.sin(t), b[n:]])


def limit(x: np.ndarray, ceiling_db: float) -> np.ndarray:
    """Look-ahead peak limiter on the 4× oversampled signal: 1.5 ms attack, 60 ms release."""
    ceiling = 10 ** (ceiling_db / 20)
    peaks = np.abs(signal.resample_poly(x, 4, 1)).reshape(-1, 4).max(axis=1)[: len(x)]
    need = np.minimum(1.0, ceiling / np.maximum(peaks, 1e-12))
    if need.min() >= 1.0:
        return x
    look = int(0.0015 * SR)
    gain = ndimage.minimum_filter1d(need, 2 * look + 1)
    gain = np.convolve(gain, np.ones(look + 1) / (look + 1), mode="same")
    gain = np.minimum(gain, ndimage.minimum_filter1d(need, 2 * look + 1))
    release = 1 - np.exp(-1 / (0.06 * SR))
    for i in range(1, len(gain)):
        gain[i] = min(gain[i], gain[i - 1] + (1 - gain[i - 1]) * release)
    return x * gain


def prepare(clip: str, source: Path, model, df_state) -> dict:
    stereo = decode(source)
    raw = stereo.mean(axis=1)
    mono = raw[int(CLICK * SR) :]
    # Raw measurements skip the click too, in source time.
    raw_regions = speech_regions(mono, RAW_GATE_DBFS)
    if raw_regions[0][0] < ROOM_TONE:
        raise SystemExit(f"{clip}: speech starts {raw_regions[0][0]:.2f} s after the click, inside the lead-in")
    filtered = signal.sosfiltfilt(signal.butter(4, HIGH_PASS, "highpass", fs=SR, output="sos"), mono)
    denoise = lambda limit: enhance(model, df_state, torch.from_numpy(filtered.astype(np.float32))[None], atten_lim_db=limit)[0].numpy().astype(np.float64)
    regions = speech_regions(denoise(None))
    clean = denoise(ATTEN_LIM_DB) * pause_gain(len(filtered), regions)
    first, last = regions[0][0], regions[-1][1]
    # Keep-list of (start, end) in `clean` time; joins between them crossfade.
    keep, cuts = [], []
    at = first - ROOM_TONE
    half = MAX_PAUSE / 2 + CROSSFADE / 2
    for (_, end), (start, _) in zip(regions, regions[1:]):
        if start - end > MAX_PAUSE:
            keep.append((at, end + half))
            cuts.append(round(start - end - MAX_PAUSE, 3))
            at = start - half
    tail_end = last + ROOM_TONE
    keep.append((at, min(tail_end, len(clean) / SR)))

    pieces = [clean[int(a * SR) : int(b * SR)] for a, b in keep]
    out = pieces[0]
    for piece in pieces[1:]:
        out = equal_power_join(out, piece)
    padded = max(0.0, tail_end - len(clean) / SR)
    if padded > 0:
        # The file stops before 0.3 s of room tone: continue with the clip's own lead-in.
        tone = clean[int(0.05 * SR) : int((first - 0.1) * SR)]
        out = equal_power_join(out, tone[: int((padded + CROSSFADE) * SR)])

    unlimited_peak = true_peak(out)
    gain_db = 0.0
    for _ in range(3):
        step = TARGET_LUFS - loudness(out)
        gain_db += step
        out = limit(out * 10 ** (step / 20), CEILING_DBTP)
    fade_in, fade_out = int(FADE_IN * SR), int(FADE_OUT * SR)
    out[:fade_in] *= np.sin(np.linspace(0, np.pi / 2, fade_in))
    out[-fade_out:] *= np.cos(np.linspace(0, np.pi / 2, fade_out))
    soundfile.write(OUT / f"{clip}.wav", out.astype(np.float32), SR, subtype="PCM_24")

    out_regions = speech_regions(out)
    # Clip time → source time: each kept piece's start in the clip and in the .m4a.
    edits, t = [], 0.0
    for i, (a, b) in enumerate(keep):
        edits.append({"clip": round(t, 4), "source": round(a + CLICK, 4), "length": round(b - a, 4)})
        t += b - a - CROSSFADE
    return {
        "source": source.name,
        "raw": {
            "duration": round(len(raw) / SR, 3),
            "lufs": round(loudness(raw), 1),
            "truePeakDbtp": round(true_peak(raw), 1),
            "speechStart": round(raw_regions[0][0] + CLICK, 2),
            "speechEnd": round(raw_regions[-1][1] + CLICK, 2),
            "speechSpan": round(raw_regions[-1][1] - raw_regions[0][0], 2),
            "endGap": round(len(mono) / SR - raw_regions[-1][1], 3),
            "floor": pause_floor(mono, raw_regions),
        },
        "pausesCut": len(cuts),
        "pauseTimeRemoved": round(sum(cuts), 2),
        "roomTonePadded": round(padded, 3),
        "gainDb": round(gain_db, 1),
        "limiterMaxDb": round(max(0.0, unlimited_peak + gain_db - CEILING_DBTP), 1),
        "prepared": {
            "file": f"vo/recorded/{clip}.wav",
            "duration": round(len(out) / SR, 3),
            "lufs": round(loudness(out), 1),
            "truePeakDbtp": round(true_peak(out), 1),
            "speechStart": round(out_regions[0][0], 2),
            "speechEnd": round(out_regions[-1][1], 2),
            "speechSpan": round(out_regions[-1][1] - out_regions[0][0], 2),
            "floor": pause_floor(out, out_regions),
        },
        "edits": edits,
    }


def main() -> None:
    source_dir = Path(sys.argv[1] if len(sys.argv) > 1 else os.environ.get("VO_SRC", ROOT.parent / ".orchestration/vo-recorded-src"))
    torch.set_num_threads(int(os.environ.get("TORCH_THREADS", 6)))
    model, df_state, _ = init_df(model_base_dir="DeepFilterNet3", log_level="WARNING")
    OUT.mkdir(parents=True, exist_ok=True)
    clips = {}
    for clip in CLIPS:
        clips[clip] = prepare(clip, source_dir / f"{clip}.m4a", model, df_state)
        c = clips[clip]
        print(
            f"{clip}  span {c['raw']['speechSpan']:5.2f} → {c['prepared']['speechSpan']:5.2f} s  "
            f"cut {c['pauseTimeRemoved']:.2f} s  {c['prepared']['lufs']} LUFS  {c['prepared']['truePeakDbtp']} dBTP  "
            f"floor {c['raw']['floor']['medianDbfs']} → {c['prepared']['floor']['medianDbfs']} dBFS"
        )
    report = {
        "settings": {
            "ffmpeg": imageio_ffmpeg.get_ffmpeg_version(),
            "denoiser": f"DeepFilterNet3 (deepfilternet 0.5.6), atten_lim_db={ATTEN_LIM_DB}",
            "pauseExpander": f"{PAUSE_DB} dB outside speech ±{EXPAND_GUARD} s, {EXPAND_RAMP} s ramps, keyed on a full-strength DeepFilterNet3 pass",
            "clickSkip": CLICK,
            "highPassHz": HIGH_PASS,
            "speechGate": f"10 ms RMS, 120 Hz–6 kHz, {GATE_BELOW_PEAK} dB under the loudest frame ({RAW_GATE_DBFS} dBFS on the source)",
            "roomTone": ROOM_TONE,
            "maxPause": MAX_PAUSE,
            "crossfade": CROSSFADE,
            "targetLufs": TARGET_LUFS,
            "ceilingDbtp": CEILING_DBTP,
            "fades": [FADE_IN, FADE_OUT],
            "floor": f"full-band RMS of each pause, {FLOOR_GUARD} s clear of speech; median and worst over the clip",
        },
        "clips": clips,
    }
    (OUT / "prep-report.json").write_text(json.dumps(report, indent=1, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
