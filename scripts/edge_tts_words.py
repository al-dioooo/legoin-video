"""Speak one VO line with Microsoft Edge neural TTS and keep its word timings.

Writes the MP3, plus the word boundaries as JSON (seconds from the start of the clip)
and as WebVTT, one cue per word. Called by scripts/tts.mjs through `uv run`.

usage: edge_tts_words.py VOICE RATE TEXT OUT_STEM
"""

import asyncio
import json
import sys

import edge_tts


def vtt_time(seconds: float) -> str:
    whole = int(seconds)
    return f"{whole // 3600:02d}:{whole // 60 % 60:02d}:{whole % 60:02d}.{round((seconds - whole) * 1000):03d}"


async def main(voice: str, rate: str, text: str, stem: str) -> None:
    speech = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    words = []
    with open(f"{stem}.mp3", "wb") as audio:
        async for chunk in speech.stream():
            if chunk["type"] == "audio":
                audio.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = chunk["offset"] / 10_000_000
                words.append(
                    {
                        "text": chunk["text"],
                        "start": round(start, 3),
                        "end": round(start + chunk["duration"] / 10_000_000, 3),
                    }
                )
    with open(f"{stem}.words.json", "w", encoding="utf-8") as out:
        json.dump({"voice": voice, "rate": rate, "text": text, "words": words}, out, ensure_ascii=False, indent=1)
        out.write("\n")
    with open(f"{stem}.vtt", "w", encoding="utf-8") as out:
        out.write("WEBVTT\n")
        for word in words:
            out.write(f"\n{vtt_time(word['start'])} --> {vtt_time(word['end'])}\n{word['text']}\n")


if __name__ == "__main__":
    asyncio.run(main(*sys.argv[1:5]))
