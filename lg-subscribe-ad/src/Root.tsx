import React from "react";
import { AbsoluteFill, Composition, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { FPS, SceneKey, VO, ip, sceneRange, sec } from "./lib";
import { S1 } from "./scenes/S1";
import { S2 } from "./scenes/S2";
import { S3 } from "./scenes/S3";
import { S4 } from "./scenes/S4";
import { S5 } from "./scenes/S5";
import { S6 } from "./scenes/S6";
import { S7 } from "./scenes/S7";
import { STORY_FRAMES, Story } from "./Story";

const SCENES: [SceneKey, React.FC][] = [["s1", S1], ["s2", S2], ["s3", S3], ["s4", S4], ["s5", S5], ["s6", S6], ["s7", S7]];
const Fade: React.FC<{ dur: number; fin: boolean; fout: boolean; children: React.ReactNode }> = ({ dur, fin, fout, children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: (fin ? ip(f, [0, 6], [0, 1]) : 1) * (fout ? ip(f, [dur - 6, dur], [1, 0]) : 1) }}>{children}</AbsoluteFill>;
};

export const Ad: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {SCENES.map(([k, C], i) => {
      const { from, dur } = sceneRange(k);
      return (
        <Sequence key={k} from={from} durationInFrames={dur} name={k.toUpperCase()}>
          <Fade dur={dur} fin={i > 0} fout={i < SCENES.length - 1}><C /></Fade>
        </Sequence>
      );
    })}
    <Audio src={staticFile("audio/music.wav")} volume={0.55} />
    <Audio src={staticFile("audio/sfx.wav")} volume={0.85} />
    {Object.entries(VO).map(([k, t]) => (
      <Sequence key={k} from={sec(t)} name={k}><Audio src={staticFile(`audio/${k}.wav`)} volume={1} /></Sequence>
    ))}
  </AbsoluteFill>
);

export const Root: React.FC = () => (
  <>
    <Composition id="LGSubscribeAd" component={Ad} width={1080} height={1920} fps={FPS} durationInFrames={1800} />
    <Composition id="LGStory" component={Story} width={1080} height={1920} fps={FPS} durationInFrames={STORY_FRAMES} />
  </>
);
