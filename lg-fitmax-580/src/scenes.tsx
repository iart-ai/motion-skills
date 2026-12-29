import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { At, C, Chip, Clip, F, FONT, ip, Paper, Pop, Row, Shade } from "./ui";

/** Official logo artwork supplied by the client, scaled by width only. */
const Logo: React.FC<{ file: string; w: number }> = ({ file, w }) => (
  <Img src={staticFile(`img/${file}.png`)} style={{ width: w, filter: "drop-shadow(0 8px 18px rgba(0,0,0,.5))" }} />
);

const red = `linear-gradient(160deg, ${C.red}, ${C.lg})`;
const small: React.CSSProperties = { fontWeight: 800, letterSpacing: 1 };

/** Digits roll up into place; every visible state ends on the exact number. */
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

// ---------- 1. HOOK ----------
export const S1: React.FC = () => (
  <AbsoluteFill>
    <Clip n="05" at={0} to={1.6} zoom={[1.1, 1.2]} />
    <Clip n="04" at={1.6} to={2.6} zoom={[1.04, 1.12]} />
    <Clip n="12" at={2.6} to={5.5} zoom={[1, 1.08]} />
    <Shade top={0.6} bottom={0.75} />
    <At at={0} to={1.6}>
      <Row y={210}>
        <Paper seed="h1" style={{ rotate: "-2deg" }}><div style={{ fontSize: 80 }}>NAK PETI AIS</div></Paper>
        <Paper seed="h2" bg={red} color="#fff" style={{ rotate: "1.5deg" }}><div style={{ fontSize: 150 }}>BESAR?</div></Paper>
      </Row>
    </At>
    <At at={1.6} to={2.6}>
      <Row y={230}><Pop rot={-2}><Paper seed="h3" bg={C.ink} color="#fff"><div style={{ fontSize: 88 }}>DESIGN<br />PREMIUM</div></Paper></Pop></Row>
    </At>
    <At at={2.6} to={5.5}>
      <Row y={220}><Pop><Paper seed="h4"><div style={{ fontSize: 62 }}>TAPI BAYAR SERENDAH</div></Paper></Pop></Row>
    </At>
    <At at={3.7} to={5.5}>
      <Row y={1120}>
        <Pop rot={-3}>
          <Paper seed="h5" bg={red} color="#fff" pad="34px 70px">
            <div style={{ fontSize: 230, letterSpacing: -6 }}>RM95</div>
            <div style={{ fontSize: 82 }}>SEBULAN?</div>
          </Paper>
        </Pop>
      </Row>
    </At>
  </AbsoluteFill>
);

// ---------- 2. REVEAL ----------
export const S2: React.FC = () => (
  <AbsoluteFill>
    <Clip n="16" at={0} to={2.9} zoom={[1.02, 1.16]} punch={false} />
    <Clip n="15" at={2.9} to={5.0} zoom={[1, 1.08]} />
    <Clip n="04" at={5.0} to={8.2} zoom={[1.08, 1.0]} />
    <Shade />
    <At at={0.9} to={2.9}>
      <Row y={180}>
        <Pop><Logo file="lgsubscribe" w={520} /></Pop>
        <Pop delay={3}><Paper seed="r1"><div style={{ fontSize: 74 }}>BLACK GLASS<br />MULTI DOOR</div></Paper></Pop>
      </Row>
    </At>
    <At at={1.7} to={8.2}>
      <Row y={1345}><Pop><Chip size={36}>MODEL: GXJB18HBGVR</Chip></Pop></Row>
    </At>
    <At at={2.95} to={5.0}>
      <Row y={190}>
        <Pop rot={-2}>
          <Paper seed="r2" bg={red} color="#fff" pad="24px 70px">
            <div style={{ fontSize: 220, letterSpacing: -6 }}><Roll value="580" size={240} />L</div>
            <div style={{ fontSize: 46, ...small }}>KAPASITI BESAR</div>
          </Paper>
        </Pop>
      </Row>
    </At>
    <At at={5.0} to={8.2}>
      <Row y={200}>
        <Pop><Paper seed="r3" bg={C.silver}><div style={{ fontSize: 70 }}>KACA HITAM<br />PREMIUM</div></Paper></Pop>
        <Pop delay={8}><Chip>4 PINTU · MULTI DOOR</Chip></Pop>
      </Row>
    </At>
  </AbsoluteFill>
);

// ---------- 3. CAPACITY + FAMILY ----------
export const S3: React.FC = () => (
  <AbsoluteFill>
    <Clip n="08" at={0} to={3.0} trim={3.8} zoom={[1, 1.07]} punch={false} />
    <Clip n="03" at={3.0} to={5.5} zoom={[1, 1.08]} origin="50% 45%" />
    <Shade />
    <At at={0.1} to={3.0}>
      <Row y={185}>
        <Pop><Paper seed="c1" bg={red} color="#fff"><div style={{ fontSize: 96 }}>RUANG 580L</div></Paper></Pop>
        <Pop delay={5}><Paper seed="c2"><div style={{ fontSize: 46 }}>Muat barang dapur satu family</div></Paper></Pop>
      </Row>
    </At>
    <At at={1.7} to={3.0}><Row y={1210}><Pop rot={-2}><Chip>✓ Susun lebih kemas</Chip></Pop><Pop delay={12} rot={2}><Chip>✓ Senang nak capai</Chip></Pop></Row></At>
    <At at={3.0} to={5.5}>
      <Row y={200}>
        <Pop><Paper seed="c3"><div style={{ fontSize: 76 }}>DoorCooling+™</div><div style={{ fontSize: 40, ...small }}>Angin sejuk sampai ke rak pintu</div></Paper></Pop>
      </Row>
      <Row y={1200}>
        <Pop delay={18} rot={-2}><Chip>AI Inverter™ Compressor</Chip></Pop>
        <Pop delay={30} rot={2}><Chip>LG ThinQ™ · Wi-Fi</Chip></Pop>
      </Row>
    </At>
  </AbsoluteFill>
);

// ---------- 4. USP ----------
const Feature: React.FC<{ no: string; title: string; sub: string }> = ({ no, title, sub }) => (
  <Row y={200}>
    <Pop rot={-4}><Chip bg={C.lg} size={38}>{no}</Chip></Pop>
    <Pop delay={2}>
      <Paper seed={title}><div style={{ fontSize: 70 }}>{title}</div><div style={{ fontSize: 40, color: C.lg, ...small }}>{sub}</div></Paper>
    </Pop>
  </Row>
);
export const S4: React.FC = () => (
  <AbsoluteFill>
    <Clip n="01" at={0} to={2.4} zoom={[1, 1.06]} punch={false} />
    <Clip n="06" at={2.4} to={4.9} zoom={[1.04, 1.18]} origin="50% 40%" />
    <Clip n="09" at={4.9} to={7.5} trim={1.6} zoom={[1.36, 1.44]} origin="30% 0%" />
    <Clip n="13" at={7.5} to={9.0} trim={1.9} zoom={[1.02, 1.1]} origin="60% 60%" />
    <Clip n="09" at={9.0} to={11.7} trim={0} zoom={[1.02, 1.12]} origin="40% 65%" />
    <Shade top={0.5} bottom={0.5} />
    <At at={0.15} to={4.9}><Feature no="USP 01" title="LinearCooling™" sub="Turun naik suhu cuma ±0.5°C" /></At>
    <At at={4.95} to={7.5}><Feature no="USP 02" title="Hygiene Fresh+" sub="Tapis udara, kurangkan bau" /></At>
    <At at={7.55} to={9.0}><Feature no="USP 03" title="Auto Ice Maker" sub="Ais kiub dibuat automatik" /></At>
    <At at={9.05} to={11.7}><Feature no="USP 04" title="Tangki Air 3.8L" sub="Isi & pasang. Tak perlu paip" /></At>
  </AbsoluteFill>
);

// ---------- 5. SIZE ----------
/** Dimension line that draws itself from a to b, with end ticks. */
const Line: React.FC<{ a: [number, number]; b: [number, number] }> = ({ a, b }) => {
  const f = useCurrentFrame();
  const t = ip(f, [0, 16], [0, 1]);
  const [x, y] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [nx, ny] = [(-(b[1] - a[1]) / len) * 26, ((b[0] - a[0]) / len) * 26];
  const seg = (p: number[], q: number[], k: string) => (
    <g key={k}>
      <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#fff" strokeWidth={16} strokeLinecap="round" />
      <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", filter: "drop-shadow(0 4px 8px rgba(0,0,0,.6))" }}>
      {seg(a, [x, y], "m")}
      {seg([a[0] - nx, a[1] - ny], [a[0] + nx, a[1] + ny], "a")}
      {t > 0.98 ? seg([b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny], "b") : null}
    </svg>
  );
};
const Tag: React.FC<{ x: number; y: number; k: string; v: string }> = ({ x, y, k, v }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 300, display: "flex", justifyContent: "center" }}>
    <Pop delay={10}>
      <div style={{ fontFamily: FONT, textAlign: "center", background: "#fff", border: `6px solid ${C.red}`, borderRadius: 22, padding: "8px 24px", boxShadow: "0 12px 26px rgba(0,0,0,.45)", whiteSpace: "nowrap" }}>
        <div style={{ fontWeight: 800, fontSize: 30, color: C.lg, letterSpacing: 3 }}>{k}</div>
        <div style={{ fontWeight: 900, fontSize: 62, color: C.ink }}>{v}</div>
      </div>
    </Pop>
  </div>
);
/** Freeze frame of the real footage; image and lines scale together so the lines stay on the fridge edges. */
const Measure: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ scale: String(interpolate(f, [0, F(8.3)], [1, 1.035])), transformOrigin: "52% 58%" }}>
      <Img src={staticFile("img/front.jpg")} style={{ width: 1080, height: 1920 }} />
      <Shade top={0.55} bottom={0.3} all={0.08} />
      <At at={1.05} to={9}><Line a={[320, 560]} b={[848, 562]} /><Tag x={434} y={452} k="LEBAR" v="83.5 cm" /></At>
      <At at={3.5} to={9}><Line a={[250, 590]} b={[250, 1695]} /><Tag x={70} y={1090} k="TINGGI" v="186 cm" /></At>
      <At at={5.35} to={9}><Line a={[812, 1700]} b={[962, 1575]} /><Tag x={660} y={1440} k="DALAM" v="69.6 cm" /></At>
    </AbsoluteFill>
  );
};
export const S5: React.FC = () => (
  <AbsoluteFill>
    <At at={0} to={8.3}><Measure /></At>
    <At at={0} to={8.3}>
      <Row y={170}><Pop><Paper seed="d0" bg={C.ink} color="#fff" pad="18px 50px"><div style={{ fontSize: 72 }}>SAIZ PETI</div></Paper></Pop></Row>
    </At>
    <At at={7.0} to={8.3}><Row y={1720}><Pop><Chip size={32}>Pintu dibuka penuh: lebar 110.4 cm</Chip></Pop></Row></At>
    <Clip n="10" at={8.3} to={9.5} zoom={[1, 1.08]} origin="80% 42%" />
    <Clip n="07" at={9.5} to={10.7} zoom={[1.05, 1.14]} origin="40% 30%" />
    <At at={8.35} to={9.5}>
      <Row y={1200}><Pop rot={-2}><Paper seed="d1" bg={red} color="#fff"><div style={{ fontSize: 90 }}>SISI CUMA 4mm</div></Paper></Pop></Row>
    </At>
    <At at={9.5} to={10.7}>
      <Row y={1200}><Pop rot={2}><Paper seed="d2"><div style={{ fontSize: 76 }}>ZERO CLEARANCE</div><div style={{ fontSize: 36, color: C.lg, ...small }}>Ruang belakang: minimum 5 cm</div></Paper></Pop></Row>
    </At>
  </AbsoluteFill>
);

// ---------- 6. PRICE ----------
const Card: React.FC<{ seed: string; plan: string; price: string; bg: string; color: string; accent: string }> = ({ seed, plan, price, bg, color, accent }) => (
  <Paper seed={seed} bg={bg} color={color} pad="0 0 34px" style={{ width: 860 }}>
    <div style={{ background: accent, color: "#fff", fontSize: 54, padding: "30px 0 18px", letterSpacing: 4 }}>{plan}</div>
    <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 14, marginTop: 14 }}>
      <span style={{ fontSize: 96 }}>RM</span>
      <span style={{ fontSize: 250, letterSpacing: -8 }}><Roll value={price} size={270} /></span>
    </div>
    <div style={{ fontSize: 58, letterSpacing: 6 }}>SEBULAN</div>
  </Paper>
);
export const S6: React.FC = () => (
  <AbsoluteFill>
    <Clip n="11" at={0} to={5.5} zoom={[1, 1.06]} punch={false} />
    <Clip n="14" at={5.5} to={8.4} zoom={[1, 1.06]} />
    <Shade top={0.7} bottom={0.8} all={0.42} />
    <At at={0.15} to={8.4}>
      <Row y={140} gap={10}>
        <Pop><Logo file="lgsubscribe" w={500} /></Pop>
        <Pop delay={3}><Paper seed="p0" bg={red} color="#fff" pad="12px 44px"><div style={{ fontSize: 48 }}>HARGA BULANAN</div></Paper></Pop>
        <Pop delay={6}><Chip size={34}>Black Glass Multi Door 580L</Chip></Pop>
      </Row>
    </At>
    <At at={2.35} to={8.4}>
      <Row y={470}><Pop rot={-1.5}><Card seed="p7" plan="PELAN 7 TAHUN" price="95" bg="#fff" color={C.ink} accent={red} /></Pop></Row>
    </At>
    <At at={5.25} to={8.4}>
      <Row y={1070}><Pop rot={1.5}><Card seed="p5" plan="PELAN 5 TAHUN" price="115" bg={C.silver} color={C.ink} accent={C.ink} /></Pop></Row>
    </At>
    <Row y={1665}><div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 28, color: "#fff" }}>Tertakluk pada terma &amp; syarat LG Subscribe.</div></Row>
  </AbsoluteFill>
);

// ---------- 7. CTA ----------
const FormButton: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <Chip bg={C.blue} size={46}>ISI FORM BIRU DI BAWAH</Chip>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 78, lineHeight: 1, color: "#fff", textShadow: `0 6px 16px rgba(0,0,0,.7)`, translate: `0 ${Math.abs(Math.sin(f / 5)) * 16}px` }}>▼</div>
    </div>
  );
};
export const S7: React.FC = () => (
  <AbsoluteFill>
    <Clip n="02" at={0} to={3.4} zoom={[1.02, 1.14]} punch={false} />
    <Clip n="12" at={3.4} to={5.7} trim={2.6} zoom={[1, 1.06]} />
    <Clip n="16" at={5.7} to={9.0} trim={0.5} zoom={[1, 1.03]} />
    <Shade top={0.55} bottom={0.75} />
    <At at={0.05} to={3.4}>
      <Row y={1080}>
        <Pop rot={-2}><Paper seed="t1"><div style={{ fontSize: 76 }}>JOM WALK IN KE</div></Paper></Pop>
        <Pop delay={8} rot={1.5}><Paper seed="t2" bg={red} color="#fff"><div style={{ fontSize: 80 }}>LG SUBSCRIBE<br />KIPMALL BANGI!</div></Paper></Pop>
      </Row>
    </At>
    <At at={3.4} to={5.7}>
      <Row y={1040} gap={30}>
        <Pop rot={-2}><Paper seed="t3"><div style={{ fontSize: 56 }}>ATAU KORANG BOLEH<br />ISI FORM BIRU<br />DEKAT BAWAH!</div></Paper></Pop>
        <Pop delay={6}><FormButton /></Pop>
      </Row>
    </At>
    <At at={5.7} to={9.0}>
      <AbsoluteFill style={{ background: "rgba(5,5,8,.62)" }} />
      <Row y={190} gap={22}>
        <Pop>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <Logo file="lgsubscribe" w={660} />
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, letterSpacing: 8, color: "#fff" }}>KIPMALL BANGI</div>
          </div>
        </Pop>
        <Pop delay={4}><div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 56, color: "#fff", textAlign: "center", lineHeight: 1.15, marginTop: 14 }}>BLACK GLASS<br />MULTI DOOR 580L</div></Pop>
        <Pop delay={8}>
          <Paper seed="e2" pad="28px 52px">
            <div style={{ fontSize: 48 }}>SERENDAH</div>
            <div style={{ fontSize: 176, color: C.lg, letterSpacing: -5 }}>RM95</div>
            <div style={{ fontSize: 58 }}>SEBULAN</div>
          </Paper>
        </Pop>
        <Pop delay={12}><Chip size={33}>RM95 · 7 TAHUN   |   RM115 · 5 TAHUN</Chip></Pop>
        <Pop delay={16} rot={-2}><Paper seed="e3" bg={C.silver}><div style={{ fontSize: 50 }}>JOM DAPATKAN SEKARANG!</div></Paper></Pop>
      </Row>
      <Row y={1650}><Pop delay={22}><Logo file="pioneer" w={280} /></Pop></Row>
      <Row y={1385} gap={12}>
        <Pop delay={18}><Chip bg={C.lg} size={34}>JOM WALK IN KE KIPMALL BANGI ATAU</Chip></Pop>
        <Pop delay={20}><FormButton /></Pop>
      </Row>
    </At>
  </AbsoluteFill>
);
