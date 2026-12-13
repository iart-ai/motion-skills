import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import TL from "./timeline.json";
import { INK, ORANGE, FONT, LV, SceneKey, back, eo, eio, ip, sec } from "./lib";
import { BG, Badge, CaptionBar, Chip, Drop, Finger, FilterSpec, Machine, Purifier, Sparkle } from "./ui";

const Scene: React.FC<{ k: SceneKey; bg: string; dot?: string; children: React.ReactNode }> = ({ k, bg, dot, children }) => (
  <AbsoluteFill>
    <BG c={bg} dot={dot} />
    {children}
    <CaptionBar from={sec(TL.scenes[k][0])} />
  </AbsoluteFill>
);

const mix = (p: number) => `rgb(${Math.round(255 - 193 * p)},${Math.round(122 + 44 * p)},${Math.round(26 + 229 * p)})`; // orange -> LG blue
const Check: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={30} fill="#27c46b" stroke={INK} strokeWidth={6} />
    <path d="M-14,2 L-4,13 L15,-10" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const Arrow: React.FC<{ x: number; y: number; rot?: number; s?: number; c?: string }> = ({ x, y, rot = 0, s = 1, c = "#ffe14d" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-60,-22 L10,-22 L10,-50 L66,0 L10,50 L10,22 L-60,22Z" fill={c} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
  </g>
);
const OLD: FilterSpec[] = [{ kind: "pre", dirty: true }, { kind: "sp", dirty: true }];
const LOW: [number, number, number, number] = [130, 400, 380, 440]; // lower half: filter bay + tray
const LOWP = { vb: LOW, s: 2.3, top: 310, clip: true } as const;
const WHOLE = { vb: [60, 60, 520, 740] as [number, number, number, number], s: 1.35, top: 300, clip: true } as const;
const Spin: React.FC<{ t: number; x: number; y: number; ccw?: boolean; c: string }> = ({ t, x, y, ccw, c }) =>
  t > 0 && t < 1 ? (
    <g transform={`translate(${x} ${y}) scale(${ccw ? -1 : 1} 1) rotate(${t * 360})`}>
      <path d="M-26,0 A26,26 0 1 1 0,26" fill="none" stroke={c} strokeWidth={8} strokeLinecap="round" />
      <path d="M-40,5 L-26,-11 L-12,5Z" fill={c} stroke={INK} strokeWidth={3} />
    </g>
  ) : null;

/* S1 hook: orange icon + callout bubble */
export const S1: React.FC = () => {
  const f = useCurrentFrame();
  const pop = ip(f, [4, 22], [0, 1], back), g = (f % 28) / 28;
  const flash = 0.5 + 0.5 * Math.sin(f / 3.2);
  return (
    <Scene k="s1" bg="#14213d" dot="rgba(255,255,255,.12)">
      <Chip text="⚠ PENAPIS PERLU DITUKAR" bg={ORANGE} color={INK} />
      <Machine cx={700}><Purifier icon={ORANGE} glow={g} /></Machine>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={470} y1={780} x2={692} y2={590} stroke="#d6001c" strokeWidth={14} strokeLinecap="round" opacity={pop} />
        <g transform={`translate(290 900) scale(${pop})`}>
          <circle r={236} fill="#d6001c" />
          <circle r={208} fill="#0e0e14" />
          <circle r={104} fill="none" stroke={ORANGE} strokeWidth={6} opacity={flash * 0.8} />
          <g transform="scale(5.2) translate(-5 0)"><Drop x={0} y={0} s={1} color={ORANGE} /></g>
        </g>
      </svg>
    </Scene>
  );
};

/* S2 langkah 1: tarik dulang, pusing paip */
export const S2: React.FC = () => {
  const f = useCurrentFrame(), k = "s2" as const;
  const tray = ip(f, [LV(k, 7.3), LV(k, 8.5)], [0, 1], eo);
  const tap = ip(f, [LV(k, 10.1), LV(k, 10.9)], [0, 80], eio);
  const bob = Math.sin(f / 4) * 12;
  return (
    <Scene k="s2" bg="#ffe066" dot="rgba(255,255,255,.4)">
      <Badge n={1} />
      <Machine {...WHOLE}><Purifier icon={ORANGE} tray={tray} tap={tap}>
        {f < LV(k, 9) && <Arrow x={70 + bob} y={765} s={1.1} />}
        {f >= LV(k, 9.9) && f < LV(k, 11.2) && <g transform="translate(320 478)"><path d="M-50,0 A50,50 0 0 0 50,0" fill="none" stroke="#ff5ea0" strokeWidth={10} strokeLinecap="round" /><path d="M60,-12 L44,16 L76,16Z" fill="#ff5ea0" stroke={INK} strokeWidth={4} /></g>}
      </Purifier></Machine>
    </Scene>
  );
};

/* S3 langkah 2: tarik keluar penutup penapis */
export const S3: React.FC = () => {
  const f = useCurrentFrame(), k = "s3" as const;
  const open = ip(f, [LV(k, 12.7), LV(k, 13.8)], [0, 1], eo);
  const bob = Math.sin(f / 4) * 12;
  return (
    <Scene k="s3" bg="#b8f2e6" dot="rgba(255,255,255,.5)">
      <Badge n={2} />
      <Machine {...LOWP}><Purifier open={open} icon={ORANGE} tray={1} filters={open > 0.4 ? OLD : []}>
        {open < 0.5 && <Arrow x={140 + bob} y={640} s={1} />}
      </Purifier></Machine>
    </Scene>
  );
};

/* S4 langkah 3: pegang, pusing lawan jam, tarik */
const slide = (f: number, a: number, b: number) => ip(f, [a, b], [0, 1], eio);
export const S4: React.FC = () => {
  const f = useCurrentFrame(), k = "s4" as const;
  const spec = (kind: "pre" | "sp", tw: number, out: number): FilterSpec => {
    const o = slide(f, LV(k, out), LV(k, out + 0.8)), t = ip(f, [LV(k, tw), LV(k, tw + 0.7)], [0, 1]);
    return { kind, dirty: true, dy: o * 50, sc: 1 + o * 0.5, op: 1 - ip(f, [LV(k, out + 0.2), LV(k, out + 0.8)], [0, 1]), rot: -Math.sin(t * Math.PI) * 14 * (1 - o) };
  };
  const t = (a: number) => ip(f, [LV(k, a), LV(k, a + 0.8)], [0, 1]);
  return (
    <Scene k="s4" bg="#ffcdb2" dot="rgba(255,255,255,.45)">
      <Badge n={3} />
      <Machine {...LOWP}><Purifier open={1} icon={ORANGE} tray={1} filters={[spec("pre", 17.9, 19.4), spec("sp", 18.4, 19.8)]}>
        <Spin t={t(17.9)} x={270} y={470} ccw c="#ffe14d" /><Spin t={t(18.4)} x={370} y={470} ccw c="#ffe14d" />
      </Purifier></Machine>
    </Scene>
  );
};

/* S5 langkah 4: pasang baharu, pusing ikut jam, tolak padat */
export const S5: React.FC = () => {
  const f = useCurrentFrame(), k = "s5" as const;
  const inn = (kind: "pre" | "sp", a: number): FilterSpec => {
    const p = slide(f, LV(k, a), LV(k, a + 0.8)), push = slide(f, LV(k, 26.8), LV(k, 27.5)), tw = ip(f, [LV(k, 25.2), LV(k, 26.2)], [0, 1]);
    return { kind, dy: (1 - p) * 50 + (1 - push) * 10 * p, op: ip(f, [LV(k, a), LV(k, a + 0.25)], [0, 1]), sc: 1 + (1 - p) * 0.5, rot: Math.sin(tw * Math.PI) * 12 };
  };
  const hi = (a: number, b: number) => (f > LV(k, a) && f < LV(k, b) ? 0.5 + 0.5 * Math.sin(f / 2.5) : 0);
  const ck = (a: number) => ip(f, [LV(k, a), LV(k, a + 0.3)], [0, 1], back);
  const t = ip(f, [LV(k, 25.2), LV(k, 26.2)], [0, 1]);
  return (
    <Scene k="s5" bg="#bde0fe" dot="rgba(255,255,255,.55)">
      <Badge n={4} />
      <Machine {...LOWP}><Purifier open={1} icon={ORANGE} tray={1} filters={[inn("pre", 22.2), inn("sp", 22.9)]} chipHi={{ pre: hi(23.7, 24.8), sp: hi(23.9, 24.9) }}>
        <Spin t={t} x={270} y={470} c="#27c46b" /><Spin t={t} x={370} y={470} c="#27c46b" />
        <Check x={310} y={480} s={ck(27.8) * 0.6} /><Check x={410} y={480} s={ck(27.95) * 0.6} />
      </Purifier></Machine>
    </Scene>
  );
};

/* S6 langkah 5: tutup penutup + dulang, mesin bilas 7 minit */
export const S6: React.FC = () => {
  const f = useCurrentFrame(), k = "s6" as const;
  const open = 1 - ip(f, [LV(k, 29.5), LV(k, 30.4)], [0, 1], eo);
  const tray = 1 - ip(f, [LV(k, 31.4), LV(k, 32.1)], [0, 1], eo);
  const sp = ip(f, [LV(k, 30.3), LV(k, 30.6)], [0, 1], back);
  const clk = ip(f, [LV(k, 32.7), LV(k, 33.1)], [0, 1], back), hand = ip(f, [LV(k, 32.8), LV(k, 35.0)], [0, 1080], (t) => t);
  return (
    <Scene k="s6" bg="#e0c3fc" dot="rgba(255,255,255,.5)">
      <Badge n={5} />
      <Machine {...LOWP}><Purifier open={open} icon={ORANGE} tray={tray} filters={[{ kind: "pre" }, { kind: "sp" }]}>
        {open === 0 && clk === 0 && <><Sparkle x={440} y={500} s={1.4 * sp} c="#ffe14d" /><Sparkle x={200} y={700} s={sp} c="#fff" /></>}
        {clk > 0 && (
          <g transform={`translate(320 600) scale(${clk * 1.7})`}>
            <circle r={44} fill="#fff" stroke={INK} strokeWidth={6} />
            {[0, 90, 180, 270].map((a) => <line key={a} x1={0} y1={-36} x2={0} y2={-30} stroke={INK} strokeWidth={4} transform={`rotate(${a})`} />)}
            <line x1={0} y1={0} x2={0} y2={-30} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${hand})`} />
            <line x1={0} y1={0} x2={0} y2={-18} stroke="#d6001c" strokeWidth={6} strokeLinecap="round" transform={`rotate(${hand / 12})`} />
          </g>
        )}
      </Purifier></Machine>
    </Scene>
  );
};

/* S7 langkah akhir: tekan lama butang sejuk 3 saat */
export const S7: React.FC = () => {
  const f = useCurrentFrame(), k = "s7" as const;
  const fy = ip(f, [LV(k, 36.9), LV(k, 37.6)], [160, 0], eo) + (f > LV(k, 37.7) && f < LV(k, 37.85) ? 8 : 0);
  const prog = ip(f, [LV(k, 37.7), LV(k, 39.8)], [0, 1], (t) => t);
  const blue = ip(f, [LV(k, 39.75), LV(k, 40.1)], [0, 1]);
  const C = 2 * Math.PI * 26, n = Math.min(3, Math.ceil(prog * 3));
  const pulse = ((f - LV(k, 37.7)) % 20) / 20;
  return (
    <Scene k="s7" bg="#fff3b0" dot="rgba(255,255,255,.6)">
      <Badge n={6} label="LANGKAH AKHIR" />
      <Machine vb={[60, 70, 520, 430]} s={1.9} top={380} clip>
        <Purifier icon={mix(blue)} cold={prog > 0 && prog < 1 ? pulse : 0}>
          <circle cx={240} cy={188} r={26} fill="none" stroke="#27c46b" strokeWidth={7} strokeLinecap="round" strokeDasharray={`${C * prog} ${C}`} transform="rotate(-90 240 188)" />
          {f > LV(k, 36.9) && <g transform={`translate(240 ${190 + fy}) rotate(30)`}><Finger x={0} y={0} s={0.7} /></g>}
          {prog > 0 && n > 0 && <text x={470} y={150} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={96} fill="#fff" stroke={INK} strokeWidth={14} paintOrder="stroke">{n}</text>}
          {blue > 0.7 && <><Sparkle x={400} y={130} s={1.1} c="#fff" /><Sparkle x={250} y={110} s={0.8} c="#ffe14d" /></>}
        </Purifier>
      </Machine>
    </Scene>
  );
};

/* S8 siap: ikon biru, air bersih */
export const S8: React.FC = () => {
  const f = useCurrentFrame(), k = "s8" as const;
  const pour = ip(f, [LV(k, 41.6), LV(k, 42.0)], [0, 1]), lvl = ip(f, [LV(k, 41.8), LV(k, 44.5)], [0, 1], (t) => t);
  const ok = ip(f, [LV(k, 40.5), LV(k, 40.9)], [0, 1], back);
  const tw = Math.sin(f / 5);
  return (
    <Scene k="s8" bg="#a50034" dot="rgba(255,255,255,.18)">
      <Chip text="LG WD516AN · WD518AN" bg="#fff" color={INK} />
      <Machine {...WHOLE}>
        <Purifier icon="#3ea6ff">
          <rect x={316} y={458} width={8} height={pour * (690 - 458 - lvl * 40)} rx={4} fill="#7fd6ff" />
          <path d="M280,640 L360,640 L350,735 L290,735Z" fill="rgba(255,255,255,.35)" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d={`M${293},${735 - lvl * 80} L${347},${735 - lvl * 80} L${350},733 L${291},733Z`} fill="#7fd6ff" />
          <Check x={410} y={140} s={ok * 1.5} />
          <Sparkle x={400 + tw * 6} y={230} s={0.9} c="#fff" /><Sparkle x={240} y={260 - tw * 6} s={0.7} c="#ffe14d" />
        </Purifier>
      </Machine>
    </Scene>
  );
};
