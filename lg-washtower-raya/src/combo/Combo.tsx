import React from "react";
import { AbsoluteFill, Img, random, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import TL from "./timeline.json";
import { useFonts } from "../Ad";
import { At, F, FONT, FPS, ip, Paper, PaperWipes } from "../ui";
import { beatOf, BIG, K, SceneStart, SHEET, useBig } from "./parts";
import { S1, S2, S3, S4, S5, S6 } from "./scenes";

const SCENES: Record<string, React.FC> = { s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6 };
const starts = TL.scenes.map((_, i) => TL.scenes.slice(0, i).reduce((a, s) => a + F(s.dur), 0));
export const COMBO_TOTAL = TL.scenes.reduce((a, s) => a + F(s.dur), 0);
const cuts = starts.slice(1).map((at, i) => ({ at, color: TL.scenes[i + 1].paper }));

export type ComboProps = { captions: boolean; lift: number };

/** Red torn sheet at the bottom: the captions sit on it, clear of the presenter's face and the product. */
const Foot: React.FC<{ captions: boolean }> = ({ captions }) => {
  const edge = (k: string, y: number) => `polygon(${Array.from({ length: 31 }, (_, i) => `${(i / 30) * 100}% ${y + random(k + i) * 24}px`).join(",")}, 100% 100%, 0 100%)`;
  return (
    <div style={{ position: "absolute", left: 0, top: SHEET - 30, width: 1080, height: 760, filter: "drop-shadow(0 -10px 14px rgba(40,10,0,.45))" }}>
      <div style={{ position: "absolute", inset: 0, background: "#fffaf0", clipPath: edge("fo", 0) }} />
      <div style={{ position: "absolute", inset: 0, background: K.red, backgroundImage: "radial-gradient(rgba(0,0,0,.15) 22%, transparent 24%)", backgroundSize: "26px 26px", clipPath: edge("fi", 20) }} />
      <div style={{ position: "absolute", top: captions ? 236 : 76, width: 1080, textAlign: "center", fontFamily: BIG, color: "#fff", lineHeight: 1.1 }}>
        <div style={{ fontSize: captions ? 48 : 84 }}><span style={{ color: K.yellow }}>DOUBLE OHSEM</span>{captions ? " | " : <br />}1–30 JANUARI 2027</div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 25, marginTop: 10, lineHeight: 1.3 }}>RM38/bulan untuk 8 bulan pertama sahaja. Tertakluk terma & syarat.<br />*Kapasiti ikut bahan kempen. *Servis & waranti ikut pelan langganan.</div>
      </div>
    </div>
  );
};

/** Word-by-word captions, timed from the ElevenLabs take. "*" marks a key word. */
const Line: React.FC<{ words: [string, number][]; sec: (r: number) => number }> = ({ words, sec }) => {
  const f = useCurrentFrame(), t0 = sec(words[0][1]);
  const chars = words.reduce((a, [w]) => a + w.length + 1, 0);
  return (
    <div style={{ position: "absolute", top: SHEET + 34, left: 40, width: 1000, height: 150, display: "flex", alignItems: "center", justifyContent: "center", columnGap: "0.42em", fontFamily: FONT, fontWeight: 900, fontSize: Math.min(84, 1330 / chars), whiteSpace: "nowrap" }}>
      {words.map(([w, r], i) => {
        const g = f - F(sec(r) - t0), key = w.startsWith("*"), s = spring({ frame: g, fps: FPS, config: { damping: 9, stiffness: 240, mass: 0.5 } });
        const now = g >= 0 && f < F(sec(words[i + 1]?.[1] ?? 99) - t0);
        return <span key={i} style={{ display: "inline-block", color: key ? K.yellow : "#fff", opacity: g < 0 ? 0.28 : 1, scale: String(g < 0 ? 0.92 : 0.8 + 0.2 * s + (now ? 0.06 : 0)), translate: `0 ${g < 0 ? 0 : (1 - s) * 22}px`, WebkitTextStroke: `14px ${K.ink}`, paintOrder: "stroke fill" }}>{w.replace("*", "")}</span>;
      })}
    </div>
  );
};
const Captions: React.FC<{ s: (typeof TL.scenes)[number] }> = ({ s }) => {
  const sec = beatOf(s.id), L = s.lines as [string, number][][];
  return <>{L.map((l, i) => <At key={i} at={sec(l[0][1])} to={i + 1 < L.length ? sec(L[i + 1][0][1]) : s.dur}><Line words={l} sec={sec} /></At>)}</>;
};

export const Combo: React.FC<ComboProps> = ({ captions, lift }) => {
  useFonts();
  useBig();
  return (
    <AbsoluteFill style={{ background: K.red, overflow: "hidden" }}>
      {TL.scenes.map((s, i) => {
        const Scene = SCENES[s.id];
        return (
          <Sequence key={s.id} name={s.id} from={starts[i]} durationInFrames={F(s.dur)}>
            <AbsoluteFill style={{ translate: `0 ${-lift}px` }}><SceneStart.Provider value={starts[i]}><Scene /></SceneStart.Provider><Foot captions={captions} />{captions ? <Captions s={s} /> : null}</AbsoluteFill>
          </Sequence>
        );
      })}
      <PaperWipes cuts={cuts} />
      <Audio src={staticFile("audio/combo/mix.wav")} />
    </AbsoluteFill>
  );
};

/** Transparent layers scripts/combo_finish.sh lays over the LG Subscribe CTA clip, so the presenter is in that scene too. */
const host = (pose: number, w: number, left: number, bottom: number) => <Img src={staticFile(`img/combo/p${pose}.png`)} style={{ position: "absolute", width: w, left, bottom, filter: "drop-shadow(0 16px 18px rgba(0,0,0,.6))" }} />;
export const ComboCtaMap: React.FC = () => <AbsoluteFill>{host(4, 430, 10, -60)}</AbsoluteFill>;
export const ComboCtaEnd: React.FC = () => {
  useFonts();
  useBig();
  return (
    <AbsoluteFill>
      {host(2, 480, 300, -30)}
      <div style={{ position: "absolute", top: 410, width: 1080, display: "flex", justifyContent: "center" }}><Paper seed="end" bg={K.red} color="#fff" pad="24px 40px"><div style={{ fontFamily: BIG, fontWeight: 400, fontSize: 92, color: K.yellow }}>DOUBLE OHSEM</div><div style={{ fontFamily: BIG, fontWeight: 400, fontSize: 56 }}>1–30 JANUARI 2027</div></Paper></div>
    </AbsoluteFill>
  );
};
