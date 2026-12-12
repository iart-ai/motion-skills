import React from "react";
import { AbsoluteFill, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, bez, eo, ip } from "./lib";

/* ---------- background ---------- */
export const BG: React.FC<{ a?: string; b?: string }> = ({ a = "#a50034", b = "#1b4dff" }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.ink, overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 1200, height: 1200, left: -380 + Math.sin(f / 70) * 90, top: -260 + Math.cos(f / 90) * 90, borderRadius: "50%", background: `radial-gradient(circle,${a}aa,transparent 62%)` }} />
      <div style={{ position: "absolute", width: 1100, height: 1100, right: -420 + Math.cos(f / 80) * 80, bottom: -300 + Math.sin(f / 60) * 80, borderRadius: "50%", background: `radial-gradient(circle,${b}66,transparent 62%)` }} />
      {Array.from({ length: 26 }).map((_, i) => {
        const x = random(`px${i}`) * 1080, s = 2 + random(`ps${i}`) * 4, sp = 0.3 + random(`pv${i}`) * 0.9;
        const y = (((random(`py${i}`) * 2200 - f * sp * 1.4) % 2200) + 2200) % 2200 - 140;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", background: "#fff", opacity: 0.12 + random(`po${i}`) * 0.25 }} />;
      })}
    </AbsoluteFill>
  );
};

/* ---------- film finish: vignette + grain ---------- */
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;
export const Finish: React.FC<{ vignette?: number }> = ({ vignette = 0.55 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,${vignette}) 100%)`, pointerEvents: "none" }} />
      <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${(f * 37) % 220}px ${(f * 91) % 220}px`, opacity: 0.09, mixBlendMode: "overlay", pointerEvents: "none" }} />
    </>
  );
};

/* ---------- kinetic type ---------- */
export const Words: React.FC<{ text: string; at: number; size?: number; color?: string; grad?: string; stagger?: number; weight?: number; style?: React.CSSProperties }> = ({
  text, at, size = 110, color = "#fff", grad, stagger = 4, weight = 900, style,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0 ${size * 0.26}px`, fontFamily: FONT, fontWeight: weight, fontSize: size, lineHeight: 1.02, letterSpacing: -size * 0.03, textTransform: "uppercase", textAlign: "center", ...style }}>
      {text.split(" ").map((w, i) => {
        const sp = spring({ frame: f - at - i * stagger, fps, config: { damping: 13, stiffness: 150, mass: 0.7 } });
        return (
          <span key={i} style={{ display: "inline-block", transform: `translateY(${(1 - sp) * 80}px) scale(${0.86 + 0.14 * sp})`, opacity: Math.min(1, sp * 1.6), filter: `blur(${(1 - sp) * 14}px)`, color: grad ? "transparent" : color, background: grad, WebkitBackgroundClip: grad ? "text" : undefined, backgroundClip: grad ? "text" : undefined, textShadow: grad ? undefined : "0 8px 40px rgba(0,0,0,.45)" }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** STEP pill + title, placed in the top safe area */
export const StepTitle: React.FC<{ step: string; title: string; sub?: string; at: number; out?: number; top?: number; size?: number }> = ({ step, title, sub, at, out, top = 170, size = 84 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: f - at, fps, config: { damping: 15, stiffness: 140 } });
  const o = out === undefined ? 1 : ip(f, [out, out + 10], [1, 0]);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, opacity: o, transform: `translateY(${-ip(f, [out ?? 1e9, (out ?? 1e9) + 10], [0, 40])}px)`, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
      <div style={{ transform: `scale(${sp})`, background: `linear-gradient(90deg,${C.red},#ff2d55)`, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 40, letterSpacing: 6, padding: "10px 34px", borderRadius: 999, boxShadow: "0 10px 40px rgba(214,0,28,.55)" }}>{step}</div>
      <Words text={title} at={at + 6} size={size} />
      {sub && <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 40, color: "#ffffffcc", opacity: ip(f, [at + 40, at + 58], [0, 1]) }}>{sub}</div>}
    </div>
  );
};

/* ---------- phone ---------- */
export const SCR = { w: 740, h: 1600 };
export const Phone: React.FC<{ children: React.ReactNode; overlay?: React.ReactNode; x?: number; y?: number; scale?: number; rx?: number; ry?: number; rz?: number; opacity?: number; blur?: number }> = ({
  children, overlay, x = 540, y = 1000, scale = 1, rx = 0, ry = 0, rz = 0, opacity = 1, blur = 0,
}) => {
  const W = SCR.w + 60, H = SCR.h + 60;
  return (
    <div style={{ position: "absolute", left: x - W / 2, top: y - H / 2, width: W, height: H, opacity, filter: blur ? `blur(${blur}px)` : undefined, transform: `perspective(2600px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${scale})`, transformStyle: "preserve-3d" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 124, background: "linear-gradient(145deg,#3a3a45,#0d0d12 55%,#2a2a33)", boxShadow: "0 80px 160px rgba(0,0,0,.65), 0 0 0 3px #4a4a55 inset, 0 0 120px rgba(214,0,28,.25)" }} />
      <div style={{ position: "absolute", left: 30, top: 30, width: SCR.w, height: SCR.h, borderRadius: 94, overflow: "hidden", background: "#000" }}>
        {children}
        <div style={{ position: "absolute", top: 22, left: "50%", marginLeft: -95, width: 190, height: 52, borderRadius: 30, background: "#000", boxShadow: "0 0 0 2px #111" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg,rgba(255,255,255,.13),transparent 32%,transparent 70%,rgba(255,255,255,.05))", pointerEvents: "none" }} />
      </div>
      <div style={{ position: "absolute", left: 30, top: 30, width: SCR.w, height: SCR.h, pointerEvents: "none" }}>{overlay}</div>
    </div>
  );
};

/* ---------- cursor ---------- */
export type K = { t: number; x: number; y: number };
export const cursorPos = (path: K[], f: number) => {
  if (f <= path[0].t) return { x: path[0].x, y: path[0].y };
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i], b = path[i + 1];
    if (f <= b.t) {
      const p = bez((f - a.t) / (b.t - a.t));
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, arc = Math.sin(Math.PI * p) * len * 0.07;
      return { x: a.x + dx * p - (dy / len) * arc + Math.sin(f * 0.8) * 0.6, y: a.y + dy * p + (dx / len) * arc + Math.cos(f * 0.7) * 0.6 };
    }
  }
  const l = path[path.length - 1];
  return { x: l.x, y: l.y };
};
export const Cursor: React.FC<{ path: K[]; clicks: number[]; size?: number; hideAfter?: number }> = ({ path, clicks, size = 56, hideAfter }) => {
  const f = useCurrentFrame();
  const { x, y } = cursorPos(path, f);
  let press = 1;
  clicks.forEach((c) => { const d = f - c; if (d >= 0 && d < 10) press = Math.min(press, 0.8 + 0.2 * Math.abs(d - 4) / 6); });
  const vis = ip(f, [path[0].t - 6, path[0].t], [0, 1]) * (hideAfter ? ip(f, [hideAfter, hideAfter + 8], [1, 0]) : 1);
  return (
    <>
      {clicks.map((c, i) => {
        const d = f - c; if (d < 0 || d > 24) return null;
        const p = eo(d / 24);
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: x - 10 - p * 70, top: y - 10 - p * 70, width: 20 + p * 140, height: 20 + p * 140, borderRadius: "50%", border: `${5 * (1 - p) + 1}px solid rgba(255,255,255,${1 - p})`, background: `rgba(214,0,28,${0.35 * (1 - p)})` }} />
            <div style={{ position: "absolute", left: x - 10 - p * 36, top: y - 10 - p * 36, width: 20 + p * 72, height: 20 + p * 72, borderRadius: "50%", border: `3px solid rgba(255,45,85,${0.8 * (1 - p)})` }} />
          </React.Fragment>
        );
      })}
      <svg width={size} height={size * 1.4} viewBox="0 0 24 34" style={{ position: "absolute", left: x, top: y, opacity: vis, transform: `scale(${press})`, transformOrigin: "2px 2px", filter: "drop-shadow(0 6px 8px rgba(0,0,0,.55))" }}>
        <path d="M2 2 L2 26 L8 20.5 L12.5 31 L16.2 29.4 L11.8 19.2 L20 19 Z" fill="#fff" stroke="#111" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </>
  );
};

/* ---------- icons ---------- */
export const WaIcon: React.FC<{ size?: number; color?: string }> = ({ size = 40, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 32 32"><path fill={color} d="M16.04 3C8.86 3 3.03 8.82 3.03 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.96 12.96 0 0 0 16.04 29C23.22 29 29 23.18 29 16S23.22 3 16.04 3Zm0 23.7c-2.02 0-3.99-.54-5.71-1.57l-.41-.24-3.96 1.04 1.06-3.86-.27-.4A10.63 10.63 0 0 1 5.35 16c0-5.9 4.8-10.7 10.7-10.7 5.89 0 10.62 4.8 10.62 10.7s-4.73 10.7-10.63 10.7Zm5.87-8.01c-.32-.16-1.9-.94-2.2-1.04-.29-.11-.5-.16-.72.16-.21.32-.83 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.36-.5-2.59-1.6-.96-.85-1.6-1.9-1.79-2.22-.19-.32-.02-.5.14-.66.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.1-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66 0 1.57 1.14 3.09 1.3 3.3.16.21 2.25 3.43 5.44 4.81.76.33 1.35.52 1.81.67.76.24 1.46.21 2 .13.61-.09 1.9-.78 2.16-1.53.27-.75.27-1.39.19-1.53-.08-.13-.29-.21-.61-.37Z" /></svg>
);
