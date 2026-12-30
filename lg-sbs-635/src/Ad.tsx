import React, { useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Img, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import TL from "./timeline.json";
import { S1, S2, S3, S4, S5, S6 } from "./scenes";
import { Captions } from "./captions";
import { F, FONT, PaperWipe } from "./ui";

const SCENES: Record<string, React.FC> = { s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6 };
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
      {/* corner logos for the whole video; the soft top shade keeps the white one readable on bright frames */}
      <AbsoluteFill style={{ height: 230, background: "linear-gradient(180deg, rgba(5,5,8,.82) 0%, rgba(5,5,8,.62) 55%, rgba(5,5,8,0) 100%)" }} />
      <Img src={staticFile("img/lgsubscribe.png")} style={{ position: "absolute", top: 56, left: 40, width: 270 }} />
      <Img src={staticFile("img/pioneer.png")} style={{ position: "absolute", top: 46, right: 40, width: 212, filter: "drop-shadow(0 3px 8px rgba(0,0,0,.7))" }} />
      <Audio src={staticFile("audio/mix.wav")} />
    </AbsoluteFill>
  );
};
