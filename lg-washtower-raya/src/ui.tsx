import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import TL from "./timeline.json";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";

export const FPS = TL.fps;
export const F = (s: number) => Math.round(s * FPS);
export const C = { red: "#c8002f", lg: "#a50034", ink: "#0b0b0f", white: "#ffffff", yellow: "#ffd84d", wa: "#128c4b" };
export const FONT = "Montserrat, Arial, sans-serif";
export const ip = (f: number, a: [number, number], b: [number, number]) =>
  interpolate(f, a, b, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
/** Stop-motion clock: holds each value for `n` frames. */
const step = (f: number, n = 4) => Math.floor(f / n);

/** Children show from `at` to `to` (scene seconds); their useCurrentFrame() starts at 0. */
export const At: React.FC<{ at: number; to: number; children: React.ReactNode }> = ({ at, to, children }) => (
  <Sequence from={F(at)} durationInFrames={F(to) - F(at)}>{children}</Sequence>
);

type ClipProps = { n: string; at: number; to: number; trim?: number; rate?: number; dy?: number; zoom?: [number, number]; origin?: string; punch?: boolean };
/** Source footage. Uniform zoom only. `dy` lifts the frame so the action clears the paper sheet (max -480: the sheet starts at y 1420). */
const Footage: React.FC<ClipProps & { len: number }> = ({ n, trim = 0, rate = 1, dy = -200, zoom = [1, 1.06], origin = "50% 50%", punch, len }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, len], zoom) * (punch ? ip(f, [0, 7], [1.09, 1]) : 1);
  return (
    <AbsoluteFill style={{ top: dy, height: 1920, scale: String(z), transformOrigin: origin }}>
      <Video src={staticFile(`video/${n}.mp4`)} trimBefore={F(trim)} playbackRate={rate} muted style={{ width: "100%", height: "100%" }} />
      {punch ? <AbsoluteFill style={{ background: "#fff", opacity: ip(f, [0, 5], [0.45, 0]) }} /> : null}
    </AbsoluteFill>
  );
};
export const Clip: React.FC<ClipProps> = (p) => (
  <At at={p.at} to={p.to}><Footage punch={p.at > 0} {...p} len={F(p.to - p.at)} /></At>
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

/** Torn paper label: white fibre edge + coloured sheet + shadow. */
export const Paper: React.FC<{ children: React.ReactNode; bg?: string; color?: string; seed: string; pad?: string }> = ({ children, bg = C.white, color = C.ink, seed, pad = "26px 46px" }) => (
  <div style={{ filter: "drop-shadow(0 14px 18px rgba(0,0,0,.45))" }}>
    <div style={{ background: "#fbf7ef", clipPath: torn(seed + "e"), padding: 9 }}>
      <div style={{ background: bg, color, clipPath: torn(seed), padding: pad, textAlign: "center", fontFamily: FONT, fontWeight: 900, lineHeight: 1.08, whiteSpace: "nowrap" }}>{children}</div>
    </div>
  </div>
);

/** Full-width row centred inside the Reels/TikTok safe area. */
export const Row: React.FC<{ y: number; children: React.ReactNode; gap?: number }> = ({ y, children, gap = 14 }) => (
  <div style={{ position: "absolute", top: y, left: 60, width: 960, display: "flex", flexDirection: "column", alignItems: "center", gap }}>{children}</div>
);

/** Small paper sticker at a fixed point. */
export const Sticker: React.FC<{ x: number; y: number; seed: string; bg?: string; color?: string; size?: number; rot?: number; children: React.ReactNode }> = ({ x, y, seed, bg = C.yellow, color = C.ink, size = 56, rot = -4, children }) => (
  <div style={{ position: "absolute", left: x, top: y }}><Pop rot={rot}><Paper seed={seed} bg={bg} color={color} pad="16px 30px"><div style={{ fontSize: size }}>{children}</div></Paper></Pop></div>
);

/** Comic burst cut from paper. */
export const Burst: React.FC<{ x: number; y: number; size?: number; bg?: string; children: React.ReactNode }> = ({ x, y, size = 330, bg = C.red, children }) => {
  const star = (k: number) => `polygon(${Array.from({ length: 28 }, (_, i) => {
    const r = (i % 2 ? 34 : 50) * k, a = (i / 28) * Math.PI * 2;
    return `${(50 + r * Math.cos(a)).toFixed(1)}% ${(50 + r * Math.sin(a)).toFixed(1)}%`;
  }).join(",")})`;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: size, height: size, filter: "drop-shadow(0 12px 14px rgba(0,0,0,.45))" }}>
      <Pop rot={-8}>
        <div style={{ width: size, height: size, background: "#fff", clipPath: star(1) }}>
          <div style={{ width: size, height: size, background: bg, clipPath: star(0.9), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: size * 0.24, color: "#fff" }}>{children}</div>
        </div>
      </Pop>
    </div>
  );
};

/** Presenter sticker, always on the left (TikTok's buttons are on the right), standing behind the paper sheet. Pops up on a new pose, then "boils" like stop motion. */
export const Presenter: React.FC<{ pose: 1 | 2 | 3 | 4; at: number; to: number; w?: number; still?: boolean }> = ({ pose, at, to, w = 430, still }) => (
  <At at={at} to={to}><PresenterIn pose={pose} w={w} still={still} /></At>
);
const PresenterIn: React.FC<{ pose: number; w: number; still?: boolean }> = ({ pose, w, still }) => {
  const f = useCurrentFrame();
  const up = still ? 1 : spring({ frame: f, fps: FPS, config: { damping: 12, stiffness: 150, mass: 0.7 } });
  const k = step(f, 5);
  return (
    <Img src={staticFile(`img/p${pose}.png`)} style={{
      position: "absolute", width: w, bottom: 1920 - 1420, left: 30,
      // a pose change dips a little; the presenter never leaves the picture
      translate: `0 ${(1 - up) * 90 + (random(`y${k}`) - 0.5) * 7}px`, rotate: `${(random(`r${k}`) - 0.5) * 1.8}deg`, transformOrigin: "50% 100%",
      filter: "drop-shadow(0 16px 18px rgba(0,0,0,.5))",
    }} />
  );
};

/** Name plate right under the presenter. */
export const NameTag: React.FC<{ x?: number; y?: number }> = ({ x = 36, y = 1332 }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: FONT, color: "#fff", background: C.ink, borderLeft: `14px solid ${C.red}`, borderRadius: 14, padding: "12px 26px 14px 20px", boxShadow: "0 12px 22px rgba(0,0,0,.45)", whiteSpace: "nowrap", lineHeight: 1.16 }}>
    <div style={{ fontWeight: 900, fontSize: 46, color: C.yellow }}>Muslimin Nading</div>
    <div style={{ fontWeight: 800, fontSize: 28 }}>LM 204 564 | LG Subscribe Manager</div>
    <div style={{ fontWeight: 800, fontSize: 28 }}>KIPMall Bangi</div>
  </div>
);

/** Coloured torn sheet across the bottom: hides the presenter's waist, carries the captions. */
export const Sheet: React.FC<{ color: string; seed: string; name: string; model: string }> = ({ color, seed, name, model }) => (
  <div style={{ position: "absolute", left: -30, top: 1390, width: 1140, height: 640, filter: "drop-shadow(0 -10px 16px rgba(0,0,0,.4))" }}>
    <div style={{ width: "100%", height: "100%", background: "#fbf7ef", clipPath: torn(seed + "e", 1.5), paddingTop: 16 }}>
      <div style={{ width: "100%", height: "100%", clipPath: torn(seed, 1.5), backgroundColor: color, backgroundImage: "radial-gradient(rgba(0,0,0,.16) 22%, transparent 24%)", backgroundSize: "26px 26px", paddingTop: 262, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 46, lineHeight: 1.25, color: "#fff" }}>
        {name}
        <div style={{ fontWeight: 800, fontSize: 32 }}>{model}</div>
      </div>
    </div>
  </div>
);

/** Torn sheet that sweeps up across each scene boundary; the cut is hidden at the middle frame.
 *  Drawn on a canvas: as HTML or SVG, Chromium at random left stale raster tiles of it on screen after the wipe. */
export const PaperWipes: React.FC<{ cuts: { at: number; color: string }[] }> = ({ cuts }) => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.clearRect(0, 0, 1080, 1920);
    const cut = cuts.find((c) => Math.abs(frame - c.at) <= 7);
    if (!cut) return;
    const top = interpolate(frame - cut.at, [-7, -1, 1, 7], [2050, -130, -130, -2300], { easing: Easing.inOut(Easing.quad) });
    const sheet = (dy: number, k: string, fill: string) => {
      const x = (i: number) => -20 + (i / 24) * 1120;
      const j = (i: number, side: string) => random(`${cut.at}${k}${side}${i}`) * 60;
      const p = new Path2D();
      for (let i = 0; i <= 24; i++) p.lineTo(x(i), top + dy + j(i, "t"));
      for (let i = 24; i >= 0; i--) p.lineTo(x(i), top + 2180 - dy - j(i, "b"));
      g.fillStyle = fill;
      g.fill(p);
      return p;
    };
    sheet(-18, "e", "rgba(0,0,0,.25)");
    sheet(0, "e", "#fbf7ef");
    g.save();
    g.clip(sheet(24, "p", cut.color));
    g.fillStyle = "rgba(0,0,0,.16)";
    g.beginPath();
    for (let y = 13; y < 1920; y += 26) for (let x = 13; x < 1080; x += 26) { g.moveTo(x + 4, y); g.arc(x, y, 4, 0, Math.PI * 2); }
    g.fill();
    g.restore();
  }, [frame, cuts]);
  return <canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", inset: 0 }} />;
};
