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

const mix = (p: number) => `rgb(255,${Math.round(122 + 133 * p)},${Math.round(26 + 229 * p)})`; // orange -> white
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

/* S1 hook: orange icon + callout bubble */
export const S1: React.FC = () => {
  const f = useCurrentFrame();
  const pop = ip(f, [4, 22], [0, 1], back), g = (f % 28) / 28;
  const flash = 0.5 + 0.5 * Math.sin(f / 3.2);
  return (
    <Scene k="s1" bg="#14213d" dot="rgba(255,255,255,.12)">
      <Chip text="⚠ PENAPIS PERLU DITUKAR" bg={ORANGE} color={INK} />
      <Machine cx={680} s={1.2}><Purifier icon={ORANGE} glow={g} /></Machine>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={470} y1={760} x2={868} y2={648} stroke="#d6001c" strokeWidth={14} strokeLinecap="round" opacity={pop} />
        <g transform={`translate(300 860) scale(${pop})`}>
          <circle r={236} fill="#d6001c" />
          <circle r={208} fill="#0e0e14" />
          <circle r={104} fill="none" stroke={ORANGE} strokeWidth={6} opacity={flash * 0.8} />
          <g transform="scale(5.2) translate(-5 0)"><Drop x={0} y={0} s={1} color={ORANGE} /></g>
        </g>
      </svg>
    </Scene>
  );
};

/* S2 langkah 1: cabut plag */
export const S2: React.FC = () => {
  const f = useCurrentFrame();
  const px = ip(f, [LV("s2", 8.2), LV("s2", 9.0)], [640, 130], eio);
  const pulled = ip(f, [LV("s2", 8.9), LV("s2", 9.1)], [0, 1]);
  const ok = ip(f, [LV("s2", 10.9), LV("s2", 11.3)], [0, 1], back);
  const shake = f > LV("s2", 8.0) && f < LV("s2", 8.3) ? Math.sin(f * 3) * 4 : 0;
  return (
    <Scene k="s2" bg="#ffe066" dot="rgba(255,255,255,.4)">
      <Badge n={1} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* socket */}
        <rect x={720} y={690} width={270} height={270} rx={48} fill="#fff" stroke={INK} strokeWidth={10} />
        <rect x={792} y={766} width={26} height={72} rx={9} fill={INK} /><rect x={892} y={766} width={26} height={72} rx={9} fill={INK} />
        {/* cable + plug */}
        <path d={`M${px + shake - 10},820 C${px - 200},820 ${px - 240},1110 -60,1030`} fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
        <path d={`M${px + shake - 10},820 C${px - 200},820 ${px - 240},1110 -60,1030`} fill="none" stroke="#3b3f4a" strokeWidth={16} strokeLinecap="round" />
        <rect x={px + shake} y={776} width={110} height={88} rx={22} fill="#3b3f4a" stroke={INK} strokeWidth={10} />
        <rect x={px + shake + 110} y={791} width={50} height={18} rx={6} fill="#c9ced6" stroke={INK} strokeWidth={6} />
        <rect x={px + shake + 110} y={831} width={50} height={18} rx={6} fill="#c9ced6" stroke={INK} strokeWidth={6} />
        {pulled > 0 && pulled < 1 && <><Sparkle x={810} y={730} s={1.6 * (1 - pulled) + 0.4} c="#ffe14d" /><Sparkle x={900} y={940} s={1.2 * (1 - pulled) + 0.3} c="#fff" /></>}
        {/* power-off status */}
        <g transform="translate(240 560)"><circle r={70} fill="#fff" stroke={INK} strokeWidth={10} /><path d="M0,-34 L0,-6 M-26,-22 A36,36 0 1 0 26,-22" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" /></g>
        <g transform={`translate(540 1130) scale(${ok})`}><circle r={95} fill="#27c46b" stroke={INK} strokeWidth={10} /><path d="M-42,4 L-12,36 L46,-30" fill="none" stroke="#fff" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" /></g>
      </svg>
    </Scene>
  );
};

/* S3 langkah 2: buka penutup */
export const S3: React.FC = () => {
  const f = useCurrentFrame();
  const open = ip(f, [LV("s3", 13.4), LV("s3", 14.3)], [0, 1], eo);
  const bob = Math.sin(f / 4) * 14;
  return (
    <Scene k="s3" bg="#b8f2e6" dot="rgba(255,255,255,.5)">
      <Badge n={2} />
      <Machine><Purifier open={open} icon={ORANGE} filters={open > 0.4 ? OLD : []}>
        {open < 0.5 && <Arrow x={-10 + bob} y={470} s={1.4} />}
      </Purifier></Machine>
    </Scene>
  );
};

/* S4 langkah 3: pusing & tarik penapis lama */
const slide = (f: number, a: number, b: number) => ip(f, [a, b], [0, 1], eio);
export const S4: React.FC = () => {
  const f = useCurrentFrame(), k = "s4" as const;
  const spec = (kind: "pre" | "sp", tw: number, out: number): FilterSpec => {
    const o = slide(f, LV(k, out), LV(k, out + 0.9)), t = ip(f, [LV(k, tw), LV(k, tw + 0.6)], [0, 1]);
    return { kind, dirty: true, dy: o * 190, sc: 1 + o * 0.35, op: 1 - ip(f, [LV(k, out + 0.2), LV(k, out + 0.8)], [0, 1]), rot: Math.sin(t * Math.PI * 2) * 10 * (1 - o) };
  };
  const spin = (tw: number, cx: number) => {
    const t = ip(f, [LV(k, tw), LV(k, tw + 0.7)], [0, 1]);
    return t > 0 && t < 1 ? <g transform={`translate(${cx} 250) rotate(${t * 360})`}><path d="M-34,0 A34,34 0 1 1 0,34" fill="none" stroke="#ffe14d" strokeWidth={10} strokeLinecap="round" /><path d="M-52,6 L-34,-14 L-16,6Z" fill="#ffe14d" stroke={INK} strokeWidth={4} /></g> : null;
  };
  return (
    <Scene k="s4" bg="#ffcdb2" dot="rgba(255,255,255,.45)">
      <Badge n={3} />
      <Machine><Purifier open={1} icon={ORANGE} filters={[spec("pre", 16.4, 17.0), spec("sp", 17.3, 17.9)]}>{spin(16.4, 193)}{spin(17.3, 297)}</Purifier></Machine>
    </Scene>
  );
};

/* S5 langkah 4: pasang baharu, padan label PRE / SP */
export const S5: React.FC = () => {
  const f = useCurrentFrame(), k = "s5" as const;
  const inn = (kind: "pre" | "sp", a: number): FilterSpec => {
    const p = slide(f, LV(k, a), LV(k, a + 0.8));
    return { kind, dy: (1 - p) * 620, op: ip(f, [LV(k, a), LV(k, a + 0.25)], [0, 1]), sc: 1 + (1 - p) * 0.25 };
  };
  const hi = (a: number, b: number) => (f > LV(k, a) && f < LV(k, b) ? 0.5 + 0.5 * Math.sin(f / 2.5) : 0);
  const ck = (a: number) => ip(f, [LV(k, a), LV(k, a + 0.3)], [0, 1], back);
  return (
    <Scene k="s5" bg="#bde0fe" dot="rgba(255,255,255,.55)">
      <Badge n={4} />
      <Machine><Purifier open={1} icon={ORANGE} filters={[inn("pre", 20.9), inn("sp", 21.6)]} chipHi={{ pre: hi(23.5, 24.8), sp: hi(24.9, 25.7) }}>
        <Check x={223} y={232} s={ck(24.5)} /><Check x={327} y={232} s={ck(25.7)} />
      </Purifier></Machine>
    </Scene>
  );
};

/* S6 langkah 5: tutup penutup */
export const S6: React.FC = () => {
  const f = useCurrentFrame(), k = "s6" as const;
  const open = 1 - ip(f, [LV(k, 28.7), LV(k, 29.6)], [0, 1], eo);
  const sp = ip(f, [LV(k, 29.5), LV(k, 29.8)], [0, 1], back);
  return (
    <Scene k="s6" bg="#e0c3fc" dot="rgba(255,255,255,.5)">
      <Badge n={5} />
      <Machine><Purifier open={open} icon={ORANGE} filters={[{ kind: "pre" }, { kind: "sp" }]}>
        <Sparkle x={380} y={300} s={1.4 * sp} c="#ffe14d" /><Sparkle x={130} y={640} s={1 * sp} c="#fff" />
      </Purifier></Machine>
    </Scene>
  );
};

/* S7 langkah akhir: pasang plag + reset */
export const S7: React.FC = () => {
  const f = useCurrentFrame(), k = "s7" as const;
  const plug = ip(f, [LV(k, 31.6), LV(k, 32.4)], [0, 1], eio);
  const fy = ip(f, [LV(k, 33.0), LV(k, 33.7)], [160, 0], eo) + (f > LV(k, 33.8) && f < LV(k, 33.95) ? 10 : 0);
  const prog = ip(f, [LV(k, 33.8), LV(k, 35.0)], [0, 1], (t) => t);
  const white = ip(f, [LV(k, 34.9), LV(k, 35.3)], [0, 1]);
  const C = 2 * Math.PI * 62;
  return (
    <Scene k="s7" bg="#fff3b0" dot="rgba(255,255,255,.6)">
      <Badge n={6} label="LANGKAH AKHIR" />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect x={800} y={340} width={190} height={190} rx={36} fill="#fff" stroke={INK} strokeWidth={9} />
        <rect x={850} y={392} width={18} height={50} rx={6} fill={INK} /><rect x={918} y={392} width={18} height={50} rx={6} fill={INK} />
        <g transform={`translate(${-(1 - plug) * 150} 0)`}>
          <path d="M640,420 C520,420 560,560 330,530" fill="none" stroke={INK} strokeWidth={24} strokeLinecap="round" />
          <rect x={650} y={386} width={84} height={68} rx={18} fill="#3b3f4a" stroke={INK} strokeWidth={8} />
          <rect x={734} y={398} width={36} height={14} rx={5} fill="#c9ced6" stroke={INK} strokeWidth={5} /><rect x={734} y={428} width={36} height={14} rx={5} fill="#c9ced6" stroke={INK} strokeWidth={5} />
        </g>
      </svg>
      <Machine top={450} s={1.12}>
        <Purifier icon={mix(white)}>
          <circle cx={475} cy={258} r={62} fill="none" stroke="#27c46b" strokeWidth={9} strokeLinecap="round" strokeDasharray={`${C * prog} ${C}`} transform="rotate(-90 475 258)" />
          {f > LV(k, 33.0) && <Finger x={475} y={300 + fy} />}
          {white > 0.7 && <><Sparkle x={560} y={200} s={1.2} c="#fff" /><Sparkle x={400} y={190} s={0.9} c="#ffe14d" /></>}
        </Purifier>
      </Machine>
    </Scene>
  );
};

/* S8 siap: ikon putih, air bersih */
export const S8: React.FC = () => {
  const f = useCurrentFrame(), k = "s8" as const;
  const pour = ip(f, [LV(k, 37.0), LV(k, 37.4)], [0, 1]), lvl = ip(f, [LV(k, 37.2), LV(k, 39.6)], [0, 1], (t) => t);
  const ok = ip(f, [LV(k, 35.5), LV(k, 35.9)], [0, 1], back);
  const tw = Math.sin(f / 5);
  return (
    <Scene k="s8" bg="#a50034" dot="rgba(255,255,255,.18)">
      <Chip text="LG WD518AN · WD516AN" bg="#fff" color={INK} />
      <Machine>
        <Purifier icon="#fff">
          <rect x={471} y={424} width={8} height={pour * (690 - 424 - lvl * 40)} rx={4} fill="#7fd6ff" />
          <path d="M425,640 L525,640 L512,745 L438,745Z" fill="rgba(255,255,255,.35)" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d={`M${439 + 3},${745 - lvl * 80} L${511 - 3},${745 - lvl * 80} L${512 - 1},743 L${439 + 1},743Z`} fill="#7fd6ff" />
          <Check x={475} y={160} s={ok * 1.6} />
          <Sparkle x={560 + tw * 6} y={220} s={0.9} c="#fff" /><Sparkle x={380} y={300 - tw * 6} s={0.7} c="#ffe14d" />
        </Purifier>
      </Machine>
    </Scene>
  );
};
