import React, { createContext, useContext, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Img, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import "@fontsource/lilita-one/400.css";
import TL from "./timeline.json";
import talk from "./talk.json";
import { At, F, FPS, ip, Paper, Pop } from "../ui";

export const K = { red: "#d4001a", yellow: "#ffc928", brown: "#4a1f12", cream: "#fff3dc", white: "#fff", blue: "#1c7fc4", green: "#128c4b", ink: "#241008" };
export const BIG = "'Lilita One', sans-serif";
/** Holds the render until the display font is in. */
export const useBig = () => { useState(() => { const h = delayRender("Lilita One"); document.fonts.load("400 40px 'Lilita One'").then(() => continueRender(h)); }); };
export const SHEET = 1340; // the red sheet starts here: nothing important goes below it

export type Scene = (typeof TL.scenes)[number];
/** Scene second of a beat name, or of a raw second in the voice take. */
export const beatOf = (id: string) => {
  const s = TL.scenes.find((x) => x.id === id)!;
  const beats = s.beats as unknown as Record<string, number>;
  return (b: string | number) => s.vo + (typeof b === "string" ? beats[b] : b) / TL.tempo;
};
export const SceneStart = createContext(0);

const img = (n: string) => staticFile(`img/combo/${n}.png`);
/** Stop-motion jitter: a new small offset every 5 frames. */
const boil = (f: number, seed: string, amp = 1) => {
  const k = Math.floor(f / 5);
  return { dx: (random(seed + "x" + k) - 0.5) * 5 * amp, dy: (random(seed + "y" + k) - 0.5) * 5 * amp, r: (random(seed + "r" + k) - 0.5) * 1.4 * amp };
};

/** Paper background: flat colour, sun rays, halftone, real fibre on top. */
export const Backdrop: React.FC<{ bg: string; ray: string; cy?: number }> = ({ bg, ray, cy = 700 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 540 - 1500, top: cy - 1500, width: 3000, height: 3000, rotate: `${Math.floor(f / 3) * 0.6}deg`, background: `repeating-conic-gradient(${ray} 0deg 9deg, transparent 9deg 18deg)`, maskImage: "radial-gradient(circle, #000 20%, transparent 62%)" }} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(74,31,18,.13) 22%, transparent 24%)", backgroundSize: "26px 26px" }} />
      <AbsoluteFill style={{ backgroundImage: `url(${img("paper")})`, mixBlendMode: "multiply" }} />
    </AbsoluteFill>
  );
};

type CutProps = { n: "wd518" | "b257" | "wt1410"; x: number; y: number; h: number; rot?: number; enter?: "left" | "right" | "up" | "down"; delay?: number; halo?: string; bump?: number; hide?: boolean };
const RATIO = { wd518: 548 / 1345, b257: 936 / 1692, wt1410: 1084 / 2498 };
/** Real product cut out of the raw footage. The paper label covers old shelf-price tags that are in the footage. */
export const Cut: React.FC<CutProps> = ({ n, x, y, h, rot = 0, enter = "up", delay = 0, halo = K.yellow, bump }) => {
  const g = useCurrentFrame(), f = g - delay, w = h * RATIO[n];
  const s = spring({ frame: f, fps: FPS, config: { damping: 11, stiffness: 130, mass: 0.7 } });
  const [dx, dy] = { left: [-1100, 0], right: [1100, 0], up: [0, 1400], down: [0, -1400] }[enter];
  const b = boil(g, n, 0.7);
  const hop = bump === undefined ? 0 : Math.max(0, Math.sin(((g - bump) / 9) * Math.PI)) * (g >= bump && g < bump + 9 ? 1 : 0);
  const out = ip(f, [6, 16], [0, 1]);
  const fs = h * 0.043;
  const tag: React.CSSProperties = { position: "absolute", fontFamily: BIG, color: K.ink, background: K.yellow, display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", textAlign: "center", lineHeight: 1, boxShadow: "0 4px 8px rgba(0,0,0,.45)" };
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, translate: `${(1 - s) * dx + b.dx}px ${(1 - s) * dy + b.dy - hop * 42}px`, rotate: `${rot + (1 - s) * (dx ? Math.sign(dx) * 14 : 10) + b.r * 0.6}deg`, scale: `${1 + hop * 0.04} ${1 + hop * 0.04 - (1 - Math.min(1, s)) * 0.1}` }}>
      <div style={{ position: "absolute", inset: 0, background: halo, maskImage: `url(${img(n)})`, maskSize: "100% 100%", translate: `${out * 16}px ${out * 14}px`, rotate: `${out * 1.6 + b.r}deg` }} />
      <Img src={img(n)} style={{ position: "absolute", width: w, height: h, filter: "drop-shadow(0 18px 20px rgba(40,10,0,.45))" }} />
      {n === "b257" ? <div style={{ ...tag, left: "81%", top: "-1%", width: "21%", height: "7.6%", fontSize: fs, rotate: "4deg" }}>B257</div> : null}
      {n === "wt1410" ? <div style={{ ...tag, left: "-3%", top: "1.2%", width: "49%", height: "9.8%", fontSize: fs * 0.84, rotate: "-5deg" }}>WT14/10KG</div> : null}
    </div>
  );
};

/** Torn paper photo holding moving raw footage. `sx, sy, z`: which part of the 1080x1920 clip sits in the middle. */
export const Torn: React.FC<{ n: string; x: number; y: number; w: number; h: number; sx?: number; sy?: number; z?: number; z2?: number; trim?: number; rate?: number; rot?: number; seed: string; enter?: "left" | "right" | "up" | "down"; len: number }> = ({ n, x, y, w, h, sx = 540, sy = 960, z = 1, z2 = z * 1.08, trim = 0, rate = 1, rot = 0, seed, enter = "up", len }) => {
  const f = useCurrentFrame();
  const s = spring({ frame: f, fps: FPS, config: { damping: 14, stiffness: 170, mass: 0.6 } });
  const [dx, dy] = { left: [-1100, 0], right: [1100, 0], up: [0, 1400], down: [0, -1400] }[enter];
  const b = boil(f, seed, 0.6), k = interpolate(f, [0, len * FPS], [z, z2]);
  const edge = (e: string, amp: number) => {
    const p: string[] = [], j = (q: string) => random(seed + e + q) * amp;
    for (let i = 0; i <= 18; i++) p.push(`${(i / 18) * 100}% ${j("t" + i)}px`);
    for (let i = 1; i <= 18; i++) p.push(`calc(100% - ${j("r" + i)}px) ${(i / 18) * 100}%`);
    for (let i = 18; i >= 0; i--) p.push(`${(i / 18) * 100}% calc(100% - ${j("b" + i)}px)`);
    for (let i = 17; i >= 1; i--) p.push(`${j("l" + i)}px ${(i / 18) * 100}%`);
    return `polygon(${p.join(",")})`;
  };
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, translate: `${(1 - s) * dx + b.dx}px ${(1 - s) * dy + b.dy}px`, rotate: `${rot + (1 - s) * 8 + b.r * 0.4}deg`, filter: "drop-shadow(0 16px 18px rgba(40,10,0,.5))" }}>
      <div style={{ width: w, height: h, background: "#fffaf0", clipPath: edge("o", 14) }}>
        <div style={{ position: "absolute", inset: 14, overflow: "hidden", clipPath: edge("i", 12) }}>
          <div style={{ position: "absolute", width: 1080, height: 1920, left: w / 2 - 14 - sx, top: h / 2 - 14 - sy, scale: String(k), transformOrigin: `${sx}px ${sy}px` }}>
            <Video src={staticFile(`video/${n}.mp4`)} trimBefore={F(trim)} playbackRate={rate} muted style={{ width: 1080, height: 1920 }} />
          </div>
        </div>
      </div>
    </div>
  );
};

type HostProps = { pose: 1 | 2 | 3 | 4; x: number; w: number; at: number; to: number; from?: "left" | "right" | "up"; rot?: number; y?: number; lead?: number };
const HOST_H = { 1: 1060 / 739, 2: 1052 / 749, 3: 1055 / 584, 4: 1028 / 849 };
/** The presenter as a paper puppet: pops in, sways, and leans with the real loudness of the voice. Face and clothes are never edited. */
export const Host: React.FC<HostProps> = (p) => <At at={p.at} to={p.to}><HostIn {...p} /></At>;
const HostIn: React.FC<HostProps> = ({ pose, x, w, at, from = "up", rot = 0, y = SHEET + 60, lead = 3 }) => {
  const f = useCurrentFrame(), v = (talk as number[])[useContext(SceneStart) + F(at) + f] ?? 0;
  const s = spring({ frame: f + lead, fps: FPS, config: { damping: 11, stiffness: 140, mass: 0.7 } });
  const dx = from === "left" ? -700 : from === "right" ? 700 : 0, b = boil(f, "host" + pose, 0.8);
  const h = w * HOST_H[pose];
  return (
    <Img src={img(`p${pose}`)} style={{ position: "absolute", width: w, left: x, top: y - h, transformOrigin: "50% 100%", translate: `${(1 - s) * dx + b.dx + Math.sin(f / 16) * 7}px ${(1 - s) * (dx ? 60 : 320) - v * 16}px`, rotate: `${rot + (1 - s) * (dx > 0 ? 12 : -12) + Math.sin(f / 11) * 1.3 + b.r * 0.5}deg`, scale: `${1 + v * 0.012} ${1 + v * 0.035}`, filter: "drop-shadow(0 18px 20px rgba(40,10,0,.5))" }} />
  );
};

/** USP sticker: coloured torn paper, pops, then sits still so it can be read. */
export const Usp: React.FC<{ x: number; y: number; bg?: string; color?: string; size?: number; rot?: number; seed: string; children: React.ReactNode }> = ({ x, y, bg = K.white, color = K.brown, size = 54, rot = -3, seed, children }) => (
  <div style={{ position: "absolute", left: x, top: y }}><Pop rot={rot}><Paper seed={seed} bg={bg} color={color} pad="18px 30px 20px"><div style={{ fontFamily: BIG, fontWeight: 400, fontSize: size, lineHeight: 1.02 }}>{children}</div></Paper></Pop></div>
);

/** Poster-style lettering: fat fill, white rim, brown drop. */
export const Fat: React.FC<{ size: number; color?: string; rim?: string; children: React.ReactNode }> = ({ size, color = K.red, rim = "#fff", children }) => (
  <div style={{ fontFamily: BIG, fontSize: size, lineHeight: 0.98, color, WebkitTextStroke: `${size * 0.16}px ${rim}`, paintOrder: "stroke fill", filter: `drop-shadow(0 ${size * 0.05}px 0 ${K.brown}) drop-shadow(0 ${size * 0.08}px ${size * 0.08}px rgba(40,10,0,.4))`, textAlign: "center", whiteSpace: "nowrap" }}>{children}</div>
);

/** Price burst like the poster: spiky yellow paper, red core, number slams in. */
export const Price: React.FC<{ x: number; y: number; size?: number; rm: number; seed?: string }> = ({ x, y, size = 400, rm }) => {
  const f = useCurrentFrame();
  const s = spring({ frame: f, fps: FPS, config: { damping: 9, stiffness: 190, mass: 0.6 } });
  const star = (k: number, n = 18) => `polygon(${Array.from({ length: n * 2 }, (_, i) => { const r = (i % 2 ? 40 : 50) * k, a = (i / n) * Math.PI; return `${(50 + r * Math.cos(a)).toFixed(1)}% ${(50 + r * Math.sin(a)).toFixed(1)}%`; }).join(",")})`;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: size, height: size, scale: String(2.4 - 1.4 * s), opacity: ip(f, [0, 3], [0, 1]), rotate: `${-8 + Math.sin(f / 7) * 1.5}deg`, filter: "drop-shadow(0 16px 18px rgba(40,10,0,.5))" }}>
      <div style={{ position: "absolute", inset: 0, background: "#fff", clipPath: star(1) }} />
      <div style={{ position: "absolute", inset: 0, background: K.yellow, clipPath: star(0.95), rotate: `${Math.floor(f / 4) * 2}deg` }} />
      <div style={{ position: "absolute", inset: "13%", background: K.red, borderRadius: "50%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: BIG, lineHeight: 0.95 }}>
        <div style={{ fontSize: size * (rm > 9 ? 0.25 : 0.29) }}><span style={{ fontSize: "62%" }}>RM</span>{rm}</div>
        <div style={{ fontSize: size * 0.105, color: K.yellow }}>/BULAN</div>
      </div>
    </div>
  );
};

/** Hand-drawn arrow that draws itself. */
export const Arrow: React.FC<{ x: number; y: number; w?: number; rot?: number; flip?: boolean; color?: string }> = ({ x, y, w = 200, rot = 0, flip, color = K.red }) => {
  const f = useCurrentFrame(), wob = Math.floor(f / 6) % 2 ? 2 : -2;
  const d = (a: number, b: number) => ({ strokeDasharray: 1, strokeDashoffset: 1 - ip(f, [a, b], [0, 1]), pathLength: 1 });
  const line = (stroke: string, sw: number) => <g fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"><path d="M12 30 C60 -6 130 10 168 92" {...d(0, 9)} /><path d="M128 74 L172 98 L186 48" {...d(8, 13)} /></g>;
  return <svg viewBox="-10 -10 220 130" width={w} style={{ position: "absolute", left: x, top: y, overflow: "visible", rotate: `${rot + wob}deg`, scale: flip ? "-1 1" : undefined, filter: "drop-shadow(0 5px 4px rgba(40,10,0,.35))" }}>{line("#fff", 26)}{line(color, 14)}</svg>;
};

/** Impact: white flash and a short decaying shake around its children. */
export const Impact: React.FC<{ at: number; children: React.ReactNode; power?: number }> = ({ at, children, power = 1 }) => {
  const f = useCurrentFrame() - F(at), on = f >= 0 && f < 14, a = on ? (1 - f / 14) * 22 * power : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ translate: `${Math.sin(f * 2.3) * a}px ${Math.cos(f * 2.9) * a}px`, scale: String(1 + (on ? (1 - f / 14) * 0.05 * power : 0)) }}>{children}</AbsoluteFill>
      {f >= 0 && f < 5 ? <AbsoluteFill style={{ background: "#fff", opacity: 0.55 * (1 - f / 5) }} /> : null}
    </AbsoluteFill>
  );
};

/** Top torn band with the product name. It also covers the handwritten shelf-price tag in the tower footage. */
export const Header: React.FC<{ n: number; top: string; main: string; bg: string; color?: string }> = ({ n, top, main, bg, color = "#fff" }) => {
  const f = useCurrentFrame(), s = spring({ frame: f - 2, fps: FPS, config: { damping: 14, stiffness: 150 } });
  const pts = (k: string, base: number) => `polygon(0 0, 100% 0, ${Array.from({ length: 25 }, (_, i) => `${100 - (i / 24) * 100}% ${base - random(main + k + i) * 24}px`).join(",")})`;
  return (
    <div style={{ position: "absolute", left: 0, top: -40, width: 1080, height: 380, translate: `0 ${(1 - s) * -380}px`, filter: "drop-shadow(0 12px 14px rgba(40,10,0,.45))" }}>
      <div style={{ position: "absolute", inset: 0, background: "#fffaf0", clipPath: pts("o", 372) }} />
      <div style={{ position: "absolute", inset: 0, background: bg, backgroundImage: "radial-gradient(rgba(0,0,0,.14) 22%, transparent 24%)", backgroundSize: "26px 26px", clipPath: pts("i", 354) }} />
      <div style={{ position: "absolute", left: 60, top: 172, display: "flex", alignItems: "center", gap: 30 }}>
        <div style={{ width: 132, height: 132, borderRadius: "50%", background: K.yellow, border: "9px solid #fff", color: K.red, fontFamily: BIG, fontSize: 96, display: "flex", alignItems: "center", justifyContent: "center", rotate: "-8deg", boxSizing: "border-box" }}>{n}</div>
        <div style={{ fontFamily: BIG, color, lineHeight: 1 }}>
          <div style={{ fontSize: 46, opacity: 0.95 }}>{top}</div>
          <div style={{ fontSize: 92, marginTop: 4, whiteSpace: "nowrap" }}>{main}</div>
        </div>
      </div>
    </div>
  );
};

export const Logo: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <div style={{ position: "absolute", left: x, top: y }}><Pop rot={-1}><Img src={img("logo")} style={{ display: "block", width: w, borderRadius: w * 0.05, border: "7px solid #fff", boxShadow: "0 12px 18px rgba(40,10,0,.45)" }} /></Pop></div>
);

// ---- little paper icons ----
const Icon: React.FC<{ x: number; y: number; w: number; rot?: number; box?: string; children: React.ReactNode; still?: boolean }> = ({ x, y, w, rot = 0, box = "0 0 100 100", children }) => {
  const f = useCurrentFrame(), b = boil(f, `${x}${y}`, 1.4);
  const s = spring({ frame: f, fps: FPS, config: { damping: 10, stiffness: 180, mass: 0.5 } });
  return <svg viewBox={box} width={w} height={w} style={{ position: "absolute", left: x, top: y, overflow: "visible", scale: String(s), rotate: `${rot + b.r * 3}deg`, filter: "drop-shadow(0 0 0 #fff) drop-shadow(0 8px 7px rgba(40,10,0,.45))" }}><g stroke="#fff" strokeWidth={7} strokeLinejoin="round" paintOrder="stroke">{children}</g></svg>;
};
type P = { x: number; y: number; w: number; rot?: number };
export const Apple: React.FC<P> = (p) => <Icon {...p}><path d="M50 30 C30 14 8 30 12 58 C16 84 36 96 50 88 C64 96 84 84 88 58 C92 30 70 14 50 30Z" fill={K.red} /><path d="M50 30 C50 18 56 8 64 6 L68 12 C60 16 56 22 55 30Z" fill={K.brown} /><path d="M26 44 C22 52 24 64 28 70" stroke="#ff8a8a" strokeWidth={6} fill="none" strokeLinecap="round" /></Icon>;
export const Carrot: React.FC<P> = (p) => <Icon {...p}><path d="M44 34 C58 24 74 30 74 46 C62 70 38 88 12 94 C14 70 26 48 44 34Z" fill="#f58220" /><path d="M62 34 C58 18 66 8 74 4 C76 14 74 18 74 22 C82 14 92 14 96 20 C90 32 78 38 68 40Z" fill="#3a9d3a" /></Icon>;
export const Milk: React.FC<P> = (p) => <Icon {...p}><path d="M26 32 L40 10 L66 10 L78 32 L78 94 L26 94Z" fill="#f4fbff" stroke="#fff" /><path d="M26 52 H78 V78 H26Z" fill={K.blue} stroke="none" /><path d="M26 32 H78" stroke="#b9d6e8" strokeWidth={4} /></Icon>;
export const Fish: React.FC<P> = (p) => <Icon {...p}><path d="M8 50 C24 24 58 22 74 48 L94 28 L92 74 L74 54 C58 80 24 76 8 50Z" fill="#4aa8d8" /><circle cx={28} cy={45} r={5} fill={K.ink} stroke="none" /></Icon>;
export const Shirt: React.FC<P & { c?: string }> = ({ c = K.yellow, ...p }) => <Icon {...p}><path d="M34 12 L10 26 L20 48 L30 42 L30 92 L70 92 L70 42 L80 48 L90 26 L66 12 C60 24 40 24 34 12Z" fill={c} /></Icon>;
export const Sock: React.FC<P & { c?: string }> = ({ c = K.red, ...p }) => <Icon {...p}><path d="M36 8 H66 V52 C66 58 84 66 88 74 C92 88 78 94 66 90 L44 78 C36 72 36 66 36 58Z" fill={c} /><path d="M36 22 H66" stroke="#fff" strokeWidth={6} /></Icon>;
export const Drop: React.FC<P & { c?: string }> = ({ c = "#39a9f0", ...p }) => <Icon {...p}><path d="M50 6 C66 32 84 48 84 66 A34 30 0 0 1 16 66 C16 48 34 32 50 6Z" fill={c} /><path d="M34 62 C34 72 40 78 48 80" stroke="#d6f0ff" strokeWidth={6} fill="none" strokeLinecap="round" /></Icon>;
export const Pin: React.FC<P> = (p) => <Icon {...p}><path d="M50 96 C30 66 16 52 16 36 A34 32 0 0 1 84 36 C84 52 70 66 50 96Z" fill={K.red} /><circle cx={50} cy={36} r={12} fill="#fff" stroke="none" /></Icon>;
export const Wa: React.FC<P> = (p) => <Icon {...p}><path d="M50 8 A42 42 0 1 1 29 86 L8 92 L14 71 A42 42 0 0 1 50 8Z" fill="#25d366" /><path d="M36 28 C30 30 28 38 32 47 C38 60 48 69 60 72 C68 74 74 68 73 62 L62 56 L56 62 C49 59 43 53 40 46 L45 40 L41 29Z" fill="#fff" stroke="none" /></Icon>;

/** Cold air: chevrons running down. */
export const Chill: React.FC<{ x: number; y: number; h: number }> = ({ x, y, h }) => {
  const f = useCurrentFrame();
  return <svg width={110} height={h} style={{ position: "absolute", left: x, top: y, overflow: "visible", filter: "drop-shadow(0 6px 6px rgba(0,20,60,.45))" }}>{[0, 1, 2, 3].map((i) => {
    const t = ((f / 26 + i / 4) % 1);
    return <path key={i} d="M12 0 L55 38 L98 0" transform={`translate(0 ${t * h})`} opacity={Math.sin(t * Math.PI)} fill="none" stroke={i % 2 ? "#fff" : "#39a9f0"} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />;
  })}</svg>;
};
/** Spinning swirl for the drums. */
export const Swirl: React.FC<{ cx: number; cy: number; r: number; color: string; dir?: number }> = ({ cx, cy, r, color, dir = 1 }) => {
  const f = useCurrentFrame();
  const a = (k: number) => { const t0 = (k * 2 * Math.PI) / 3, t1 = t0 + 1.5; return `M${r * Math.cos(t0)} ${r * Math.sin(t0)} A${r} ${r} 0 0 1 ${r * Math.cos(t1)} ${r * Math.sin(t1)}`; };
  return <svg width={1} height={1} style={{ position: "absolute", left: cx, top: cy, overflow: "visible", filter: "drop-shadow(0 4px 5px rgba(0,0,0,.5))" }}><g transform={`rotate(${f * 11 * dir}) scale(${ip(f, [0, 10], [0.5, 1])})`} fill="none" strokeLinecap="round">{[0, 1, 2].map((k) => <g key={k}><path d={a(k)} stroke="#fff" strokeWidth={30} /><path d={a(k)} stroke={color} strokeWidth={17} /></g>)}</g></svg>;
};
/** Paper confetti burst. */
export const Confetti: React.FC<{ cx: number; cy: number; n?: number }> = ({ cx, cy, n = 42 }) => {
  const f = useCurrentFrame();
  return <>{Array.from({ length: n }, (_, i) => {
    const a = random(`a${i}`) * Math.PI * 2, v = 14 + random(`v${i}`) * 26, d = (1 - Math.pow(0.9, f)) * 10 * v * 0.9;
    return <div key={i} style={{ position: "absolute", left: cx + Math.cos(a) * d, top: cy + Math.sin(a) * d * 0.9 + f * f * 0.5, width: 16 + random(`w${i}`) * 20, height: 12 + random(`h${i}`) * 14, background: [K.yellow, "#fff", K.red, K.blue][i % 4], rotate: `${random(`r${i}`) * 360 + f * 12}deg`, opacity: ip(f, [26, 40], [1, 0]) }} />;
  })}</>;
};
