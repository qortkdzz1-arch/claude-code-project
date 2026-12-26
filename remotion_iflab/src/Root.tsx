import { Composition } from "remotion";
import { Hook } from "./Hook";

export const RemotionRoot = () => {
  return (
    <Composition
      id="HookDemo"
      component={Hook}
      durationInFrames={192}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
