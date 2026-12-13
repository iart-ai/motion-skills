import React from "react";
import { AbsoluteFill, Composition, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import TL from "./timeline.json";
import { SceneKey, FPS, ip, sceneRange, sec } from "./lib";
import { S1, S2, S3, S4, S5, S6, S7, S8 } from "./scenes";

const SCENES: [SceneKey, React.FC][] = [["s1", S1], ["s2", S2], ["s3", S3], ["s4", S4], ["s5", S5], ["s6", S6], ["s7", S7], ["s8", S8]];
const XF = 6; // crossfade frames
const Fade: React.FC<{ fin: boolean; children: React.ReactNode }> = ({ fin, children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: fin ? ip(f, [0, XF], [0, 1]) : 1 }}>{children}</AbsoluteFill>;
};

export const Tutorial: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {SCENES.map(([k, C], i) => {
      const { from, dur } = sceneRange(k);
      return (
        <Sequence key={k} from={from} durationInFrames={dur + (i < SCENES.length - 1 ? XF : 0)} name={k.toUpperCase()}>
          <Fade fin={i > 0}><C /></Fade>
        </Sequence>
      );
    })}
    <Audio src={staticFile("audio/music.wav")} volume={0.6} />
    <Audio src={staticFile("audio/sfx.wav")} volume={0.8} />
    <Sequence from={sec(TL.off)} name="VO"><Audio src={staticFile("audio/vo.mp3")} volume={1} /></Sequence>
  </AbsoluteFill>
);

export const Root: React.FC = () => <Composition id="LGFilter" component={Tutorial} width={1080} height={1920} fps={FPS} durationInFrames={sec(TL.total)} />;
