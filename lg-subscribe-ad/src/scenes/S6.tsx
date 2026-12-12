import React from "react";
import { AbsoluteFill, Easing, Img, random, staticFile, useCurrentFrame } from "remotion";
import { Finish, StepTitle } from "../ui";
import { FONT, eio, eo, ev, ip, L } from "../lib";

/* ---------------- motion model ---------------- */
const TRUCK_FINAL = 2500, TRUCK_START = -950, STOP = 172;
const q = Easing.out(Easing.quad);
const truckX = (f: number) => TRUCK_START + (TRUCK_FINAL - TRUCK_START) * q(Math.min(1, Math.max(0, f / STOP)));
const speedAt = (f: number) => Math.abs(truckX(f) - truckX(f - 1));
type Key = { f: number; cx?: number; follow?: number; cy: number; z: number; rot?: number };
const KEYS: Key[] = [
  { f: 0, cx: 700, cy: 1180, z: 0.62 }, { f: 45, cx: 1150, cy: 1200, z: 0.62 },
  { f: 78, follow: 200, cy: 1330, z: 0.95 }, { f: 100, follow: 230, cy: 1380, z: 1.15 }, { f: 125, follow: 150, cy: 1400, z: 1.15 },
  { f: 150, follow: 60, cy: 1470, z: 1.05, rot: -2.5 }, { f: 178, follow: 0, cy: 1500, z: 1.0, rot: -2 },
  { f: 200, cx: 2760, cy: 1380, z: 2.2, rot: 0 }, { f: 250, cx: 2760, cy: 1370, z: 2.45, rot: 0 },
  { f: 292, cx: 2480, cy: 1340, z: 1.15, rot: 0 }, { f: 396, cx: 2300, cy: 1230, z: 0.86, rot: 0 },
];
const kv = (k: Key, ch: "cx" | "cy" | "z" | "rot", f: number) => (ch === "cx" ? (k.follow !== undefined ? truckX(f) + 370 + k.follow : k.cx!) : ch === "rot" ? k.rot ?? 0 : k[ch]);
const cr = (p0: number, p1: number, p2: number, p3: number, t: number) => 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
const cam = (f: number) => {
  let i = KEYS.findIndex((k, j) => f < KEYS[j + 1]?.f);
  if (i < 0) i = KEYS.length - 2;
  const a = KEYS[i], b = KEYS[i + 1], t = (f - a.f) / (b.f - a.f), p = KEYS[Math.max(0, i - 1)], n = KEYS[Math.min(KEYS.length - 1, i + 2)];
  const g = (ch: "cx" | "cy" | "z" | "rot") => cr(kv(p, ch, f), kv(a, ch, f), kv(b, ch, f), kv(n, ch, f), t);
  return { cx: g("cx"), cy: g("cy"), z: g("z"), rot: g("rot") };
};

/* ---------------- drawing helpers ---------------- */
const X0 = 1500; // house left
const WORLD_W = 4600, WORLD_H = 3000;
const LayerSvg: React.FC<{ k: number; c: ReturnType<typeof cam>; children: React.ReactNode; blur?: number; id?: string }> = ({ k, c, children, blur = 0 }) => (
  <svg width={WORLD_W} height={WORLD_H} viewBox={`0 0 ${WORLD_W} ${WORLD_H}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", transformOrigin: "0 0", transform: `translate(${540 - c.cx * c.z * k}px,${960 - c.cy * c.z}px) scale(${c.z})`, filter: blur ? `blur(${blur}px)` : undefined }}>{children}</svg>
);

const Person: React.FC<{ x: number; y: number; s?: number; t?: number; dir?: 1 | -1; shirt?: string; pants?: string; hijab?: string; cap?: boolean; pose: "walk" | "carry" | "wave" | "stand" }> = ({ x, y, s = 1, t = 0, dir = 1, shirt = "#d6001c", pants = "#2b2f3a", hijab, cap, pose }) => {
  const sw = pose === "walk" || pose === "carry" ? Math.sin(t) * 26 : 0, bob = pose === "walk" || pose === "carry" ? Math.abs(Math.sin(t)) * -5 : 0;
  const arm = (a: number, c: string) => <g transform={`translate(0,-205) rotate(${a})`}><rect x={-10} y={0} width={20} height={92} rx={10} fill={c} /><circle cx={0} cy={96} r={11} fill="#c68a5e" /></g>;
  return (
    <g transform={`translate(${x},${y}) scale(${s * dir},${s})`}>
      <ellipse cx={0} cy={2} rx={46} ry={9} fill="rgba(0,0,0,.35)" />
      <g transform={`translate(0,${bob})`}>
        <g transform={`translate(0,-118) rotate(${-sw})`}><rect x={-13} y={0} width={26} height={116} rx={10} fill={pants} opacity={0.8} /><rect x={-13} y={104} width={40} height={14} rx={7} fill="#1a1a1a" /></g>
        <g transform={`translate(0,-118) rotate(${sw})`}><rect x={-13} y={0} width={26} height={116} rx={10} fill={pants} /><rect x={-13} y={104} width={40} height={14} rx={7} fill="#111" /></g>
        {pose === "wave" && <g>{arm(-4, shirt)}</g>}
        <rect x={-32} y={-224} width={64} height={110} rx={24} fill={shirt} />
        <rect x={-14} y={-226} width={28} height={12} rx={6} fill="#fff" opacity={0.9} />
        {pose === "carry" ? arm(-82, shirt) : pose === "wave" ? arm(172 + Math.sin(t * 2) * 18, shirt) : pose === "stand" ? arm(0, shirt) : arm(sw * 1.1, shirt)}
        {hijab ? (
          <g>
            <path d="M-34,-232 Q4,-300 42,-232 L50,-190 Q4,-170 -40,-190 Z" fill={hijab} />
            <circle cx={6} cy={-244} r={22} fill="#d9a077" />
            <circle cx={14} cy={-248} r={2.8} fill="#222" /><path d="M6,-236 Q13,-229 20,-236" stroke="#7a2b2b" strokeWidth={3} fill="none" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <circle cx={4} cy={-248} r={27} fill="#c68a5e" />
            {cap ? <path d="M-24,-258 Q4,-292 32,-258 L52,-256 L52,-248 L-24,-248 Z" fill="#d6001c" /> : <path d="M-24,-258 Q4,-290 30,-258 L30,-266 Q4,-286 -24,-266 Z" fill="#1c1c22" />}
            <circle cx={16} cy={-248} r={3} fill="#222" />
          </g>
        )}
      </g>
    </g>
  );
};

const Box: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-62} y={-52} width={124} height={104} rx={4} fill="#c8975a" /><rect x={-62} y={-52} width={124} height={22} fill="#d9ad72" />
    <rect x={-10} y={-52} width={20} height={104} fill="#e8d3a8" opacity={0.9} />
    <rect x={-52} y={-8} width={104} height={34} fill="#000" /><image href={staticFile("img/logo.jpg")} x={-52} y={-8} width={104} height={34} preserveAspectRatio="xMidYMid slice" />
  </g>
);

const Wheel: React.FC<{ cx: number; cy: number; rot: number }> = ({ cx, cy, rot }) => (
  <g transform={`translate(${cx},${cy})`}>
    <circle r={62} fill="#101114" /><circle r={36} fill="#c5c8ce" />
    <g transform={`rotate(${rot})`}>{[0, 72, 144, 216, 288].map((a) => <rect key={a} x={-4} y={-34} width={8} height={26} rx={3} fill="#6d717a" transform={`rotate(${a})`} />)}<circle r={9} fill="#454851" /></g>
  </g>
);

const Truck: React.FC<{ x: number; f: number; doorOpen: number }> = ({ x, f, doorOpen }) => {
  const spd = speedAt(f), brake = ip(f, [140, 172], [0, 1]) * (1 - ip(f, [172, 200], [0, 1]));
  const rot = (x / 62) * 57.3, bounce = Math.sin(f * 1.7) * Math.min(2.2, spd * 0.07) - brake * 2, pitch = brake * 1.1;
  return (
    <g transform={`translate(${x},${1640 + bounce}) rotate(${pitch} 700 0)`}>
      <ellipse cx={380} cy={6} rx={430} ry={22} fill="rgba(0,0,0,.45)" />
      <defs>
        <linearGradient id="boxg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#d9dde6" /></linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8db0d6" /><stop offset="1" stopColor="#25344c" /></linearGradient>
      </defs>
      <rect x={0} y={-104} width={745} height={30} fill="#1d1e24" />
      {/* cargo box */}
      <rect x={0} y={-450} width={532} height={350} rx={10} fill="url(#boxg)" stroke="#c3c8d2" strokeWidth={3} />
      {[90, 180, 270, 360, 450].map((r) => <line key={r} x1={r} y1={-446} x2={r} y2={-104} stroke="#d4d8e0" strokeWidth={2} />)}
      <rect x={0} y={-160} width={532} height={34} fill="#d6001c" />
      <rect x={44} y={-398} width={444} height={150} rx={22} fill="#000" />
      <image href={staticFile("img/logo.jpg")} x={46} y={-396} width={440} height={147} preserveAspectRatio="xMidYMid slice" />
      <text x={266} y={-135} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill="#fff" letterSpacing={3}>LGSUBSCRIBE4U.MY</text>
      <rect x={0} y={-450} width={532} height={14} rx={6} fill="#fff" opacity={0.8} />
      {/* rear opening + ramp */}
      <rect x={-8} y={-446} width={14} height={342} fill="#15161b" opacity={doorOpen} />
      <polygon points={`0,-104 -270,0 -270,-14 -4,-118`} fill="#8b8f99" opacity={doorOpen} transform={`translate(0,0)`} />
      <rect x={-8} y={-452} width={12} height={348} fill="#fff" stroke="#c3c8d2" opacity={1 - doorOpen * 0.0} />
      {/* cab */}
      <path d="M532,-100 L532,-392 Q532,-408 548,-408 L660,-408 Q690,-408 704,-380 L744,-262 L748,-104 Z" fill="url(#boxg)" stroke="#c3c8d2" strokeWidth={3} />
      <polygon points="556,-384 668,-384 716,-262 556,-262" fill="url(#glass)" />
      <polygon points="566,-380 610,-380 580,-266 566,-266" fill="#fff" opacity={0.18} />
      <rect x={580} y={-240} width={110} height={8} rx={4} fill="#c3c8d2" /><rect x={560} y={-196} width={14} height={36} rx={5} fill="#aab0bc" />
      <rect x={716} y={-300} width={14} height={60} rx={5} fill="#15161b" />
      <rect x={738} y={-136} width={14} height={40} rx={6} fill="#15161b" /><ellipse cx={742} cy={-182} rx={12} ry={22} fill="#fff6c9" />
      {spd > 4 && <polygon points="752,-196 1100,-262 1100,-100 752,-168" fill="url(#beam)" opacity={0.5} />}
      <rect x={-4} y={-224} width={10} height={36} rx={4} fill={`rgb(${150 + brake * 105},10,20)`} />
      {brake > 0.05 && <ellipse cx={-4} cy={-206} rx={70 * brake} ry={50 * brake} fill="#ff1030" opacity={0.35 * brake} />}
      <rect x={730} y={-112} width={30} height={26} rx={8} fill="#2a2c33" />
      {/* arches + wheels */}
      {[115, 205, 640].map((c) => <path key={c} d={`M${c - 76},-62 A76,76 0 0 1 ${c + 76},-62 Z`} fill="#0b0b0e" />)}
      {[115, 205, 640].map((c) => <Wheel key={c} cx={c} cy={-62} rot={rot} />)}
    </g>
  );
};

const House: React.FC<{ door: number }> = ({ door }) => {
  const x = X0;
  const win = (wx: number, wy: number, w: number, h: number) => (
    <g><rect x={wx - 8} y={wy - 8} width={w + 16} height={h + 16} rx={6} fill="#2d2f38" /><rect x={wx} y={wy} width={w} height={h} fill="url(#warm)" /><line x1={wx + w / 2} y1={wy} x2={wx + w / 2} y2={wy + h} stroke="#2d2f38" strokeWidth={6} /><rect x={wx + 10} y={wy + 8} width={w * 0.18} height={h - 16} fill="#fff" opacity={0.18} /></g>
  );
  return (
    <g>
      <defs><linearGradient id="warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe3a6" /><stop offset="1" stopColor="#ffb55c" /></linearGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff6c9" stopOpacity={0.8} /><stop offset="1" stopColor="#fff6c9" stopOpacity={0} /></linearGradient>
        <linearGradient id="wallg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#f3ecdf" /><stop offset="1" stopColor="#d8cfbf" /></linearGradient></defs>
      <rect x={x} y={790} width={1100} height={450} fill="url(#wallg)" />
      <rect x={x + 40} y={520} width={1020} height={270} fill="#f7f2e8" />
      <rect x={x + 40} y={776} width={1020} height={26} fill="#3b3d46" />
      <polygon points={`${x - 40},520 ${x + 260},360 ${x + 840},360 ${x + 1140},520`} fill="#8e4b3b" />
      {Array.from({ length: 6 }).map((_, i) => <line key={i} x1={x - 40 + i * 12 + 6} y1={520 - i * 27} x2={x + 1140 - i * 12 - 6} y2={520 - i * 27} stroke="#6d372b" strokeWidth={3} />)}
      <rect x={x - 40} y={518} width={1180} height={16} fill="#3b2a26" />
      {win(x + 110, 590, 220, 150)}{win(x + 770, 590, 220, 150)}
      <rect x={x + 410} y={570} width={280} height={206} fill="#2d2f38" /><rect x={x + 420} y={580} width={260} height={186} fill="url(#warm)" opacity={0.85} />
      {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={x + 414 + i * 20} y={700} width={4} height={76} fill="#1d1e24" />)}
      {win(x + 60, 870, 330, 250)}{win(x + 720, 870, 330, 250)}
      {/* porch */}
      <rect x={x + 440} y={900} width={250} height={26} fill="#2b2d35" /><rect x={x + 456} y={926} width={24} height={314} fill="#e9e1d2" /><rect x={x + 650} y={926} width={24} height={314} fill="#e9e1d2" />
      <circle cx={x + 560} cy={960} r={60} fill="#ffd28a" opacity={0.18} /><rect x={x + 548} y={928} width={24} height={14} rx={6} fill="#fff1c9" />
      {/* door + interior */}
      <rect x={x + 520} y={940} width={100} height={300} fill="#ffcf8a" /><rect x={x + 520} y={940} width={100} height={300} fill="url(#warm)" opacity={0.8} />
      <rect x={x + 508} y={928} width={124} height={312} fill="none" stroke="#2d2f38" strokeWidth={14} />
      <g style={{ transformOrigin: `${x + 520}px 0px`, transform: `scaleX(${1 - door * 0.82})` }}><rect x={x + 520} y={940} width={100} height={300} fill="#5b3a29" /><rect x={x + 534} y={962} width={72} height={110} fill="#6e4733" /><circle cx={x + 600} cy={1100} r={6} fill="#d8b06b" /></g>
      {[0, 1, 2].map((i) => <rect key={i} x={x + 490 - i * 8} y={1240 + i * 0} width={180 + i * 16} height={0} fill="#aaa" />)}
      <rect x={x + 470} y={1228} width={190} height={14} fill="#bdb6a8" />
      {/* garden + fence */}
      <rect x={x - 300} y={1240} width={1700} height={70} fill="#4a7c3a" />
      <rect x={x - 300} y={1300} width={1700} height={90} fill="#b9b3a8" /><rect x={x - 300} y={1384} width={1700} height={10} fill="#8f8a80" />
      {[...Array(36)].map((_, i) => { const fx = x - 280 + i * 46; if (fx > x + 470 && fx < x + 660) return null; return <rect key={i} x={fx} y={1226} width={8} height={78} fill="#1d1e24" />; })}
      <rect x={x - 300} y={1250} width={1700} height={8} fill="#1d1e24" />
      {[[x + 30, 1200, 70], [x + 90, 1220, 58], [x + 880, 1205, 66], [x + 960, 1225, 54], [x + 1010, 1190, 62]].map(([bx, by, r], i) => <circle key={i} cx={bx} cy={by} r={r} fill={i % 2 ? "#e0457b" : "#c92e6a"} />)}
      {[[x + 330, 1210], [x + 790, 1210]].map(([px, py], i) => <g key={i}><rect x={px - 22} y={py + 6} width={44} height={36} fill="#6b4a3a" /><path d={`M${px},${py} Q${px - 50},${py - 90} ${px - 70},${py - 40} M${px},${py} Q${px + 10},${py - 110} ${px + 8},${py - 120} M${px},${py} Q${px + 60},${py - 80} ${px + 78},${py - 30}`} stroke="#2f7d3a" strokeWidth={14} fill="none" strokeLinecap="round" /></g>)}
    </g>
  );
};

const LampPost: React.FC<{ x: number }> = ({ x }) => (<g><rect x={x - 7} y={760} width={14} height={640} fill="#2a2c33" /><path d={`M${x},770 Q${x + 90},740 ${x + 140},790`} stroke="#2a2c33" strokeWidth={12} fill="none" /><ellipse cx={x + 140} cy={800} rx={34} ry={12} fill="#fff1c9" /><ellipse cx={x + 140} cy={830} rx={110} ry={46} fill="#ffd28a" opacity={0.12} /></g>);
const Palm: React.FC<{ x: number; h: number; c: string }> = ({ x, h, c }) => (<g><path d={`M${x},1250 Q${x + 18},${1250 - h / 2} ${x + 6},${1250 - h}`} stroke="#3b2c28" strokeWidth={16} fill="none" />{[-70, -35, 0, 35, 70].map((a) => <path key={a} d={`M${x + 6},${1250 - h} q${a * 1.6},-70 ${a * 2.4},${40 + Math.abs(a) * 0.3}`} stroke={c} strokeWidth={14} fill="none" strokeLinecap="round" />)}</g>);

export const S6: React.FC = () => {
  const f = useCurrentFrame();
  const c = cam(f), tx = truckX(f), spd = speedAt(f);
  const closeUp = ip(f, [190, 202], [0, 1]) * (1 - ip(f, [250, 280], [0, 1]));
  const doorOpen = ip(f, [L("s6", ev.door), L("s6", ev.door) + 24], [0, 1], eo);
  const houseDoor = ip(f, [316, 342], [0, 1], eo);
  const farBlur = Math.min(7, spd * 0.12) + closeUp * 9;
  // crew choreography
  const A = { x: 0, y: 0, s: 1, on: f >= 232, t: 0, pose: "carry" as "carry" | "stand" };
  if (f >= 232) {
    const p1 = ip(f, [232, 262], [0, 1], Easing.linear), p2 = ip(f, [262, 335], [0, 1], eio);
    A.x = f < 262 ? 2490 - 250 * p1 : 2240 - 155 * p2; A.y = f < 262 ? 1540 + 100 * p1 : 1640 - 305 * p2;
    A.s = ip(A.y, [1330, 1640], [0.8, 1], Easing.linear) * 1.0; A.t = f < 335 ? f * 0.5 : 0; A.pose = f < 345 ? "carry" : "stand";
  }
  const put = ip(f, [335, 352], [0, 1], eio);
  const sunX = 760, flare = 0.5 + 0.5 * Math.sin(f / 40);
  return (
    <AbsoluteFill style={{ background: "#2a1c3a", overflow: "hidden" }}>
      {/* sky (screen space) */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg,#2f4a8f 0%,#6f78b6 28%,#f0a276 56%,#ffd9a8 72%,#ffe9c4 100%)" }} />
      <div style={{ position: "absolute", left: sunX - 420, top: 640 - 420 - c.cy * 0.02, width: 840, height: 840, borderRadius: "50%", background: "radial-gradient(circle,rgba(255,240,200,.95) 0%,rgba(255,190,110,.55) 28%,transparent 66%)" }} />
      {[0, 1, 2, 3].map((i) => <div key={i} style={{ position: "absolute", left: ((i * 520 + f * (0.25 + i * 0.1)) % 1500) - 300, top: 330 + i * 120, width: 360 + i * 60, height: 70, borderRadius: 40, background: "rgba(255,225,200,.35)", filter: "blur(14px)" }} />)}
      {/* far skyline */}
      <LayerSvg k={0.22} c={c} blur={farBlur * 0.6}>
        <rect x={-800} y={1240} width={6400} height={1800} fill="#5a4560" />
        {Array.from({ length: 34 }).map((_, i) => { const h = 260 + random(`b${i}`) * 520, w = 120 + random(`bw${i}`) * 120; return <rect key={i} x={-500 + i * 190} y={1240 - h} width={w} height={h} fill={i % 3 ? "#6a5170" : "#7a5c7c"} />; })}
      </LayerSvg>
      <LayerSvg k={0.55} c={c} blur={farBlur}>
        <rect x={-800} y={1250} width={6400} height={1800} fill="#46603f" opacity={0} />
        {Array.from({ length: 22 }).map((_, i) => <Palm key={i} x={-300 + i * 260 + random(`pp${i}`) * 90} h={300 + random(`ph${i}`) * 220} c={i % 2 ? "#2c6a3a" : "#3a7d45"} />)}
      </LayerSvg>
      {/* main street layer */}
      <LayerSvg k={1} c={c} blur={closeUp * 7}>
        <rect x={-800} y={1240} width={6400} height={80} fill="#4a7c3a" />
        <House door={houseDoor} />
        <LampPost x={1250} /><LampPost x={3350} />
        <rect x={-800} y={1394} width={6400} height={1700} fill="#2c2e36" />
        <rect x={-800} y={1394} width={6400} height={30} fill="#3a3c45" />
        {Array.from({ length: 24 }).map((_, i) => <rect key={i} x={-700 + i * 260} y={1840} width={150} height={12} fill="#e8e8e8" opacity={0.7} />)}
      </LayerSvg>
      <LayerSvg k={1} c={c}>
        {/* crew + box (behind truck on the ramp until they step down) */}
        <Truck x={tx} f={f} doorOpen={doorOpen} />
        {A.on && (
          <g>
            <Person x={A.x} y={A.y} s={A.s} t={A.t} dir={-1} pose={A.pose} cap />
            <Person x={A.x + 150 * A.s} y={A.y + 4} s={A.s} t={A.t + 1.4} dir={-1} pose={A.pose} cap shirt="#c20019" />
            <Box x={A.x + 75 * A.s} y={A.y - (150 * (1 - put) + 52 * put) * A.s} s={A.s} />
          </g>
        )}
        {houseDoor > 0.5 && <Person x={X0 + 570} y={1238} s={1} t={f * 0.18} pose="wave" hijab="#f1b8cf" shirt="#fff3f8" pants="#6b5a8a" />}
      </LayerSvg>
      {/* foreground: blurred lamp + plants, parallax 1.35 */}
      <LayerSvg k={1.35} c={c} blur={7}>
        <rect x={900} y={300} width={60} height={2400} fill="#15161b" />
        <rect x={3900} y={500} width={60} height={2400} fill="#15161b" />
        {Array.from({ length: 8 }).map((_, i) => <ellipse key={i} cx={500 + i * 650} cy={2040} rx={160} ry={110} fill="#10200f" />)}
      </LayerSvg>
      {/* speed streaks */}
      {Array.from({ length: 16 }).map((_, i) => {
        const w = 220 + random(`sw${i}`) * 520, y = 760 + random(`sy${i}`) * 1000, x = ((random(`sx${i}`) * 2400 - f * (24 + random(`sv${i}`) * 26)) % 2400 + 2400) % 2400 - 400;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: 3, borderRadius: 3, background: "#fff", opacity: Math.min(0.32, spd / 90) * ip(f, [60, 80], [0, 1]) * (1 - ip(f, [150, 176], [0, 1])) }} />;
      })}
      {/* dust at stop (slow-mo) */}
      {f > 160 && f < 240 && Array.from({ length: 7 }).map((_, i) => {
        const p = ip(f, [164 + i * 3, 232], [0, 1], eo);
        return <div key={i} style={{ position: "absolute", left: 540 + (tx - c.cx) * c.z + 60 + i * 28 * c.z, top: 960 + (1630 - c.cy) * c.z - p * 80 * c.z, width: (60 + p * 160) * c.z, height: (40 + p * 100) * c.z, borderRadius: "50%", background: "rgba(214,190,160,.55)", opacity: (1 - p) * 0.6, filter: "blur(10px)" }} />;
      })}
      {/* grade + title legibility */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(10,10,30,.55),transparent 28%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(255,140,60,.14),rgba(30,0,60,.22))", mixBlendMode: "soft-light" }} />
      <div style={{ position: "absolute", left: 640 + Math.sin(f / 30) * 20, top: 540, width: 900, height: 5, background: "linear-gradient(90deg,transparent,rgba(255,235,190,.7),transparent)", opacity: 0.35 * flare, filter: "blur(2px)" }} />
      <StepTitle step="STEP 04" title="LG SAMPAI DEPAN RUMAH ANDA!" at={18} out={205} size={76} />
      <AbsoluteFill style={{ background: "#fff", opacity: ip(f, [0, 12], [1, 0]) }} />
      <Finish vignette={0.6} />
    </AbsoluteFill>
  );
};
