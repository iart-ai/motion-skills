import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { At, Burst, C, Clip, FONT, FPS, ip, Paper, Pop, Presenter, Row, Sticker } from "./ui";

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
const Head: React.FC<{ at: number; to: number; seed: string; big: React.ReactNode; size?: number; sub?: string; bg?: string; color?: string; y?: number; still?: boolean }> = ({ at, to, seed, big, size = 92, sub, bg = C.red, color = "#fff", y = 190, still }) => {
  const W = still ? React.Fragment : Pop;
  // longest line stays inside the 60 px side margins (Montserrat 900 caps are about 0.69 em wide)
  const fit = typeof big === "string" ? Math.min(size, 840 / (big.length * 0.69)) : size;
  return (
    <At at={at} to={to}>
      <Row y={y}>
        <W><Paper seed={seed} bg={bg} color={color} pad="26px 38px"><div style={{ fontSize: fit }}>{big}</div></Paper></W>
        {sub ? <Pop delay={6} rot={1}><Paper seed={seed + "s"} pad="16px 36px"><div style={{ fontSize: 46, fontWeight: 800 }}>{sub}</div></Paper></Pop> : null}
      </Row>
    </At>
  );
};

// ---------- 1. HOOK + PRODUCT (IMG_3527, 3528) ----------
export const S1: React.FC = () => (
  <AbsoluteFill>
    <Clip n="3527" at={0} to={3.1} rate={0.6} dy={-330} zoom={[1, 1.09]} />
    <Clip n="3527" at={3.1} to={5.25} trim={1.9} rate={0.6} dy={-330} zoom={[1.5, 1.6]} origin="62% 42%" />
    <Clip n="3527" at={5.25} to={6.65} trim={3.2} rate={0.9} dy={-330} zoom={[1.04, 1.1]} />
    <Clip n="3528" at={6.65} to={9.1} trim={0.4} dy={-300} zoom={[1.5, 1.65]} origin="72% 66%" />
    <Head at={0} to={3.1} seed="h1" still big="SELALU BUKA" size={104} bg={C.white} color={C.ink} y={170} />
    <At at={0} to={3.1}><Row y={318}><Paper seed="h2" bg={C.red} color="#fff"><div style={{ fontSize: 130 }}>PETI AIS...</div></Paper></Row></At>
    <Head at={1.65} to={3.1} seed="h3" big="LEPAS TU TERMENUNG?" size={70} bg={C.yellow} color={C.ink} y={496} />
    <At at={0.3} to={3.1}><Sticker x={150} y={830} seed="q1" size={110} rot={-12}>?</Sticker></At>
    <At at={0.55} to={3.1}><Sticker x={60} y={1010} seed="q2" size={80} rot={10} bg={C.white}>?</Sticker></At>
    <Head at={3.1} to={4.05} seed="h4" big="TENGOK YANG NI!" size={92} />
    <Head at={4.05} to={5.25} seed="h5" big="LG INSTAVIEW™" size={104} bg={C.ink} />
    <At at={5.25} to={6.65}>
      <Row y={170}><Pop rot={-2}><Paper seed="h6" bg={C.red} color="#fff" pad="16px 70px 26px">
        <div style={{ fontSize: 210, letterSpacing: -6 }}><Roll value="508" size={226} />L</div>
        <div style={{ fontSize: 44, fontWeight: 800 }}>FRENCH DOOR</div>
      </Paper></Pop></Row>
    </At>
    <Head at={6.65} to={9.1} seed="h7" big="WARANTI 10 TAHUN" size={86} sub="Kompresor Smart Inverter" />
    <Presenter pose={1} side="r" at={0} to={3.1} still w={490} />
    <Presenter pose={2} side="r" at={3.1} to={6.65} />
    <Presenter pose={3} side="r" at={6.65} to={9.1} w={440} />
  </AbsoluteFill>
);

// ---------- 2. DISPENSER (IMG_3529, 3531, 3532) ----------
/** Lights up the choice being pressed in the footage. */
const Choices: React.FC = () => {
  const s = useCurrentFrame() / FPS;
  const on = s < 1.05 ? 0 : s < 2.1 ? 1 : 2;
  return (
    <Row y={200} gap={20}>
      <Pop><Paper seed="u2" bg={C.ink} color="#fff"><div style={{ fontSize: 84 }}>PILIH JE!</div></Paper></Pop>
      <div style={{ display: "flex", gap: 12 }}>
        {["AIS KETUL", "AIR SEJUK", "AIS HANCUR"].map((t, i) => (
          <div key={t} style={{ scale: i === on ? "1.06" : "0.94" }}><Paper seed={`c${i}`} bg={i === on ? "#1f6feb" : C.white} color={i === on ? "#fff" : "#6a6f78"} pad="18px 22px"><div style={{ fontSize: 40 }}>{t}</div></Paper></div>
        ))}
      </div>
    </Row>
  );
};
export const S2: React.FC = () => (
  <AbsoluteFill>
    <Clip n="3529" at={0} to={1.05} trim={0.3} dy={-280} zoom={[1, 1.08]} />
    <Clip n="3531" at={1.05} to={4.6} rate={1.35} dy={-420} zoom={[1.08, 1.12]} />
    <Clip n="3531" at={4.6} to={6.75} trim={3.95} rate={0.6} dy={-420} zoom={[1.35, 1.5]} origin="70% 72%" />
    <Clip n="3532" at={6.75} to={8.5} trim={0.8} dy={-330} zoom={[1, 1.07]} />
    <Head at={0} to={1.05} seed="d1" big="AIR + AIS" size={130} bg="#1f6feb" />
    <At at={1.05} to={4.6}><Choices /></At>
    <Head at={4.6} to={6.75} seed="d3" big="UVnano™" size={120} bg="#1f6feb" sub="Jaga kebersihan muncung" />
    <Head at={6.75} to={8.5} seed="d4" big="TAK PAYAH PAIP" size={96} bg={C.ink} sub="Isi tangki air je" />
    <Presenter pose={2} side="r" at={0} to={1.05} still />
    <Presenter pose={3} side="r" at={1.05} to={4.6} w={400} still />
    <Presenter pose={1} side="l" at={4.6} to={6.75} w={440} />
    <Presenter pose={2} side="r" at={6.75} to={8.5} w={440} />
  </AbsoluteFill>
);

// ---------- 3. KNOCK (IMG_3534): slow motion on the raised fist, then the real knock with its own sound ----------
export const S3: React.FC = () => (
  <AbsoluteFill>
    <Clip n="3534" at={0} to={1.5} rate={0.07} dy={-330} zoom={[1, 1.1]} origin="60% 60%" />
    <Clip n="3534" at={1.5} to={4.4} trim={0.1} dy={-330} zoom={[1.1, 1.02]} origin="60% 60%" punch={false} />
    <Head at={0} to={1.5} seed="k1" big="MALAS BUKA PINTU?" size={84} bg={C.white} color={C.ink} />
    <At at={1.6} to={2.3}><Burst x={90} y={330} size={350}>TOK!</Burst></At>
    <At at={1.85} to={2.3}><Burst x={600} y={200} size={390} bg="#1f6feb">TOK!</Burst></At>
    <Head at={2.3} to={4.4} seed="k2" big="NAMPAK ISI DALAM!" size={86} sub="Ketuk 2x, tak payah buka pintu" />
    <Presenter pose={3} side="r" at={0} to={2.3} w={400} still />
    <Presenter pose={2} side="r" at={2.3} to={4.4} w={440} />
  </AbsoluteFill>
);

// ---------- 4. OPEN EVERYTHING (IMG_3536, 3537, 3539) ----------
export const S4: React.FC = () => (
  <AbsoluteFill>
    <Clip n="3536" at={0} to={2.85} rate={2.42} dy={-300} zoom={[1, 1]} />
    <Clip n="3536" at={2.85} to={3.5} trim={7.0} dy={-330} zoom={[1, 1.03]} />
    <Clip n="3537" at={3.5} to={5.05} dy={-330} zoom={[1.25, 1.4]} origin="50% 42%" />
    <Clip n="3539" at={5.05} to={6.3} trim={2.4} dy={-440} zoom={[1, 1.06]} />
    <Head at={0} to={2.2} seed="o1" big="BUKA SEMUA PINTU" size={84} bg={C.ink} />
    <Head at={2.2} to={3.5} seed="o2" big="FUH, LUASNYA!" size={108} bg="#0f9d8a" />
    <Head at={3.5} to={5.05} seed="o3" big="ATAS: RUANG SEJUK" size={80} bg="#1f6feb" />
    <Head at={5.05} to={6.3} seed="o4" big="BAWAH: RUANG BEKU" size={78} bg={C.ink} />
    <Presenter pose={1} side="l" at={0} to={2.2} w={400} still />
    <Presenter pose={2} side="r" at={2.2} to={5.05} w={430} />
    <Presenter pose={3} side="r" at={5.05} to={6.3} w={380} />
  </AbsoluteFill>
);

// ---------- 5. FREEZER DRAWERS + ICE (IMG_3541, 3546) ----------
export const S5: React.FC = () => (
  <AbsoluteFill>
    <Clip n="3541" at={0} to={3.6} rate={1.25} dy={-420} zoom={[1, 1.05]} />
    <Clip n="3541" at={3.6} to={4.85} trim={5.0} dy={-420} zoom={[1, 1.06]} />
    <Clip n="3546" at={4.85} to={6.7} trim={0.25} rate={1.5} dy={-240} zoom={[1, 1.05]} />
    <Head at={0} to={4.85} seed="f1" big="6 LACI BEKU" size={112} bg="#ff6f2c" />
    <At at={1.78} to={4.85}><Sticker x={70} y={400} seed="f2" bg={C.white} rot={-5}>AYAM</Sticker></At>
    <At at={2.55} to={4.85}><Sticker x={400} y={420} seed="f3" rot={3}>IKAN</Sticker></At>
    <At at={2.95} to={4.85}><Sticker x={690} y={395} seed="f4" bg={C.white} rot={-3}>DAGING</Sticker></At>
    <Head at={4.85} to={6.7} seed="f5" big="AIS BUAT SENDIRI" size={86} sub="Slim SpacePlus™ Ice System" />
    <Presenter pose={3} side="r" at={0} to={4.85} w={400} still />
    <Presenter pose={2} side="r" at={4.85} to={6.7} w={430} />
  </AbsoluteFill>
);

// ---------- 6. FRIDGE COMPARTMENT (IMG_3548, 3549, 3553, 3555) ----------
export const S6: React.FC = () => (
  <AbsoluteFill>
    <Clip n="3548" at={0} to={2.2} trim={0.3} dy={-330} zoom={[1, 1.07]} />
    <Clip n="3549" at={2.2} to={4.4} trim={0.4} dy={-300} zoom={[1.2, 1.65]} origin="46% 34%" />
    <Clip n="3553" at={4.4} to={6.85} trim={0.1} rate={1.05} dy={-330} zoom={[1, 1.05]} />
    <Clip n="3555" at={6.85} to={8.6} rate={1.1} dy={-330} zoom={[1, 1.05]} />
    <Clip n="3555" at={8.6} to={9.3} trim={3.3} dy={-330} zoom={[1, 1.04]} />
    <Head at={0} to={2.2} seed="g1" big="MUAT BANYAK BOTOL" size={78} bg="#2e9e4f" />
    <Head at={2.2} to={4.4} seed="g2" big="HYGIENE FRESH+™" size={84} bg={C.ink} sub="Kurangkan bau dalam peti" />
    <Head at={4.4} to={5.55} seed="g3" big="RAK BOLEH LIPAT" size={90} bg="#ff6f2c" />
    <Head at={5.55} to={6.85} seed="g4" big="BOTOL TINGGI MUAT!" size={78} bg="#2e9e4f" />
    <Head at={6.85} to={9.3} seed="g5" big="2 LACI BESAR" size={104} sub="Sayur & buah" />
    <Presenter pose={1} side="l" at={0} to={2.2} w={430} still />
    <Presenter pose={3} side="r" at={2.2} to={4.4} w={410} />
    <Presenter pose={2} side="r" at={4.4} to={6.85} w={430} />
    <Presenter pose={1} side="r" at={6.85} to={9.3} w={420} />
  </AbsoluteFill>
);

// ---------- 7. SIZE (fridge cut out of IMG_3527) ----------
/** Dimension line that draws itself from a to b, with end ticks. */
const Line: React.FC<{ a: [number, number]; b: [number, number] }> = ({ a, b }) => {
  const t = ip(useCurrentFrame(), [0, 12], [0, 1]);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [nx, ny] = [(-(b[1] - a[1]) / len) * 24, ((b[0] - a[0]) / len) * 24];
  const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <g stroke={C.red} strokeWidth={10} strokeLinecap="round">
        <line x1={a[0]} y1={a[1]} x2={p[0]} y2={p[1]} />
        <line x1={a[0] - nx} y1={a[1] - ny} x2={a[0] + nx} y2={a[1] + ny} />
        <line x1={p[0] - nx} y1={p[1] - ny} x2={p[0] + nx} y2={p[1] + ny} />
      </g>
    </svg>
  );
};
const Dim: React.FC<{ k: string; v: string }> = ({ k, v }) => <><div style={{ fontSize: 30, color: C.red }}>{k}</div>{v} cm</>;
export const Size: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #fbf7ee, #d8d0c0)" }}>
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(0,0,0,.09) 22%, transparent 24%)", backgroundSize: "26px 26px" }} />
    {/* drawn 470 wide at (330, 455): the filmed edges sit at x 343-787, y 468-1380 */}
    <div style={{ position: "absolute", left: 330, top: 455, filter: "drop-shadow(0 20px 24px rgba(0,0,0,.5))" }}><Pop><Img src={staticFile("img/fridge.png")} style={{ display: "block", width: 470 }} /></Pop></div>
    <Head at={0} to={4.5} seed="z1" big="MUAT KE TAK?" size={82} bg="#6a3fc4" y={128} />
    <At at={1.35} to={4.5}><Line a={[343, 430]} b={[787, 430]} /><Sticker x={425} y={305} seed="z2" size={44} rot={0} bg={C.white}><Dim k="LEBAR" v="83.5" /></Sticker></At>
    <At at={1.75} to={4.5}><Line a={[302, 470]} b={[302, 1375]} /><Sticker x={14} y={800} seed="z3" size={42} rot={0} bg={C.white}><Dim k="TINGGI" v="178.7" /></Sticker></At>
    <At at={2.15} to={4.5}><Line a={[812, 480]} b={[930, 400]} /><Sticker x={808} y={510} seed="z4" size={44} rot={0} bg={C.white}><Dim k="DALAM" v="73" /></Sticker></At>
    <Presenter pose={3} side="r" at={0} to={4.5} w={350} still />
  </AbsoluteFill>
);

// ---------- 8. CTA (IMG_3556) -> then the LG Subscribe clip from the lg-subscribe-cta skill ----------
export const S7: React.FC = () => (
  <AbsoluteFill>
    <Clip n="3556" at={0} to={2.2} rate={0.79} dy={-330} zoom={[1, 1.05]} />
    <Clip n="3556" at={2.2} to={6.0} trim={1.75} rate={0.79} dy={-330} zoom={[1.02, 1.12]} />
    <Head at={0} to={1.05} seed="t1" big="TUNGGU APA LAGI?" size={92} still />
    <Head at={1.05} to={2.2} seed="t2" big={<>WHATSAPP KAMI<br />SEKARANG</>} size={90} bg={C.wa} />
    <At at={2.2} to={6.0}>
      <Row y={170} gap={10}>
        <Pop rot={-1}><Paper seed="t3" bg={C.yellow} color={C.ink}><div style={{ fontSize: 70 }}>ATAU WALK-IN TERUS</div></Paper></Pop>
      </Row>
    </At>
    <At at={3.45} to={6.0}>
      <Row y={312}><Pop rot={1}><Paper seed="t4" bg={C.red} color="#fff"><div style={{ fontSize: 88 }}>LG SUBSCRIBE<br />KIPMALL BANGI</div></Paper></Pop></Row>
    </At>
    <At at={3.9} to={6.0}><Sticker x={60} y={690} seed="t5" bg={C.wa} color="#fff" size={50}>WhatsApp kami</Sticker></At>
    <Presenter pose={2} side="r" at={0} to={6.0} w={520} still />
  </AbsoluteFill>
);
