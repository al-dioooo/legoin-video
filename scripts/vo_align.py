# /// script
# requires-python = "==3.11.*"
# dependencies = [
#   "stable-ts==2.19.1",
#   "openai-whisper==20250625",
#   "torch==2.5.1",
#   "torchaudio==2.5.1",
#   "numpy==1.26.4",
#   "scipy==1.13.1",
#   "soundfile==0.12.1",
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
"""Word timings and a free transcript for each prepared recorded clip.

Called by scripts/vo-align.mjs, which sends one JSON object on stdin:
{"source": SOURCE_DIR, "clips": {"01": "spoken text", …}}. For each clip it

- forced-aligns public/vo/recorded/NN.wav to the spoken text with Whisper large-v3-turbo
  through stable-ts, and writes NN.words.json (seconds from the start of the file);
- aligns the untouched source .m4a the same way, to compare word confidence before and
  after the prep;
- transcribes the prepared clip without the script, to catch words read differently.

Prints one JSON object on stdout: per clip the mean word probability for the prepared
clip and the source, and the free transcript with its word timings.
"""

import json
import os
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg
import numpy as np
import soundfile
import stable_whisper
import torch
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public/vo/recorded"
MODEL = "large-v3-turbo"
WHISPER_SR = 16_000


def load(path: Path) -> np.ndarray:
    """Mono float32 at Whisper's 16 kHz."""
    if path.suffix == ".wav":
        x, sr = soundfile.read(path, dtype="float32")
    else:
        raw = subprocess.run(
            [imageio_ffmpeg.get_ffmpeg_exe(), "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", "48000", "-"],
            check=True,
            capture_output=True,
        ).stdout
        x, sr = np.frombuffer(raw, dtype=np.float32), 48_000
    return signal.resample_poly(x, WHISPER_SR, sr).astype(np.float32)


def words_of(result) -> list[dict]:
    return [
        {"text": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3), "probability": round(w.probability, 3)}
        for w in result.all_words()
    ]


def mean_probability(words: list[dict]) -> float:
    return round(float(np.mean([w["probability"] for w in words])), 3)


def main() -> None:
    job = json.load(sys.stdin)
    torch.set_num_threads(int(os.environ.get("TORCH_THREADS", 6)))
    model = stable_whisper.load_model(MODEL, device="cpu")
    report = {}
    for clip, text in job["clips"].items():
        audio = load(OUT / f"{clip}.wav")
        aligned = words_of(model.align(audio, text, language="id", verbose=None))
        source = words_of(model.align(load(Path(job["source"]) / f"{clip}.m4a"), text, language="id", verbose=None))
        heard = model.transcribe(audio, language="id", temperature=0, word_timestamps=True, verbose=None)
        (OUT / f"{clip}.words.json").write_text(
            json.dumps({"model": f"whisper {MODEL} via stable-ts {stable_whisper.__version__}", "text": text, "words": aligned}, indent=1, ensure_ascii=False)
            + "\n"
        )
        report[clip] = {
            "probability": {"prepared": mean_probability(aligned), "source": mean_probability(source)},
            "lowest": min(aligned, key=lambda w: w["probability"]),
            "heard": heard.text.strip(),
            "heardWords": words_of(heard),
        }
        print(f"{clip} aligned {len(aligned)} words, p {report[clip]['probability']}", file=sys.stderr)
    json.dump(report, sys.stdout, ensure_ascii=False)


if __name__ == "__main__":
    main()
