import React, { useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import TL from "./timeline.json";
import { S1, S2, S3, S4, S5, S6, S7 } from "./scenes";
import { Captions } from "./captions";
import { F, FONT, PaperWipe } from "./ui";

const SCENES: Record<string, React.FC> = { s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, s7: S7 };
const starts = TL.scenes.map((_, i) => TL.scenes.slice(0, i).reduce((a, s) => a + F(s.dur), 0));
export const TOTAL = TL.scenes.reduce((a, s) => a + F(s.dur), 0);

const useFonts = () => {
  useState(() => {
    const h = delayRender("fonts");
    Promise.all([600, 800, 900].map((w) => document.fonts.load(`${w} 40px ${FONT.split(",")[0]}`))).then(() => continueRender(h));
  });
};

export const Ad: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {TL.scenes.map((s, i) => {
        const Scene = SCENES[s.id];
        return (
          <Sequence key={s.id} name={s.id} from={starts[i]} durationInFrames={F(s.dur)}>
            <Scene />
            <Captions id={s.id} vo={s.vo} />
          </Sequence>
        );
      })}
      {starts.slice(1).map((from) => (
        <Sequence key={from} name="paper wipe" from={from - 7} durationInFrames={14}><PaperWipe seed={`w${from}`} /></Sequence>
      ))}
      <Audio src={staticFile("audio/mix.wav")} />
    </AbsoluteFill>
  );
};
