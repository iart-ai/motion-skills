import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Easing, interpolate, random, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import TL from "./timeline.json";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";

export const FPS = TL.fps;
export const F = (s: number) => Math.round(s * FPS);
export const C = { red: "#c8002f", lg: "#a50034", ink: "#0b0b0f", white: "#ffffff", silver: "linear-gradient(160deg,#ffffff 0%,#c9ced6 45%,#f4f5f7 60%,#a8aeb8 100%)" };
export const FONT = "Montserrat, Arial, sans-serif";
export const ip = (f: number, a: [number, number], b: [number, number]) =>
  interpolate(f, a, b, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

/** Children show from `at` to `to` (scene seconds); their useCurrentFrame() starts at 0. */
export const At: React.FC<{ at: number; to: number; children: React.ReactNode }> = ({ at, to, children }) => (
  <Sequence from={F(at)} durationInFrames={F(to) - F(at)}>{children}</Sequence>
);

/** One piece of the source footage. Uniform zoom only, so the product is never stretched. */
const Footage: React.FC<{ n: string; trim: number; rate: number; zoom: [number, number]; origin: string; len: number; punch: boolean }> = ({ n, trim, rate, zoom, origin, len, punch }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, len], zoom) * (punch ? ip(f, [0, 7], [1.09, 1]) : 1);
  return (
    <AbsoluteFill style={{ scale: String(z), transformOrigin: origin }}>
      <Video src={staticFile(`video/${n}.mp4`)} trimBefore={F(trim)} playbackRate={rate} muted style={{ width: "100%", height: "100%" }} />
      {punch ? <AbsoluteFill style={{ background: "#fff", opacity: ip(f, [0, 5], [0.45, 0]) }} /> : null}
    </AbsoluteFill>
  );
};
export const Clip: React.FC<{ n: string; at: number; to: number; trim?: number; rate?: number; zoom?: [number, number]; origin?: string; punch?: boolean }> = ({ n, at, to, trim = 0, rate = 1, zoom = [1, 1.06], origin = "50% 55%", punch = at > 0 }) => (
  <At at={at} to={to}><Footage n={n} trim={trim} rate={rate} zoom={zoom} origin={origin} len={F(to - at)} punch={punch} /></At>
);

export const Shade: React.FC<{ top?: number; bottom?: number; all?: number }> = ({ top = 0.55, bottom = 0.55, all = 0 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(5,5,8,${top}) 0%, rgba(5,5,8,0) 24%, rgba(5,5,8,0) 66%, rgba(5,5,8,${bottom}) 100%), rgba(5,5,8,${all})` }} />
);

/** Jagged torn-paper outline as a CSS polygon. */
const torn = (seed: string, amp = 2.2) => {
  const pts: string[] = [];
  const j = (k: string, max: number) => (random(seed + k) * max).toFixed(2);
  for (let i = 0; i <= 24; i++) pts.push(`${(i / 24) * 100}% ${j("t" + i, amp * 3)}%`);
  for (let i = 1; i <= 6; i++) pts.push(`${100 - Number(j("r" + i, amp * 0.6))}% ${(i / 6) * 100}%`);
  for (let i = 24; i >= 0; i--) pts.push(`${(i / 24) * 100}% ${100 - Number(j("b" + i, amp * 3))}%`);
  for (let i = 5; i >= 1; i--) pts.push(`${j("l" + i, amp * 0.6)}% ${(i / 6) * 100}%`);
  return `polygon(${pts.join(",")})`;
};

export const Pop: React.FC<{ children: React.ReactNode; rot?: number; delay?: number }> = ({ children, rot = 0, delay = 0 }) => {
  const f = useCurrentFrame() - delay;
  const s = spring({ frame: f, fps: FPS, config: { damping: 13, stiffness: 190, mass: 0.6 } });
  return <div style={{ scale: String(0.6 + 0.4 * s), opacity: ip(f, [0, 4], [0, 1]), rotate: `${rot + (1 - s) * 5}deg` }}>{children}</div>;
};

/** Torn paper label: white fibre edge + coloured sheet + shadow. Text stays straight and still. */
export const Paper: React.FC<{ children: React.ReactNode; bg?: string; color?: string; seed: string; pad?: string; style?: React.CSSProperties }> = ({ children, bg = C.white, color = C.ink, seed, pad = "26px 46px", style }) => (
  <div style={{ filter: "drop-shadow(0 14px 22px rgba(0,0,0,.42))", ...style }}>
    <div style={{ background: "#fbf7ef", clipPath: torn(seed + "e"), padding: 9 }}>
      <div style={{ background: bg, color, clipPath: torn(seed), padding: pad, textAlign: "center", fontFamily: FONT, fontWeight: 900, lineHeight: 1.08 }}>{children}</div>
    </div>
  </div>
);

/** Full-width row centred inside the Reels/TikTok safe area. */
export const Row: React.FC<{ y: number; children: React.ReactNode; gap?: number }> = ({ y, children, gap = 18 }) => (
  <div style={{ position: "absolute", top: y, left: 60, width: 960, display: "flex", flexDirection: "column", alignItems: "center", gap }}>{children}</div>
);

export const Chip: React.FC<{ children: React.ReactNode; bg?: string; color?: string; size?: number }> = ({ children, bg = "rgba(11,11,15,.86)", color = C.white, size = 40 }) => (
  <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: size, color, background: bg, padding: "16px 30px", borderRadius: 60, border: "4px solid #fff", boxShadow: "0 10px 24px rgba(0,0,0,.4)", whiteSpace: "nowrap" }}>{children}</div>
);

/** Red torn sheet that sweeps up across each scene boundary; the cut is hidden at the middle frame.
 *  Drawn on a canvas that stays mounted: as HTML or SVG, Chromium at random left stale raster tiles of it on screen after the wipe. */
export const PaperWipes: React.FC<{ cuts: number[] }> = ({ cuts }) => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.clearRect(0, 0, 1080, 1920);
    const at = cuts.find((c) => Math.abs(frame - c) <= 7);
    if (at === undefined) return;
    const top = interpolate(frame - at, [-7, -1, 1, 7], [2100, -130, -130, -2400], { easing: Easing.inOut(Easing.quad) });
    const sheet = (inset: number, seed: string, fill: string | CanvasGradient) => {
      const x = (i: number) => -30 + (i / 24) * 1140;
      const j = (k: string) => random(seed + k) * 91;
      g.beginPath();
      for (let i = 0; i <= 24; i++) g.lineTo(x(i), top + inset + j("t" + i));
      for (let i = 24; i >= 0; i--) g.lineTo(x(i), top + 2180 - inset - j("b" + i));
      g.fillStyle = fill;
      g.fill();
    };
    g.save();
    g.shadowColor = "rgba(0,0,0,.45)";
    g.shadowBlur = 60;
    sheet(0, `w${at}e`, "#fbf7ef");
    g.restore();
    const red = g.createLinearGradient(130, top - 36, 950, top + 2216); // 160deg across the sheet
    red.addColorStop(0, C.red);
    red.addColorStop(0.6, C.lg);
    red.addColorStop(1, "#6d0022");
    sheet(22, `w${at}`, red);
  }, [frame, cuts]);
  return <canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", inset: 0 }} />;
};

/** Paper-cut stage: flat colour, halftone dots and slowly turning rays, stepped at 10 fps like stop motion. */
export const PaperStage: React.FC<{ a: string; b: string; rays?: boolean }> = ({ a, b, rays = false }) => {
  const f = Math.floor(useCurrentFrame() / 3) * 3;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, ${a}, ${b})`, overflow: "hidden" }}>
      {rays ? <div style={{ position: "absolute", left: -760, top: -340, width: 2600, height: 2600, rotate: `${f * 0.12}deg`, background: "repeating-conic-gradient(rgba(255,255,255,.10) 0deg 9deg, transparent 9deg 18deg)" }} /> : null}
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(0,0,0,.17) 22%, transparent 24%)", backgroundSize: "26px 26px" }} />
    </AbsoluteFill>
  );
};
