import { AbsoluteFill, Sequence } from "remotion";
import { Baseplate } from "./components/Baseplate";
import { Placeholder } from "./scenes/Placeholder";
import { sceneFrames, sceneFrom, scenes } from "./timeline";

export const Demo: React.FC = () => (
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
  </AbsoluteFill>
);
