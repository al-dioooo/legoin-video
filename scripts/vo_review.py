# /// script
# requires-python = "==3.11.*"
# dependencies = [
#   "numpy==1.26.4",
#   "scipy==1.13.1",
#   "soundfile==0.12.1",
#   "matplotlib==3.9.2",
#   "imageio-ffmpeg==0.6.0",
# ]
# ///
"""Spectrograms of the recorded VO before and after `pnpm vo:prepare`, for review.

    pnpm vo:review [SOURCE_DIR]     default $VO_SRC, else ../.orchestration/vo-recorded-src

Run after `pnpm vo:align`. Writes review/vo-prep/*.png, each the source (level-matched by
the prep's gain) beside the prepared clip on one colour scale: a pause, the "s"-heavy words
"sembilan", "saling" and "atas", and the last half second of 03 and 05, which stop close to
the end of their files, beside 08's for a natural ending. Prints the source's last 100 ms
in 10 ms RMS steps, full band and 4–12 kHz, for the truncation check.
"""

import json
import os
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import soundfile
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent
CLIPS = ROOT / "public/vo/recorded"
OUT = ROOT / "review/vo-prep"
SR = 48_000
TOP_HZ = 16_000


def decode(path: Path) -> np.ndarray:
    raw = subprocess.run(
        [imageio_ffmpeg.get_ffmpeg_exe(), "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
        check=True,
        capture_output=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def to_source(edits: list[dict], t: float) -> float:
    piece = [e for e in edits if e["clip"] <= t][-1]
    return piece["source"] + t - piece["clip"]


def panel(ax, x: np.ndarray, start: float, title: str) -> None:
    f, t, s = signal.spectrogram(x, SR, nperseg=1024, noverlap=768, window="hann", scaling="spectrum")
    keep = f <= TOP_HZ
    ax.pcolormesh(t + start, f[keep] / 1000, 10 * np.log10(s[keep] + 1e-14), vmin=-120, vmax=-30, cmap="magma", shading="auto")
    ax.set_title(title, fontsize=9)
    ax.set_xlabel("s", fontsize=8)
    ax.tick_params(labelsize=7)


def compare(name: str, raw: np.ndarray, clean: np.ndarray, gain_db: float, edits: list[dict], start: float, end: float, label: str) -> None:
    src_start = to_source(edits, start)
    src = raw[int(src_start * SR) : int((src_start + end - start) * SR)] * 10 ** (gain_db / 20)
    fig, axes = plt.subplots(1, 2, figsize=(8, 2.6), dpi=80, sharey=True)
    panel(axes[0], src, src_start, f"source, +{gain_db} dB: {label}")
    panel(axes[1], clean[int(start * SR) : int(end * SR)], start, f"prepared: {label}")
    axes[0].set_ylabel("kHz", fontsize=8)
    fig.tight_layout()
    fig.savefig(OUT / f"{name}.png")
    plt.close(fig)


def main() -> None:
    source_dir = Path(sys.argv[1] if len(sys.argv) > 1 else os.environ.get("VO_SRC", ROOT.parent / ".orchestration/vo-recorded-src"))
    OUT.mkdir(parents=True, exist_ok=True)
    report = json.loads((CLIPS / "prep-report.json").read_text())["clips"]
    load = {}
    for clip in ["01", "03", "05", "08"]:
        words = json.loads((CLIPS / f"{clip}.words.json").read_text())["words"]
        clean, _ = soundfile.read(CLIPS / f"{clip}.wav")
        load[clip] = (decode(source_dir / f"{clip}.m4a"), clean, report[clip]["gainDb"], report[clip]["edits"], words)

    def word(clip: str, text: str) -> dict:
        return next(w for w in load[clip][4] if w["text"].strip(".,").lower() == text)

    def around(clip: str, text: str, pad: float = 0.15):
        w = word(clip, text)
        return w["start"] - pad, w["end"] + pad

    raw, clean, gain, edits, words = load["01"]
    # The pause after "satu." in 01, the longest the prep kept whole.
    pause = (word("01", "satu")["end"] - 0.05, word("01", "mau")["start"] + 0.05)
    compare("01-pause", raw, clean, gain, edits, *pause, 'pause after "satu."')
    compare("05-sembilan", *load["05"][:4], *around("05", "sembilan"), '"sembilan"')
    compare("03-saling", *load["03"][:4], *around("03", "saling"), '"saling"')
    for clip in ["03", "05", "08"]:
        raw, clean, gain, edits, words = load[clip]
        end = len(clean) / SR
        compare(f"{clip}-end", raw, clean, gain, edits, end - 0.6, end, f'end of {clip}, "{words[-1]["text"]}"')
        tail = raw[-int(0.1 * SR) :]
        high = signal.sosfiltfilt(signal.butter(4, [4000, 12000], "bandpass", fs=SR, output="sos"), raw)[-int(0.1 * SR) :]
        steps = lambda x: [round(float(20 * np.log10(np.sqrt(np.mean(np.square(c))) + 1e-12))) for c in np.split(x[: len(x) // 480 * 480], len(x) // 480)]
        print(f"{clip} last 100 ms, 10 ms RMS dBFS  full {steps(tail)}  4–12 kHz {steps(high)}")


if __name__ == "__main__":
    main()
