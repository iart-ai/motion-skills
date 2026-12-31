import React from "react";
import { AbsoluteFill, Img, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { At, Burst, C, Clip, FONT, FPS, ip, Paper, Pop, Presenter, Row, Sticker } from "./ui";

const GREEN = "#0f7a4b", BLUE = "#1f6feb", PURPLE = "#6a3fc4";

/** Digits roll up into place and stop on the exact number. */
const Roll: React.FC<{ value: string; size: number }> = ({ value, size }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ display: "inline-flex", overflow: "hidden", height: size, lineHeight: `${size}px`, verticalAlign: "bottom" }}>
      {value.split("").map((d, i) => <span key={i} style={{ display: "block", translate: `0 ${ip(f, [2 + i * 3, 12 + i * 3], [size, 0])}px` }}>{d}</span>)}
    </span>
  );
};

/** Headline: one big paper line, optional smaller paper line under it. */
const Head: React.FC<{ at: number; to: number; seed: string; big: string; size?: number; sub?: string; bg?: string; color?: string; y?: number; still?: boolean }> = ({ at, to, seed, big, size = 92, sub, bg = C.red, color = "#fff", y = 195, still }) => {
  const W = still ? React.Fragment : Pop;
  // longest line stays inside the 60 px side margins (Montserrat 900 caps are about 0.69 em wide)
  const fit = Math.min(size, 840 / (big.length * 0.69));
  return (
    <At at={at} to={to}>
      <Row y={y}>
        <W><Paper seed={seed} bg={bg} color={color} pad="26px 38px"><div style={{ fontSize: fit }}>{big}</div></Paper></W>
        {sub ? <Pop delay={6} rot={1}><Paper seed={seed + "s"} pad="16px 36px"><div style={{ fontSize: 46, fontWeight: 800 }}>{sub}</div></Paper></Pop> : null}
      </Row>
    </At>
  );
};

/** Capacity plate with the number rolling in. */
const Kg: React.FC<{ at: number; to: number; seed: string; label: string; kg: string; bg: string }> = ({ at, to, seed, label, kg, bg }) => (
  <At at={at} to={to}>
    <Row y={185}><Pop rot={-2}><Paper seed={seed} bg={bg} color="#fff" pad="40px 60px 34px">
      <div style={{ fontSize: 58 }}>{label}</div>
      <div style={{ fontSize: 190, letterSpacing: -6 }}><Roll value={kg} size={200} /><span style={{ fontSize: 110, letterSpacing: 0 }}>KG</span></div>
    </Paper></Pop></Row>
  </At>
);

const Dots: React.FC<{ tint?: string }> = ({ tint = "#fbf7ee, #dcd3c1" }) => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${tint})` }}>
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(0,0,0,.09) 22%, transparent 24%)", backgroundSize: "26px 26px" }} />
  </AbsoluteFill>
);

/** Product sticker placed by its real edges (the PNG has a 10 px border around them). */
const PX = { big: [453, 1231], small: [427, 1156], "small-open": [640, 1156] } as const;
const Still: typeof Pop = ({ children }) => <>{children}</>;
const Unit: React.FC<{ file: keyof typeof PX; x: number; bottom: number; h: number; delay?: number; still?: boolean }> = ({ file, x, bottom, h, delay = 0, still }) => {
  const k = h / PX[file][1], W = still ? Still : Pop;
  return (
    <div style={{ position: "absolute", left: x - 10 * k, top: bottom - h - 10 * k, filter: "drop-shadow(0 20px 24px rgba(0,0,0,.45))" }}>
      <W delay={delay}><Img src={staticFile(`img/${file}.png`)} style={{ display: "block", width: (PX[file][0] + 20) * k }} /></W>
    </div>
  );
};

/** Paper raindrops for "hujan pulak?". */
const Rain: React.FC = () => {
  const f = Math.floor(useCurrentFrame() / 2) * 2;
  return <>{Array.from({ length: 16 }, (_, i) => (
    <svg key={i} width={54} height={74} viewBox="0 0 54 74" style={{ position: "absolute", left: 40 + i * 63, top: ((random(`d${i}`) * 1300 + f * 34) % 1500) - 90, rotate: "8deg", filter: "drop-shadow(0 6px 6px rgba(0,0,0,.4))" }}>
      <path d="M27 4 C40 26 50 38 50 50 A23 21 0 0 1 4 50 C4 38 14 26 27 4Z" fill={i % 3 ? "#4da3ff" : BLUE} stroke="#fff" strokeWidth={5} />
    </svg>
  ))}</>;
};

/** Paper ketupat hanging from the top edge. */
const Ketupat: React.FC<{ x: number; drop: number; size?: number }> = ({ x, drop, size = 120 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x, top: 0, transformOrigin: "50% 0", rotate: `${Math.sin(f / 14 + x) * 3.5}deg`, filter: "drop-shadow(0 8px 8px rgba(0,0,0,.35))" }}>
      <svg width={size} height={drop + size * 1.5} viewBox={`0 0 ${size} ${drop + size * 1.5}`}>
        <line x1={size / 2} y1={0} x2={size / 2} y2={drop + 10} stroke="#d9a400" strokeWidth={5} />
        <g transform={`translate(${size / 2} ${drop + size / 2}) rotate(45)`}>
          <rect x={-size * 0.36} y={-size * 0.36} width={size * 0.72} height={size * 0.72} fill="#fff" />
          {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-size * 0.33 + (i % 4) * size * 0.165} y={-size * 0.33 + Math.floor(i / 4) * size * 0.165} width={size * 0.15} height={size * 0.15} fill={(i + Math.floor(i / 4)) % 2 ? "#8fd14f" : "#2f9e44"} />)}
        </g>
        {[-1, 1].map((s) => <path key={s} d={`M${size / 2} ${drop + size} q${s * 16} ${size * 0.2} ${s * 10} ${size * 0.45}`} stroke="#2f9e44" strokeWidth={8} fill="none" strokeLinecap="round" />)}
      </svg>
    </div>
  );
};

// ---------- 1. HOOK (IMG_2967, 2975, 2974, 2977) ----------
export const S1: React.FC = () => (
  <AbsoluteFill>
    <Clip n="2967" at={0} to={2.12} rate={1.2} dy={-150} zoom={[1, 1.08]} />
    <Clip n="2975" at={2.12} to={3.02} trim={1.4} dy={-330} zoom={[1.05, 1.15]} />
    <Clip n="2974" at={3.02} to={3.52} trim={2} dy={-120} zoom={[1.05, 1.12]} />
    <Clip n="2977" at={3.52} to={4.9} trim={2.2} dy={-60} zoom={[1, 1.06]} />
    <Head at={0} to={2.12} seed="a1" still big="BAJU BERTIMBUN?" size={96} bg={C.white} color={C.ink} />
    <At at={1.18} to={2.12}><Rain /></At>
    <Head at={1.18} to={2.12} seed="a2" big="HUJAN PULAK?" size={112} bg={BLUE} y={350} />
    <Head at={2.12} to={3.02} seed="a3" big="BASUH..." size={150} bg={BLUE} />
    <Head at={3.02} to={3.52} seed="a4" big="KERING!" size={160} bg={GREEN} />
    <Head at={3.52} to={4.9} seed="a5" big="DALAM 1 MENARA!" size={96} sub="Washer + dryer, satu unit" />
    <Presenter pose={4} at={0} to={2.12} still w={480} />
    <Presenter pose={3} at={2.12} to={3.52} w={390} />
    <Presenter pose={4} at={3.52} to={4.9} w={480} />
  </AbsoluteFill>
);

// ---------- 2. PROMO (IMG_2976, both units) ----------
export const S2: React.FC = () => (
  <AbsoluteFill>
    <Clip n="2976" at={0} to={2.25} rate={1.05} dy={-330} zoom={[1, 1.12]} />
    <At at={2.25} to={5.9}>
      <Dots tint="#fff6d6, #ffd75e" />
      <Unit file="big" x={466} bottom={1385} h={860} />
      <Unit file="small" x={782} bottom={1385} h={753} delay={4} />
    </At>
    <At at={0} to={5.9}><Ketupat x={36} drop={175} /><Ketupat x={930} drop={200} size={110} /></At>
    <At at={0} to={2.25}>
      <Row y={195} gap={0}>
        <Pop rot={-2}><Paper seed="b1" bg={GREEN} color="#fff" pad="20px 46px"><div style={{ fontSize: 78 }}>PROMO RAYA</div></Paper></Pop>
        <Pop delay={9} rot={1}><Paper seed="b2" pad="22px 40px"><div style={{ fontSize: 100, color: C.red }}>DOUBLE<br />OHSEM</div></Paper></Pop>
      </Row>
    </At>
    <At at={2.25} to={5.9}><Row y={190}><Pop rot={-1}><Paper seed="b3" pad="18px 44px"><div style={{ fontSize: 40, color: GREEN }}>PROMO RAYA DOUBLE OHSEM</div><div style={{ fontSize: 88, color: C.red }}>1 - 30 JAN 2027</div></Paper></Pop></Row></At>
    <At at={4.12} to={5.9}><Sticker x={446} y={1000} seed="b4" size={58} bg={C.red} color="#fff" rot={-3}>25/20KG</Sticker></At>
    <At at={4.4} to={5.9}><Sticker x={760} y={870} seed="b5" size={54} rot={3}>14/10KG</Sticker></At>
    <Presenter pose={4} at={0} to={2.25} w={460} />
    <Presenter pose={2} at={2.25} to={5.9} w={440} />
  </AbsoluteFill>
);

// ---------- 3. 25/20 KG (IMG_2977, 2975, 2974, 2969) ----------
export const S3: React.FC = () => (
  <AbsoluteFill>
    <Clip n="2977" at={0} to={1.18} trim={0.4} dy={-60} zoom={[1, 1.05]} />
    <Clip n="2975" at={1.18} to={2.72} trim={2.4} dy={-300} zoom={[1, 1.1]} />
    <Clip n="2974" at={2.72} to={4.05} trim={1.6} dy={-60} zoom={[1, 1.08]} />
    <Clip n="2969" at={4.05} to={6.15} trim={2.45} rate={0.55} dy={-330} zoom={[1.45, 1.7]} origin="52% 52%" />
    <Head at={0} to={1.18} seed="c1" big="YANG BESAR NI" size={100} bg={C.ink} />
    <Kg at={1.18} to={2.72} seed="c2" label="BASUH" kg="25" bg={BLUE} />
    <Kg at={2.72} to={4.05} seed="c3" label="KERING" kg="20" bg={GREEN} />
    <Head at={4.05} to={4.85} seed="c4" big="SELIMUT TEBAL?" size={96} bg={C.white} color={C.ink} />
    <Head at={4.85} to={6.15} seed="c5" big="ADA MOD DUVET!" size={96} bg={BLUE} />
    <Presenter pose={4} at={0} to={2.72} w={440} still />
    <Presenter pose={3} at={2.72} to={4.05} w={390} />
    <Presenter pose={2} at={4.05} to={6.15} w={400} />
  </AbsoluteFill>
);

// ---------- 4. CENTER CONTROL + AI WASH (IMG_2968, 2969) ----------
export const S4: React.FC = () => (
  <AbsoluteFill>
    <Clip n="2968" at={0} to={2.85} trim={3.0} dy={-400} zoom={[1.45, 1.65]} origin="0% 75%" />
    <Clip n="2969" at={2.85} to={4.18} trim={1.15} rate={0.4} dy={-330} zoom={[1.2, 1.3]} origin="52% 52%" />
    <Clip n="2969" at={4.18} to={6.2} trim={1.69} rate={0.4} dy={-330} zoom={[1.6, 1.8]} origin="52% 52%" />
    <Head at={0} to={2.85} seed="e1" big="PANEL KAT TENGAH" size={88} bg={PURPLE} />
    <At at={1.85} to={2.85}><Row y={335}><Pop rot={1}><Paper seed="e2" bg={C.yellow} pad="16px 36px"><div style={{ fontSize: 58 }}>SENANG CAPAI!</div></Paper></Pop></Row></At>
    <Head at={2.85} to={6.2} seed="e3" big="AI WASH" size={140} bg={C.ink} />
    <At at={4.18} to={6.2}><Row y={400}><Pop rot={1}><Paper seed="e4" pad="16px 36px"><div style={{ fontSize: 48 }}>Pilih cara basuh ikut jenis baju</div></Paper></Pop></Row></At>
    <Presenter pose={3} at={0} to={2.85} w={360} still />
    <Presenter pose={2} at={2.85} to={6.2} w={400} />
  </AbsoluteFill>
);

// ---------- 5. DRAWER + WARRANTY (IMG_2971, 2973, 2970) ----------
export const S5: React.FC = () => (
  <AbsoluteFill>
    <Clip n="2971" at={0} to={1.45} trim={0.6} rate={1.2} dy={-400} zoom={[1, 1.05]} />
    <Clip n="2971" at={1.45} to={2.2} trim={4.6} rate={1.6} dy={-440} zoom={[1.05, 1.1]} />
    <Clip n="2973" at={2.2} to={2.92} trim={0.6} rate={1.3} dy={-200} zoom={[1.1, 1.16]} />
    <Clip n="2970" at={2.92} to={5.8} rate={0.95} dy={-130} zoom={[1.15, 1.4]} origin="60% 46%" />
    <Head at={0} to={2.92} seed="g1" big="SABUN + SOFTENER" size={88} bg={BLUE} sub="Isi je dalam laci" />
    <Head at={2.92} to={4.25} seed="g2" big="MOTOR + HEAT PUMP" size={84} bg={C.ink} />
    <At at={4.25} to={5.8}>
      <Row y={185}><Pop rot={-2}><Paper seed="g3" bg={C.red} color="#fff" pad="42px 56px 38px">
        <div style={{ fontSize: 60 }}>WARANTI</div>
        <div style={{ fontSize: 150 }}><Roll value="10" size={160} /> TAHUN</div>
        <div style={{ fontSize: 36, fontWeight: 800 }}>Motor Inverter DD & Heat Pump</div>
      </Paper></Pop></Row>
    </At>
    <Presenter pose={3} at={0} to={2.92} w={380} still />
    <Presenter pose={4} at={2.92} to={5.8} w={450} />
  </AbsoluteFill>
);

// ---------- 6 + 7. PRICES (promo flyer, 1 - 30 Jan 2027) ----------
/** One plan: plate shows when the plan is named, the number when the price is spoken. */
const Plan: React.FC<{ y: number; at: number; price: number; to: number; seed: string; years: number; rm: string; months: string; was: number; rot: number }> = ({ y, at, price, to, seed, years, rm, months, was, rot }) => (
  <At at={at} to={to}>
    <div style={{ position: "absolute", left: 40, top: y, width: 640 }}><Pop rot={rot}>
      <Paper seed={seed} bg={C.red} color="#fff" pad="30px 10px 26px">
        <div style={{ display: "inline-block", background: C.ink, borderRadius: 12, padding: "6px 24px", fontSize: 38 }}>PELAN {years} TAHUN</div>
        <div style={{ height: 118, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 10, marginTop: 2 }}>
          <span style={{ fontSize: 62 }}>RM</span>
          <span style={{ fontSize: 120, lineHeight: "118px", color: C.yellow, minWidth: 180 }}><At2 at={price - at}><Roll value={rm} size={118} /></At2></span>
          <span style={{ fontSize: 44 }}>/sebulan</span>
        </div>
        <div style={{ fontSize: 36 }}>Bulan {months} sahaja</div>
        <div style={{ display: "inline-block", background: "#fff6d6", color: C.ink, borderRadius: 10, padding: "6px 20px", fontSize: 32, fontWeight: 800, marginTop: 5 }}>Harga asal RM{was} sebulan</div>
      </Paper>
    </Pop></div>
  </At>
);
/** Inline "show from" that keeps the parent's layout. */
const At2: React.FC<{ at: number; children: React.ReactElement }> = ({ at, children }) => {
  const f = useCurrentFrame();
  return f < at * FPS ? <span style={{ opacity: 0.35 }}>??</span> : <Shift by={Math.round(at * FPS)}>{children}</Shift>;
};
const Shift: React.FC<{ by: number; children: React.ReactElement }> = ({ by, children }) => <Sequence from={by} layout="none">{children}</Sequence>;

export const S6: React.FC = () => (
  <AbsoluteFill>
    <Dots tint="#fff6d6, #ffd75e" />
    <At at={0} to={8.6}><Unit file="big" x={704} bottom={1385} h={950} /></At>
    <Head at={0} to={0.92} seed="h1" big="HARGA DIA?" size={130} bg={C.ink} />
    <Head at={0.92} to={8.6} seed="h2" big="WASHTOWER 25/20KG" size={76} bg={C.ink} />
    <Plan y={340} at={0.92} price={2.12} to={8.6} seed="h3" years={7} rm="30" months="1 - 8" was={250} rot={-1} />
    <Plan y={652} at={5.12} price={6.25} to={8.6} seed="h4" years={5} rm="32" months="1 - 6" was={270} rot={1} />
    <Presenter pose={4} at={0} to={5.12} w={440} still />
    <Presenter pose={2} at={5.12} to={8.6} w={315} />
  </AbsoluteFill>
);

export const S7: React.FC = () => (
  <AbsoluteFill>
    <Dots tint="#eafbe9, #a9dfb4" />
    <At at={0} to={0.98}><Unit file="small" x={620} bottom={1385} h={900} /></At>
    <At at={0.98} to={4.2}><Unit file="small-open" x={480} bottom={1385} h={900} /></At>
    <At at={4.2} to={9.6}><Unit file="small" x={704} bottom={1385} h={900} still /></At>
    <Head at={0} to={0.98} seed="i1" big="RUMAH KECIL?" size={116} bg={C.white} color={C.ink} />
    <Head at={0.98} to={1.85} seed="i2" big="AMBIL YANG NI!" size={100} bg={GREEN} />
    <Head at={1.85} to={9.6} seed="i3" big="WASHTOWER 14/10KG" size={76} bg={C.ink} />
    <At at={1.85} to={4.2}><Sticker x={50} y={390} seed="i4" size={78} bg={BLUE} color="#fff" rot={-3}>BASUH 14KG</Sticker></At>
    <At at={2.98} to={4.2}><Sticker x={50} y={560} seed="i5" size={78} bg={GREEN} color="#fff" rot={2}>KERING 10KG</Sticker></At>
    <Plan y={340} at={4.2} price={4.27} to={9.6} seed="i6" years={7} rm="20" months="1 - 8" was={169} rot={-1} />
    <Plan y={652} at={6.68} price={7.55} to={9.6} seed="i7" years={5} rm="23" months="1 - 6" was={189} rot={1} />
    <Presenter pose={2} at={0} to={4.2} w={420} still />
    <Presenter pose={4} at={4.2} to={6.68} w={440} />
    <Presenter pose={2} at={6.68} to={9.6} w={315} />
  </AbsoluteFill>
);

// ---------- 8. SIZE: both units drawn to the same scale ----------
/** Dimension line that draws itself from a to b, with end ticks. */
const Line: React.FC<{ a: [number, number]; b: [number, number] }> = ({ a, b }) => {
  const t = ip(useCurrentFrame(), [0, 12], [0, 1]);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [nx, ny] = [(-(b[1] - a[1]) / len) * 20, ((b[0] - a[0]) / len) * 20];
  const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <g stroke={C.red} strokeWidth={9} strokeLinecap="round">
        <line x1={a[0]} y1={a[1]} x2={p[0]} y2={p[1]} />
        <line x1={a[0] - nx} y1={a[1] - ny} x2={a[0] + nx} y2={a[1] + ny} />
        <line x1={p[0] - nx} y1={p[1] - ny} x2={p[0] + nx} y2={p[1] + ny} />
      </g>
    </svg>
  );
};
const CM = 3.9, FLOOR = 1375;
const SizeRow: React.FC<{ y: number; seed: string; kg: string; w: string; h: string; d: string; bg: string }> = ({ y, seed, kg, w, h, d, bg }) => (
  <Row y={y}><Pop><Paper seed={seed} pad="14px 26px"><div style={{ display: "flex", alignItems: "center", gap: 24, fontSize: 40 }}>
    <span style={{ background: bg, color: "#fff", borderRadius: 12, padding: "8px 18px", fontSize: 42 }}>{kg}</span>
    {[["LEBAR", w], ["TINGGI", h], ["DALAM", d]].map(([k, v]) => <span key={k} style={{ textAlign: "left" }}><span style={{ display: "block", fontSize: 24, color: C.red }}>{k}</span>{v} cm</span>)}
  </div></Paper></Pop></Row>
);
const Sized: React.FC<{ file: "big" | "small"; x: number; w: number; h: number }> = ({ file, x, w, h }) => {
  const top = FLOOR - h * CM, right = x + (h * CM * PX[file][0]) / PX[file][1];
  return (
    <>
      <Line a={[x, top - 34]} b={[right, top - 34]} />
      <Line a={[right + 34, top]} b={[right + 34, FLOOR]} />
      <div style={{ position: "absolute", left: x, width: right - x, top: top + 40, display: "flex", justifyContent: "center" }}><Pop delay={6}><Paper seed={file + "w"} bg={C.yellow} pad="10px 18px"><div style={{ fontSize: 48 }}>{w} cm</div></Paper></Pop></div>
    </>
  );
};
export const S8: React.FC = () => (
  <AbsoluteFill>
    <Dots />
    <Head at={0} to={6.2} seed="j1" big="MUAT KE TAK?" size={82} bg={PURPLE} y={180} />
    <Unit file="big" x={420} bottom={FLOOR} h={189 * CM} still />
    <Unit file="small" x={762} bottom={FLOOR} h={165.5 * CM} still />
    <At at={1.45} to={6.2}><SizeRow y={318} seed="j2" kg="25/20KG" w="70" h="189" d="83" bg={C.red} /><Sized file="big" x={420} w={70} h={189} /></At>
    <At at={3.72} to={6.2}><SizeRow y={440} seed="j3" kg="14/10KG" w="60" h="165.5" d="66" bg={GREEN} /><Sized file="small" x={762} w={60} h={165.5} /></At>
    <Presenter pose={3} at={0} to={6.2} w={360} still />
  </AbsoluteFill>
);

// ---------- 9. INVITE (IMG_2968: LG Subscribe shirt) -> then the LG Subscribe clip from the lg-subscribe-cta skill ----------
export const S9: React.FC = () => (
  <AbsoluteFill>
    <Clip n="2977" at={0} to={1.12} trim={3} dy={-60} zoom={[1, 1.05]} />
    <Clip n="2968" at={1.12} to={4.7} trim={1.5} rate={0.55} dy={-420} zoom={[1, 1.08]} origin="60% 60%" />
    <Head at={0} to={1.12} seed="k1" still big="TUNGGU APA LAGI?" size={92} />
    <Head at={1.12} to={2.38} seed="k2" big="JOM JUMPA SAYA!" size={96} bg={C.yellow} color={C.ink} />
    <At at={2.38} to={4.7}>
      <Row y={190}><Pop rot={-1}><Paper seed="k3" bg={C.red} color="#fff"><div style={{ fontSize: 88 }}>LG SUBSCRIBE<br />KIPMALL BANGI</div></Paper></Pop></Row>
    </At>
    <At at={2.75} to={4.7}><Burst x={740} y={450} size={300} bg={GREEN}><span style={{ fontSize: 54, lineHeight: 1, textAlign: "center" }}>ARAS<br />2</span></Burst></At>
    <Presenter pose={4} at={0} to={4.7} w={500} still />
  </AbsoluteFill>
);
