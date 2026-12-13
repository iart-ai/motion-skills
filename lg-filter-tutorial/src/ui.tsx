import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { CAPS, FONT, INK, ORANGE, back, eo, ip, v } from "./lib";

/* flat background + slow drifting dots */
export const BG: React.FC<{ c: string; dot?: string }> = ({ c, dot = "rgba(255,255,255,.35)" }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: c, overflow: "hidden" }}>
      {Array.from({ length: 16 }).map((_, i) => {
        const s = 14 + random(`s${i}`) * 34, x = random(`x${i}`) * 1080;
        const y = (((random(`y${i}`) * 2100 - f * (0.5 + random(`v${i}`))) % 2100) + 2100) % 2100 - 100;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", background: dot }} />;
      })}
    </AbsoluteFill>
  );
};

/* step chip + progress dots, kept inside TikTok safe zone */
export const Badge: React.FC<{ n: number; label?: string }> = ({ n, label }) => {
  const f = useCurrentFrame();
  const p = ip(f, [0, 12], [0, 1], back);
  return (
    <div style={{ position: "absolute", top: 190, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 22, transform: `scale(${p})`, opacity: p > 0 ? 1 : 0 }}>
      <div style={{ background: INK, color: "#ffe14d", fontFamily: FONT, fontWeight: 900, fontSize: 84, padding: "10px 44px", borderRadius: 26, boxShadow: `0 10px 0 rgba(0,0,0,.25)`, letterSpacing: 2 }}>
        {label ?? `LANGKAH ${n}`}
      </div>
      {!label && (
        <div style={{ display: "flex", gap: 16 }}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} style={{ width: i === n ? 54 : 22, height: 22, borderRadius: 11, background: i <= n ? INK : "rgba(0,0,0,.2)" }} />
          ))}
        </div>
      )}
    </div>
  );
};

/* big white caption with dark outline; key word coloured; follows the voice-over timing */
const HI = ["#ffe14d", "#ff5ea0", "#5ef2c0"];
export const CaptionBar: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame() + from; // global frame
  const t = f / 30;
  const idx = CAPS.findIndex(([a, b], i) => t >= v(a) && t < Math.max(v(b) + 0.25, i + 1 < CAPS.length ? v(CAPS[i + 1][0]) : 99));
  if (idx < 0) return null;
  const [a, , text, hi] = CAPS[idx];
  const p = ip(t, [v(a), v(a) + 0.18], [0, 1], back);
  const col = HI[idx % HI.length];
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 1330, height: 270, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", transform: `scale(${0.7 + 0.3 * p})`, opacity: Math.min(1, p * 2) }}>
      {text.split("/").map((line, li) => (
        <div key={li} style={{ fontFamily: FONT, fontWeight: 900, fontSize: Math.max(...text.split("/").map((l) => l.length)) > 13 ? 96 : 128, lineHeight: 1.04, textAlign: "center", letterSpacing: -3, color: "#fff", WebkitTextStroke: `18px ${INK}`, paintOrder: "stroke fill", textShadow: `0 10px 0 ${INK}` }}>
          {line.split(" ").map((w, wi) => (
            <span key={wi} style={{ color: hi.split(" ").includes(w) ? col : "#fff" }}>{w}{" "}</span>
          ))}
        </div>
      ))}
    </div>
  );
};

/* ---------------- illustration parts (SVG, viewBox 640x820) ---------------- */
const sw = { stroke: INK, strokeWidth: 10, strokeLinejoin: "round" as const };

export const Drop: React.FC<{ x: number; y: number; s?: number; color: string }> = ({ x, y, s = 1, color }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
    <path d="M-4,-26 C10,-6 16,4 16,14 A20,20 0 0 1 -24,14 C-24,4 -18,-6 -4,-26Z" />
    <circle cx={24} cy={-12} r={7} /><circle cx={34} cy={2} r={5} />
  </g>
);

export type FilterSpec = { kind: "pre" | "sp"; dy?: number; dirty?: boolean; op?: number; rot?: number; sc?: number };
const SLOT = { pre: 151, sp: 255 } as const;
const Filter: React.FC<FilterSpec> = ({ kind, dy = 0, dirty, op = 1, rot = 0, sc = 1 }) => {
  const x = SLOT[kind], y = 300 + dy, lab = kind === "pre" ? "#6a4fd1" : "#d6001c";
  return (
    <g opacity={op} transform={`translate(${x + 42} ${y + 160}) rotate(${rot}) scale(${sc}) translate(${-42} ${-160})`}>
      <rect x={0} y={0} width={84} height={320} rx={16} fill={dirty ? "#c99a62" : "#fafafa"} {...sw} strokeWidth={8} />
      <rect x={-6} y={-14} width={96} height={30} rx={10} fill="#3a3d46" {...sw} strokeWidth={8} />
      <rect x={8} y={84} width={68} height={170} rx={8} fill={dirty ? "#8a6a45" : lab} {...sw} strokeWidth={6} />
      <text x={42} y={160} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill="#fff">{kind === "pre" ? "PRE" : "SP"}</text>
      <rect x={16} y={14} width={9} height={60} rx={4} fill="#fff" opacity={0.55} />
      {dirty && [[22, 40], [58, 66], [30, 270], [60, 296], [20, 200]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={6} fill="#6b4a2b" opacity={0.7} />)}
    </g>
  );
};

export const Purifier: React.FC<{
  icon?: string; glow?: number; open?: number; filters?: FilterSpec[]; chipHi?: { pre?: number; sp?: number; show?: number };
  children?: React.ReactNode;
}> = ({ icon = "#fff", glow = 0, open = 0, filters = [], chipHi = {}, children }) => (
  <svg viewBox="0 0 640 820" width="100%" height="100%" style={{ overflow: "visible" }}>
    <rect x={60} y={742} width={420} height={40} rx={14} fill="#c9ced6" {...sw} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={86 + i * 52} y={752} width={30} height={8} rx={4} fill="#9aa1ad" />)}
    <rect x={80} y={150} width={340} height={600} rx={28} fill="#f4f5f7" {...sw} />
    <rect x={64} y={88} width={372} height={86} rx={32} fill="#4a4e57" {...sw} />
    <rect x={110} y={120} width={280} height={14} rx={7} fill="#2c2f36" />
    {/* cavity + chips + filters */}
    <rect x={110} y={230} width={270} height={470} rx={20} fill="#2b2e36" {...sw} />
    {open > 0.5 && (
      <g opacity={ip(open, [0.5, 1], [0, 1])}>
        {(["pre", "sp"] as const).map((k) => {
          const hi = chipHi[k] ?? 0;
          return (
            <g key={k} transform={`translate(${SLOT[k] + 42} 262) scale(${1 + hi * 0.18}) translate(${-42} ${-17})`}>
              <rect width={84} height={34} rx={10} fill={k === "pre" ? "#2a5bd7" : "#d6001c"} {...sw} strokeWidth={6} />
              <text x={42} y={25} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={24} fill="#fff">{k === "pre" ? "PRE" : "SP"}</text>
            </g>
          );
        })}
      </g>
    )}
    {filters.map((s, i) => <Filter key={i} {...s} />)}
    {/* front cover hinges open from the left edge */}
    <g transform={`translate(110 0) scale(${Math.max(0.06, 1 - open * 0.94)} 1) translate(-110 0)`} opacity={ip(open, [0.85, 1], [1, 0])}>
      <rect x={110} y={230} width={270} height={470} rx={20} fill="#e9ebef" {...sw} />
      <rect x={338} y={430} width={14} height={90} rx={7} fill="#b3b8c2" stroke={INK} strokeWidth={5} />
    </g>
    {/* dispenser head */}
    <rect x={390} y={190} width={170} height={200} rx={24} fill="#f4f5f7" {...sw} />
    <circle cx={475} cy={258} r={46} fill="#15151b" {...sw} />
    {glow > 0 && <circle cx={475} cy={258} r={46 + glow * 14} fill="none" stroke={icon} strokeWidth={6} opacity={1 - glow} />}
    <Drop x={470} y={262} s={1.1} color={icon} />
    <circle cx={475} cy={340} r={22} fill="#a50034" stroke={INK} strokeWidth={6} />
    <text x={475} y={348} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={20} fill="#fff">LG</text>
    <rect x={462} y={390} width={26} height={34} rx={8} fill="#3a3d46" {...sw} strokeWidth={6} />
    {children}
  </svg>
);

/* wrapper that places the 640x820 SVG on the 1080x1920 canvas */
export const Machine: React.FC<{ cx?: number; top?: number; s?: number; children: React.ReactNode }> = ({ cx = 540, top = 330, s = 1.2, children }) => (
  <div style={{ position: "absolute", left: cx - 310 * s, top, width: 640 * s, height: 820 * s }}>{children}</div>
);

export const Sparkle: React.FC<{ x: number; y: number; s: number; c?: string }> = ({ x, y, s, c = "#fff" }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0,-30 C3,-8 8,-3 30,0 C8,3 3,8 0,30 C-3,8 -8,3 -30,0 C-8,-3 -3,-8 0,-30Z" fill={c} stroke={INK} strokeWidth={4} />
);

export const Finger: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-30} y={0} width={60} height={150} rx={30} fill="#f6c69b" {...sw} strokeWidth={8} />
    <rect x={-62} y={110} width={124} height={110} rx={34} fill="#f6c69b" {...sw} strokeWidth={8} />
  </g>
);

export const Chip: React.FC<{ text: string; bg: string; color?: string; top?: number }> = ({ text, bg, color = "#fff", top = 200 }) => {
  const f = useCurrentFrame();
  const p = ip(f, [0, 14], [0, 1], back);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${p})` }}>
      <div style={{ background: bg, color, fontFamily: FONT, fontWeight: 900, fontSize: 64, padding: "16px 46px", borderRadius: 30, border: `8px solid ${INK}`, boxShadow: `0 10px 0 ${INK}` }}>{text}</div>
    </div>
  );
};
export { eo, ORANGE };
