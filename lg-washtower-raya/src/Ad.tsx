import React, { useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Img, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import TL from "./timeline.json";
import { S1, S2, S3, S4, S5, S6, S7, S8, S9 } from "./scenes";
import { Captions } from "./captions";
import { F, FONT, NameTag, PaperWipes, Sheet } from "./ui";

const SCENES: Record<string, React.FC> = { s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, s7: S7, s8: S8, s9: S9 };
const starts = TL.scenes.map((_, i) => TL.scenes.slice(0, i).reduce((a, s) => a + F(s.dur), 0));
export const TOTAL = TL.scenes.reduce((a, s) => a + F(s.dur), 0);

export const useFonts = () => {
  useState(() => {
    const h = delayRender("fonts");
    Promise.all([800, 900].map((w) => document.fonts.load(`${w} 40px ${FONT.split(",")[0]}`))).then(() => continueRender(h));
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
            <Sheet color={s.paper} seed={s.id} name={s.name} model={s.model} />
            <NameTag />
            <Captions id={s.id} vo={s.vo} />
          </Sequence>
        );
      })}
      <PaperWipes cuts={starts.slice(1).map((at, i) => ({ at, color: TL.scenes[i + 1].paper }))} />
      {/* corner logos for the whole video; the soft top shade keeps the white one readable on bright frames */}
      <AbsoluteFill style={{ height: 210, background: "linear-gradient(180deg, rgba(5,5,8,.6), rgba(5,5,8,0))" }} />
      <Img src={staticFile("img/lg-subscribe.webp")} style={{ position: "absolute", top: 60, left: 40, width: 270 }} />
      <Img src={staticFile("img/pioneer.png")} style={{ position: "absolute", top: 46, right: 40, width: 210, filter: "drop-shadow(0 3px 8px rgba(0,0,0,.7))" }} />
      <Audio src={staticFile("audio/mix.wav")} />
    </AbsoluteFill>
  );
};
