import { AbsoluteFill, Sequence } from "remotion";
import { Baseplate } from "./components/Baseplate";
import { MusicSlot } from "./components/MusicSlot";
import type { DemoProps } from "./props";
import { Placeholder } from "./scenes/Placeholder";
import { sceneFrames, sceneFrom, scenes } from "./timeline";
import { Voiceover, VoProvider } from "./vo/Voiceover";

export const Demo: React.FC<DemoProps> = ({ voSource, music, musicVolume }) => (
  <VoProvider value={voSource}>
    <AbsoluteFill>
      <Baseplate />
      {scenes.map((scene) => (
        <Sequence
          key={scene.id}
          name={`${scene.id} ${scene.slug}`}
          from={sceneFrom(scene)}
          durationInFrames={sceneFrames(scene)}
        >
          <Placeholder scene={scene} />
        </Sequence>
      ))}
      <Voiceover source={voSource} />
      <Sequence name="Music (muted slot)" layout="none">
        <MusicSlot src={music} volume={musicVolume} />
      </Sequence>
    </AbsoluteFill>
  </VoProvider>
);
