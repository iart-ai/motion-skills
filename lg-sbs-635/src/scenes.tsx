import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { At, C, Chip, Clip, F, FONT, FPS, ip, Paper, PaperStage, Pop, Row, Shade } from "./ui";

const red = `linear-gradient(160deg, ${C.red}, ${C.lg})`;
const small: React.CSSProperties = { fontWeight: 800, letterSpacing: 1 };

/** Digits roll up into place and stop on the exact number. */
const Roll: React.FC<{ value: string; size: number }> = ({ value, size }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ display: "inline-flex", overflow: "hidden", height: size, lineHeight: `${size}px`, verticalAlign: "bottom", fontVariantNumeric: "tabular-nums" }}>
      {value.split("").map((d, i) => (
        <span key={i} style={{ display: "block", translate: `0 ${ip(f, [3 + i * 3, 15 + i * 3], [size, 0])}px` }}>{d}</span>
      ))}
    </span>
  );
};

/** Broadcast-style lower third: red bar wipes in, then title and benefit slide out of it. */
const LowerThird: React.FC<{ title: string; sub: string; y?: number }> = ({ title, sub, y = 1215 }) => {
  const f = useCurrentFrame();
  const open = ip(f, [3, 15], [100, 0]);
  return (
    <div style={{ position: "absolute", left: 60, top: y, display: "flex", fontFamily: FONT, filter: "drop-shadow(0 14px 24px rgba(0,0,0,.45))" }}>
      <div style={{ width: 18, background: red, scale: `1 ${ip(f, [0, 7], [0, 1])}`, transformOrigin: "50% 100%" }} />
      <div style={{ clipPath: `inset(0 ${open}% 0 0)`, background: "rgba(255,255,255,.96)", padding: "20px 40px 22px 32px", whiteSpace: "nowrap" }}>
        <div style={{ fontWeight: 900, fontSize: 66, lineHeight: 1.1, color: C.ink }}>{title}</div>
        <div style={{ fontWeight: 800, fontSize: 38, lineHeight: 1.25, color: C.lg }}>{sub}</div>
      </div>
    </div>
  );
};

/** The filmed fridge as a paper cut-out. Uniform scale only. Native size 824x1516. */
const Fridge: React.FC<{ x: number; y: number; w: number; from?: [number, number] }> = ({ x, y, w, from = [0, 900] }) => {
  const f = useCurrentFrame();
  const s = 1 - spring({ frame: f, fps: FPS, config: { damping: 15, stiffness: 120, mass: 0.8 } });
  return <Img src={staticFile("img/fridge.png")} style={{ position: "absolute", left: x, top: y, width: w, translate: `${from[0] * s}px ${from[1] * s}px`, filter: "drop-shadow(0 26px 30px rgba(0,0,0,.45))" }} />;
};

// ---------- 1. HOOK ----------
export const S1: React.FC = () => (
  <AbsoluteFill>
    <Clip n="3475" at={0} to={1.4} trim={1.0} rate={1.5} zoom={[1, 1.06]} />
    <Clip n="3496" at={1.4} to={3.0} trim={0.6} rate={1.6} zoom={[1.1, 1.16]} />
    <Clip n="3471" at={3.0} to={4.4} zoom={[1, 1.06]} />
    <Shade top={0.5} bottom={0.7} />
    <At at={0} to={1.4}>
      <Row y={230}>
        <Paper seed="h1" style={{ rotate: "-2deg" }}><div style={{ fontSize: 84 }}>NAK PETI AIS</div></Paper>
        <Paper seed="h2" bg={red} color="#fff" style={{ rotate: "1.5deg" }}><div style={{ fontSize: 156 }}>BESAR?</div></Paper>
      </Row>
    </At>
    <At at={1.4} to={3.0}>
      <Row y={230}>
        <Pop rot={1.5}><Paper seed="h3" bg={C.ink} color="#fff"><div style={{ fontSize: 72 }}>TAK PERLU BAYAR</div></Paper></Pop>
        <Pop rot={-2} delay={4}><Paper seed="h4" bg={red} color="#fff"><div style={{ fontSize: 156 }}>MAHAL!</div></Paper></Pop>
      </Row>
    </At>
    <At at={3.0} to={4.4}>
      <Row y={1030}>
        <Pop rot={-2}>
          <Paper seed="h5" pad="30px 70px">
            <div style={{ fontSize: 250, letterSpacing: -8, color: C.lg }}>RM16</div>
            <div style={{ fontSize: 76 }}>SEBULAN</div>
          </Paper>
        </Pop>
        <Pop delay={4} rot={1}><Paper seed="h6" bg={C.ink} color="#fff" pad="20px 44px"><div style={{ fontSize: 58 }}>6 BULAN PERTAMA</div></Paper></Pop>
      </Row>
    </At>
  </AbsoluteFill>
);

// ---------- 2. PRODUCT ----------
export const S2: React.FC = () => (
  <AbsoluteFill>
    <Clip n="3462" at={0} to={2.25} zoom={[1.02, 1.12]} punch={false} />
    <Clip n="3477" at={2.25} to={4.3} zoom={[1, 1.07]} />
    <Clip n="3465" at={4.3} to={6.1} zoom={[1, 1.1]} />
    <Clip n="3462" at={6.1} to={7.9} trim={2.4} zoom={[1.12, 1.02]} />
    <Shade top={0.4} bottom={0.5} />
    <At at={0.7} to={2.25}>
      <Row y={205}>
        <Pop><Paper seed="r1" bg={red} color="#fff"><div style={{ fontSize: 88 }}>LG SIDE BY SIDE</div></Paper></Pop>
        <Pop delay={10}><Chip size={36}>MODEL: GC-J257SQNW</Chip></Pop>
      </Row>
    </At>
    <At at={2.25} to={4.3}>
      <Row y={200}>
        <Pop rot={-2}>
          <Paper seed="r2" bg={red} color="#fff" pad="22px 70px">
            <div style={{ fontSize: 210, letterSpacing: -6 }}><Roll value="635" size={226} />L</div>
            <div style={{ fontSize: 46, ...small }}>KAPASITI BESAR</div>
          </Paper>
        </Pop>
      </Row>
    </At>
    <At at={4.3} to={6.1}>
      <Row y={230}><Pop><Paper seed="r3" bg={C.ink} color="#fff"><div style={{ fontSize: 100 }}>MATTE BLACK</div></Paper></Pop></Row>
      <LowerThird title="Smart Inverter" sub="Kompresor jimat tenaga, senyap" />
    </At>
    <At at={6.1} to={7.9}>
      <Row y={205}><Pop><Paper seed="r4"><div style={{ fontSize: 76 }}>NAIK SERI DAPUR</div></Paper></Pop></Row>
    </At>
  </AbsoluteFill>
);

// ---------- 3. USP ----------
/** Three dispenser choices; the one being pressed in the footage lights up. */
const Choices: React.FC = () => {
  const s = useCurrentFrame() / FPS;
  const on = s < 0.9 ? 0 : s < 1.65 ? 1 : 2;
  return (
    <Row y={215}>
      <Pop><Paper seed="u2" bg={C.ink} color="#fff" pad="22px 50px"><div style={{ fontSize: 68 }}>PILIH 3 CARA</div></Paper></Pop>
      <div style={{ display: "flex", gap: 14 }}>
        {["AIS KETUL", "AIR", "AIS HANCUR"].map((t, i) => (
          <div key={t} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, padding: "18px 26px", borderRadius: 18, border: "5px solid #fff", whiteSpace: "nowrap", color: "#fff", background: i === on ? red : "rgba(11,11,15,.7)", boxShadow: "0 10px 24px rgba(0,0,0,.4)" }}>{t}</div>
        ))}
      </div>
    </Row>
  );
};
const Head: React.FC<{ seed: string; children: React.ReactNode; dark?: boolean }> = ({ seed, children, dark }) => (
  <Row y={215}><Pop rot={-1}><Paper seed={seed} bg={dark ? C.ink : red} color="#fff"><div style={{ fontSize: 78 }}>{children}</div></Paper></Pop></Row>
);
export const S3: React.FC = () => (
  <AbsoluteFill>
    <Clip n="3470" at={0} to={2.8} trim={0} rate={1.25} zoom={[1, 1.04]} punch={false} />
    <Clip n="3468" at={2.8} to={3.7} trim={0} zoom={[1.1, 1.14]} origin="45% 85%" />
    <Clip n="3468" at={3.7} to={4.45} trim={2.05} zoom={[1.14, 1.17]} origin="45% 85%" punch={false} />
    <Clip n="3468" at={4.45} to={5.25} trim={3.6} zoom={[1.17, 1.2]} origin="45% 85%" punch={false} />
    <Clip n="3467" at={5.25} to={6.3} zoom={[1, 1.08]} origin="50% 60%" />
    <Clip n="3489" at={6.3} to={7.05} zoom={[1, 1.06]} />
    <Clip n="3497" at={7.05} to={7.8} zoom={[1.02, 1.1]} />
    <Clip n="3482" at={7.8} to={10.1} zoom={[1.12, 1.22]} origin="38% 70%" />
    <Clip n="3482" at={10.1} to={12.0} trim={1.7} zoom={[1, 1.04]} origin="50% 0%" />
    <Clip n="3481" at={12.0} to={13.4} zoom={[1.05, 1.15]} origin="50% 40%" />
    <Clip n="3478" at={13.4} to={14.8} zoom={[1, 1.07]} />
    <Shade top={0.35} bottom={0.45} />
    <At at={0.25} to={2.8}><LowerThird title="Door-in-Door™" sub="Capai minuman & snek lebih cepat" /></At>
    <At at={2.8} to={5.25}><Choices /></At>
    <At at={5.25} to={6.3}><Head seed="u3">TEKAN JE!</Head><LowerThird title="UVnano™" sub="Cahaya UV jaga muncung air" y={1230} /></At>
    <At at={6.3} to={7.8}><Head seed="u4">AIS AUTOMATIK</Head><LowerThird title="Spaceplus™ Ice System" sub="Ais dibuat sendiri dalam pintu" /></At>
    <At at={7.8} to={10.1}><Head seed="u5" dark>TAK PERLU PAIP</Head><LowerThird title="Isi Tangki Air" sub="Tarik, isi, pasang balik" /></At>
    <At at={10.1} to={12.0}><LowerThird title="LinearCooling™" sub="Kawalan suhu tepat ±0.5°C" /></At>
    <At at={12.0} to={13.4}><Head seed="u6" dark>KAWAL GUNA APP</Head><LowerThird title="LG ThinQ™ Wi-Fi" sub="Dapat amaran kalau pintu terbuka" /></At>
    <At at={13.4} to={14.8}><LowerThird title="DoorCooling+™" sub="Sejuk lebih cepat & sekata" /></At>
  </AbsoluteFill>
);

// ---------- 4. SIZE & CAPACITY ----------
/** Dimension line that draws itself from a to b, with end ticks. */
const Line: React.FC<{ a: [number, number]; b: [number, number] }> = ({ a, b }) => {
  const t = ip(useCurrentFrame(), [0, 16], [0, 1]);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [nx, ny] = [(-(b[1] - a[1]) / len) * 26, ((b[0] - a[0]) / len) * 26];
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
const Tag: React.FC<{ x: number; y: number; k: string; v: string }> = ({ x, y, k, v }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 320, display: "flex", justifyContent: "center" }}>
    <Pop delay={9}>
      <div style={{ fontFamily: FONT, textAlign: "center", background: "#fff", border: `6px solid ${C.red}`, borderRadius: 22, padding: "8px 22px", boxShadow: "0 12px 26px rgba(0,0,0,.3)", whiteSpace: "nowrap" }}>
        <div style={{ fontWeight: 800, fontSize: 30, lineHeight: 1.2, color: C.lg, letterSpacing: 3 }}>{k}</div>
        <div style={{ fontWeight: 900, fontSize: 60, lineHeight: 1.1, color: C.ink }}>{v}</div>
      </div>
    </Pop>
  </div>
);
/** Fridge, lines and tags push in together, so the lines stay on the fridge edges. */
const Measure: React.FC = () => (
  <AbsoluteFill style={{ scale: String(interpolate(useCurrentFrame(), [0, F(8.1)], [0.96, 1.03])), transformOrigin: "50% 50%" }}>
    {/* fridge drawn 520x957 at (345, 480): its filmed edges sit at x 358-852, y 493-1424 */}
    <Fridge x={345} y={480} w={520} />
    <At at={1.1} to={8.1}><Line a={[358, 412]} b={[852, 412]} /><Tag x={445} y={350} k="LEBAR" v="91.3 cm" /></At>
    <At at={3.3} to={8.1}><Line a={[190, 500]} b={[190, 1410]} /><Tag x={30} y={880} k="TINGGI" v="179 cm" /></At>
    <At at={5.35} to={8.1}><Line a={[885, 1415]} b={[1010, 1290]} /><Tag x={745} y={1130} k="DALAM" v="73.5 cm" /></At>
  </AbsoluteFill>
);
export const S4: React.FC = () => (
  <AbsoluteFill>
    <At at={0} to={8.1}>
      <PaperStage a="#f7f3ea" b="#d9d3c6" />
      <Row y={185}><Pop><Paper seed="d0" bg={C.ink} color="#fff" pad="18px 50px"><div style={{ fontSize: 70 }}>UKUR RUANG DAPUR</div></Paper></Pop></Row>
    </At>
    <At at={0} to={8.1}><Measure /></At>
    <Clip n="3488" at={8.1} to={9.3} zoom={[1, 1.06]} />
    <Clip n="3479" at={9.3} to={10.5} zoom={[1, 1.06]} />
    <Clip n="3477" at={10.5} to={11.7} trim={2} zoom={[1, 1.06]} />
    <At at={8.1} to={11.7}><Shade top={0.35} bottom={0.45} /></At>
    <At at={8.1} to={9.3}><LowerThird title="Ruang Sejuk Beku" sub="3 rak kaca + 2 laci" /></At>
    <At at={9.3} to={10.5}><LowerThird title="Ruang Peti Sejuk" sub="4 bakul pintu + 2 kotak sayur" /></At>
    <At at={10.5} to={11.7}><Row y={215}><Pop rot={-2}><Paper seed="d3" bg={red} color="#fff"><div style={{ fontSize: 120 }}>635 LITER</div><div style={{ fontSize: 46, ...small }}>MUAT STOK SATU FAMILY</div></Paper></Pop></Row></At>
  </AbsoluteFill>
);

// ---------- 5. PRICE ----------
/** Keeps its place in a stack while hidden, then pops in at `at` scene seconds. */
const Later: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => <Pop delay={F(at)}>{children}</Pop>;
export const S5: React.FC = () => {
  const f = useCurrentFrame();
  const beat = 1 + 0.025 * Math.max(0, Math.sin((f - F(2.4)) / 6)) * (f > F(2.4) ? 1 : 0);
  return (
    <AbsoluteFill>
      <Clip n="3496" at={0} to={1.35} trim={2.4} zoom={[1, 1.12]} punch={false} />
      <At at={0} to={1.35}>
        <Shade top={0.5} bottom={0.6} all={0.35} />
        <Row y={700}><Pop><Paper seed="p0"><div style={{ fontSize: 96 }}>YANG PALING<br />BEST...</div></Paper></Pop></Row>
      </At>
      <At at={1.35} to={9.7}>
        <PaperStage a={C.red} b="#5c001d" rays />
        <Fridge x={95} y={962} w={268} from={[-500, 0]} />
        <Row y={200}><Pop><Chip bg={C.ink} size={40}>PROMOSI LG SUBSCRIBE</Chip></Pop></Row>
        <div style={{ position: "absolute", top: 285, left: 60, width: 960, display: "flex", justifyContent: "center", scale: String(beat) }}>
          <Pop rot={-2}>
            <Paper seed="p1" pad="30px 64px 38px">
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "center", color: C.lg, height: 360, marginTop: -16 }}>
                <span style={{ fontSize: 140, lineHeight: 1, marginTop: 34, marginRight: 10 }}>RM</span>
                <span style={{ fontSize: 400, display: "flex" }}><Roll value="16" size={370} /></span>
              </div>
              <div style={{ fontSize: 80, letterSpacing: 5 }}>SEBULAN</div>
            </Paper>
          </Pop>
        </div>
      </At>
      <At at={3.15} to={9.7}>
        <Row y={792}><Pop rot={1.5}><Paper seed="p2" bg="#ffd84d" pad="26px 54px"><div style={{ fontSize: 80 }}>6 BULAN PERTAMA</div></Paper></Pop></Row>
      </At>
      <div style={{ position: "absolute", left: 415, top: 1020, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 26 }}>
        <Later at={3.7}><Chip bg={C.ink} size={38}>Side by Side 635L</Chip></Later>
        <Later at={4.95}><Chip bg={C.ink} size={38}>✓ Servis penjagaan 5 tahun</Chip></Later>
        <Later at={6.7}><Chip bg={C.ink} size={38}>✓ Pembaikan percuma*</Chip></Later>
      </div>
      <At at={3.15} to={9.7}>
        <Row y={1605}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 29, lineHeight: 1.4, color: "#fff", textAlign: "center", whiteSpace: "nowrap", background: "rgba(11,11,15,.84)", borderRadius: 16, padding: "12px 26px" }}>
            RM16 untuk 6 bulan pertama. Harga biasa RM133/bulan.<br />*Tertakluk pada terma &amp; syarat LG Subscribe.
          </div>
        </Row>
      </At>
    </AbsoluteFill>
  );
};

// ---------- 6. CTA ----------
export const S6: React.FC = () => (
  <AbsoluteFill>
    <Clip n="3475" at={0} to={1.3} trim={2.5} zoom={[1, 1.06]} punch={false} />
    <Clip n="3470" at={1.3} to={3.55} trim={1.9} zoom={[1, 1.08]} />
    <Clip n="3471" at={3.55} to={7.0} trim={1.0} zoom={[1, 1.08]} />
    <Shade top={0.4} bottom={0.65} />
    <At at={0.05} to={1.3}><Row y={230}><Pop rot={-2}><Paper seed="t0" bg={red} color="#fff"><div style={{ fontSize: 96 }}>NAK TENGOK<br />SENDIRI?</div></Paper></Pop></Row></At>
    <At at={1.3} to={3.55}>
      <Row y={1010} gap={24}>
        <Pop rot={-1}><Paper seed="t1"><div style={{ fontSize: 54, ...small }}>LAYARI WEBSITE KAMI</div><div style={{ fontSize: 108, color: C.lg }}>LINK DI BIO</div></Paper></Pop>
        <Pop delay={14}><Chip size={40}>Tekan gambar profil kami</Chip></Pop>
      </Row>
    </At>
    <At at={3.55} to={7.0}>
      <Row y={1000}>
        <Pop rot={-2}><Paper seed="t2" pad="20px 46px"><div style={{ fontSize: 64 }}>ATAU TERUS WALK-IN</div></Paper></Pop>
        <Pop delay={16} rot={1}><Paper seed="t3" bg={red} color="#fff"><div style={{ fontSize: 80 }}>LG SUBSCRIBE<br />KIPMALL BANGI</div></Paper></Pop>
      </Row>
    </At>
    <At at={7.0} to={11.0}>
      <PaperStage a={C.red} b="#5c001d" rays />
      <Fridge x={70} y={620} w={390} from={[-600, 0]} />
      <Row y={205} gap={14}>
        <Pop><Paper seed="e1" pad="28px 50px"><div style={{ fontSize: 76 }}>LG SUBSCRIBE<br />KIPMALL BANGI</div></Paper></Pop>
        <Pop delay={4}><div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 42, lineHeight: 1.2, color: "#fff", textAlign: "center" }}>Side by Side 635L · GC-J257SQNW</div></Pop>
      </Row>
      <div style={{ position: "absolute", left: 485, top: 690, width: 535, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        <Pop delay={8} rot={2}>
          <Paper seed="e2" pad="26px 40px">
            <div style={{ fontSize: 176, letterSpacing: -7, color: C.lg }}>RM16</div>
            <div style={{ fontSize: 58, letterSpacing: 3 }}>SEBULAN</div>
          </Paper>
        </Pop>
        <Pop delay={11} rot={-1}><Paper seed="e3" bg="#ffd84d" pad="18px 30px"><div style={{ fontSize: 44 }}>6 BULAN PERTAMA</div></Paper></Pop>
        <Pop delay={15}><Chip bg={C.ink} size={40}>LINK DI BIO</Chip></Pop>
        <Pop delay={18}><Chip bg={C.ink} size={40}>WALK-IN HARI INI</Chip></Pop>
      </div>
      <Row y={1375} gap={16}>
        <Pop delay={22}><Paper seed="e4" bg={C.ink} color="#fff" pad="26px 46px"><div style={{ fontSize: 58, lineHeight: 1.2 }}>Langkah Bijak,<br />Hidup Lebih Tenang.</div></Paper></Pop>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 28, color: "#fff" }}>Harga biasa RM133/bulan. Tertakluk pada terma &amp; syarat.</div>
      </Row>
    </At>
  </AbsoluteFill>
);
