import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { CAPS, FONT, INK, ORANGE, back, eo, ip, vn } from "./lib";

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
  const idx = CAPS.findIndex(([a, b], i) => t >= vn(a) && t < Math.max(vn(b) + 0.25, i + 1 < CAPS.length ? vn(CAPS[i + 1][0]) : 99));
  if (idx < 0) return null;
  const [a, , text, hi] = CAPS[idx];
  const p = ip(t, [vn(a), vn(a) + 0.18], [0, 1], back);
  const col = HI[idx % HI.length];
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 1330, height: 270, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", transform: `scale(${0.7 + 0.3 * p})`, opacity: Math.min(1, p * 2) }}>
      {text.split("/").map((line, li) => (
        <div key={li} style={{ fontFamily: FONT, fontWeight: 900, fontSize: Math.max(...text.split("/").map((l) => l.length)) > 11 ? 96 : 128, lineHeight: 1.04, textAlign: "center", letterSpacing: -3, color: "#fff", WebkitTextStroke: `18px ${INK}`, paintOrder: "stroke fill", textShadow: `0 10px 0 ${INK}` }}>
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
const SLOT = { pre: 235, sp: 335 } as const; // left x of each 70px-wide filter slot
const FY = 508; // top of filter body
const Filter: React.FC<FilterSpec> = ({ kind, dy = 0, dirty, op = 1, rot = 0, sc = 1 }) => {
  const x = SLOT[kind], y = FY + dy, lab = kind === "pre" ? "#6a4fd1" : "#d6001c";
  return (
    <g opacity={op} transform={`translate(${x + 35} ${y + 110}) rotate(${rot}) scale(${sc}) translate(-35 -110)`}>
      <rect x={0} y={0} width={70} height={220} rx={14} fill={dirty ? "#c99a62" : "#fafafa"} {...sw} strokeWidth={7} />
      <rect x={-5} y={-12} width={80} height={24} rx={9} fill="#3a3d46" {...sw} strokeWidth={7} />
      <rect x={7} y={62} width={56} height={118} rx={7} fill={dirty ? "#8a6a45" : lab} {...sw} strokeWidth={5} />
      <text x={35} y={128} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={24} fill="#fff">{kind === "pre" ? "PRE" : "SP"}</text>
      <rect x={12} y={12} width={8} height={40} rx={4} fill="#fff" opacity={0.55} />
      {dirty && [[20, 30], [50, 48], [24, 196], [48, 208], [16, 150]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={5} fill="#6b4a2b" opacity={0.7} />)}
    </g>
  );
};

/* LG PuriCare WD516AN, front view (white): black top cap + touch panel, dispenser arm with the drop button,
   translucent band, lower front cover hiding the PRE / SP filters, flat drip tray. Coordinates: viewBox 0 0 640 820. */
export const Purifier: React.FC<{
  icon?: string; glow?: number; open?: number; tray?: number; tap?: number; cold?: number; filters?: FilterSpec[]; chipHi?: { pre?: number; sp?: number };
  children?: React.ReactNode;
}> = ({ icon = "#fff", glow = 0, open = 0, tray = 0, tap = 0, cold = 0, filters = [], chipHi = {}, children }) => (
  <g>
    <g transform={`translate(0 ${tray * 46})`}>
      <rect x={140} y={735} width={360} height={56} rx={20} fill="#f4f5f7" {...sw} />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={184 + i * 46} y={752} width={30} height={7} rx={3.5} fill="#9aa1ad" />)}
      <circle cx={320} cy={773} r={9} fill="#9aa1ad" stroke={INK} strokeWidth={4} />
    </g>
    <rect x={200} y={150} width={240} height={590} rx={44} fill="#f4f5f7" {...sw} />
    <rect x={198} y={215} width={244} height={70} rx={16} fill="#dfe6ee" {...sw} />
    <rect x={214} y={228} width={212} height={8} rx={4} fill="#fff" opacity={0.7} />
    {/* cavity, chips, filters */}
    <rect x={215} y={462} width={210} height={271} rx={18} fill="#2b2e36" {...sw} />
    {open > 0.5 && (
      <g opacity={ip(open, [0.5, 1], [0, 1])}>
        {(["pre", "sp"] as const).map((k) => {
          const hi = chipHi[k] ?? 0;
          return (
            <g key={k} transform={`translate(${SLOT[k] + 35} 487) scale(${1 + hi * 0.2}) translate(-35 -12)`}>
              <rect width={70} height={24} rx={8} fill={k === "pre" ? "#2a5bd7" : "#d6001c"} {...sw} strokeWidth={5} />
              <text x={35} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={17} fill="#fff">{k === "pre" ? "PRE" : "SP"}</text>
            </g>
          );
        })}
      </g>
    )}
    {filters.map((s, i) => <Filter key={i} {...s} />)}
    {/* lower front cover, hinged at its left edge */}
    <g transform={`translate(205 0) scale(${Math.max(0.06, 1 - open * 0.94)} 1) translate(-205 0)`} opacity={ip(open, [0.85, 1], [1, 0])}>
      <rect x={205} y={462} width={230} height={273} rx={20} fill="#eef0f3" {...sw} />
      <rect x={412} y={570} width={12} height={70} rx={6} fill="#b3b8c2" stroke={INK} strokeWidth={4} />
    </g>
    {/* black cap + touch panel */}
    <rect x={178} y={96} width={284} height={128} rx={40} fill="#15151b" {...sw} />
    <rect x={285} y={120} width={70} height={12} rx={4} fill="#ff6b6b" opacity={0.85} />
    {[240, 400].map((x) => <circle key={x} cx={x} cy={156} r={11} fill="none" stroke="#8b8f99" strokeWidth={3} />)}
    <circle cx={400} cy={188} r={15} fill="none" stroke="#8b8f99" strokeWidth={3} />
    <circle cx={240} cy={188} r={15} fill="#3ea6ff" stroke="#fff" strokeWidth={3} />
    <g transform="translate(240 188)" stroke="#fff" strokeWidth={3.5} strokeLinecap="round">{[0, 60, 120].map((a) => <line key={a} x1={0} y1={-9} x2={0} y2={9} transform={`rotate(${a})`} />)}</g>
    {cold > 0 && <circle cx={240} cy={188} r={15 + cold * 16} fill="none" stroke="#3ea6ff" strokeWidth={5} opacity={1 - cold} />}
    {/* dispenser arm with the drop button */}
    <rect x={285} y={175} width={70} height={255} rx={16} fill="#f4f5f7" {...sw} />
    <rect x={285} y={170} width={70} height={72} rx={22} fill="#15151b" {...sw} />
    <circle cx={320} cy={205} r={24} fill="#0f0f14" stroke="#3a3d46" strokeWidth={4} />
    {glow > 0 && <circle cx={320} cy={205} r={24 + glow * 16} fill="none" stroke={icon} strokeWidth={5} opacity={1 - glow} />}
    <Drop x={318} y={208} s={0.72} color={icon} />
    <g transform={`rotate(${tap} 320 430)`}><rect x={311} y={430} width={18} height={28} rx={5} fill="#c9ced6" {...sw} strokeWidth={5} /></g>
    {children}
  </g>
);

/* places an SVG window (vb = x,y,w,h in the 640x820 drawing) on the 1080x1920 canvas */
export const Machine: React.FC<{ cx?: number; top?: number; s?: number; vb?: [number, number, number, number]; clip?: boolean; children: React.ReactNode }> = ({ cx = 540, top = 330, s = 1.2, vb = [0, 0, 640, 820], clip, children }) => (
  <div style={{ position: "absolute", left: cx - (vb[2] * s) / 2, top, width: vb[2] * s, height: vb[3] * s }}>
    <svg viewBox={vb.join(" ")} width="100%" height="100%" style={{ overflow: clip ? "hidden" : "visible" }}>{children}</svg>
  </div>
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
