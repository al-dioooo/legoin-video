import { AbsoluteFill, Sequence } from "remotion";
import { Baseplate } from "./components/Baseplate";
import { MusicSlot } from "./components/MusicSlot";
import type { DemoProps } from "./props";
import { Scene01 } from "./scenes/Scene01";
import { Scene02 } from "./scenes/Scene02";
import { Scene03 } from "./scenes/Scene03";
import { Scene04 } from "./scenes/Scene04";
import { Scene05 } from "./scenes/Scene05";
import { Scene06 } from "./scenes/Scene06";
import { Scene07 } from "./scenes/Scene07";
import { Scene08 } from "./scenes/Scene08";
import { Scene09 } from "./scenes/Scene09";
import { Scene10 } from "./scenes/Scene10";
import { Scene11 } from "./scenes/Scene11";
import { Subtitles } from "./subtitles/Subtitles";
import { type SceneId, sceneFrames, sceneFrom, scenes } from "./timeline";
import { Voiceover, VoProvider } from "./vo/Voiceover";

const SCENES: Record<SceneId, React.FC> = {
  1: Scene01,
  2: Scene02,
  3: Scene03,
  4: Scene04,
  5: Scene05,
  6: Scene06,
  7: Scene07,
  8: Scene08,
  9: Scene09,
  10: Scene10,
  11: Scene11,
};

export const Demo: React.FC<DemoProps> = ({ voSource, subtitles, music, musicVolume }) => (
  <VoProvider value={voSource}>
    <AbsoluteFill>
      <Baseplate />
      {scenes.map((scene) => {
        const Scene = SCENES[scene.id];
        return (
          <Sequence
            key={scene.id}
            name={`${scene.id} ${scene.slug}`}
            from={sceneFrom(scene)}
            durationInFrames={sceneFrames(scene)}
          >
            <Scene />
          </Sequence>
        );
      })}
      {subtitles ? <Subtitles source={voSource} /> : null}
      <Voiceover source={voSource} />
      <Sequence name="Music (muted slot)" layout="none">
        <MusicSlot src={music} volume={musicVolume} />
      </Sequence>
    </AbsoluteFill>
  </VoProvider>
);
