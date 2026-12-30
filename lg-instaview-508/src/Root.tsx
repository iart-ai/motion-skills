import React from "react";
import { Composition } from "remotion";
import { Ad, TOTAL } from "./Ad";
import { FPS } from "./ui";

export const Root: React.FC = () => <Composition id="Ad" component={Ad} width={1080} height={1920} fps={FPS} durationInFrames={TOTAL} />;
