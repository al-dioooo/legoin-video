# Music

Empty for now: the draft has no music. The storyboard's music and ducking notes are in `storyboard/STORYBOARD.md` under "Music and SFX".

To try a track, put a royalty-free file here, such as `track.mp3`, and pass it as props:

```sh
pnpm exec remotion studio --props='{"music":"music/track.mp3","musicVolume":0.25}'
```

The composition plays it from the first frame at that volume. Ducking under the VO isn't built yet.
