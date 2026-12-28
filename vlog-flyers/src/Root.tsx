import { Composition } from "remotion";
import { DURATION, FPS, Vlog } from "./Vlog";

export const Root = () => (
  <Composition id="Vlog" component={Vlog} width={1080} height={1920} fps={FPS} durationInFrames={DURATION} />
);
