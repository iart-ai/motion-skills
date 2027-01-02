import React from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame } from "remotion";
import { At, Clip, F, FPS, ip, Paper, Pop } from "../ui";
import { Apple, Arrow, Backdrop, beatOf, BIG, Carrot, Chill, Confetti, Cut, Drop, Fat, Fish, Header, Host, Impact, K, Logo, Milk, Pin, Price, Shirt, Sock, Swirl, Torn, Usp, Wa } from "./parts";

const Mid: React.FC<{ y: number; children: React.ReactNode }> = ({ y, children }) => <div style={{ position: "absolute", top: y, left: 0, width: 1080, display: "flex", flexDirection: "column", alignItems: "center" }}>{children}</div>;
/** The opening sheet is already ripped on frame 1 and flies apart. */
const RipOpen: React.FC = () => {
  const f = useCurrentFrame(), p = ip(f, [2, 22], [0, 1]);
  const zig = Array.from({ length: 30 }, (_, i) => [540 + (random(`z${i}`) - 0.5) * 120, (i / 29) * 1400] as const);
  const half = (side: -1 | 1) => {
    const pts = (o: number) => `polygon(${[...zig.map(([x, y]) => `${x + side * o}px ${y}px`), side < 0 ? "-100px 1400px, -100px 0px" : "1180px 1400px, 1180px 0px"].join(",")})`;
    return <div style={{ position: "absolute", inset: 0, translate: `${side * (330 + p * 620)}px ${p * 60}px`, rotate: `${side * (3 + p * 16)}deg`, filter: "drop-shadow(0 10px 18px rgba(40,10,0,.6))" }}>
      <div style={{ position: "absolute", inset: 0, background: "#fffaf0", clipPath: pts(0) }} /><div style={{ position: "absolute", inset: 0, background: K.red, clipPath: pts(26) }} /></div>;
  };
  return <>{half(-1)}{half(1)}</>;
};
/** RM38 that falls from filling the screen to its place. */
const Slam: React.FC<{ size: number; children: React.ReactNode; color?: string; rim?: string }> = ({ size, children, color, rim }) => {
  const f = useCurrentFrame(), s = spring({ frame: f, fps: FPS, config: { damping: 12, stiffness: 210, mass: 0.7 } });
  return <div style={{ scale: String(3.2 - 2.2 * s), rotate: `${-4 + (1 - s) * -10}deg`, opacity: ip(f, [0, 2], [0, 1]) }}><Fat size={size} color={color} rim={rim}>{children}</Fat></div>;
};

// ---------- 1. HOOK ----------
export const S1: React.FC = () => {
  const b = beatOf("s1"), end = 5.85, t = b("tiga"), rm = b("rm38");
  return (
    <AbsoluteFill><Impact at={rm}>
      <Backdrop bg={K.yellow} ray="#ffe07a" cy={760} />
      <Host pose={4} at={0} to={t} x={150} w={760} lead={9} />
      <At at={t} to={rm}>
        <Torn n="wd518" seed="h1" x={24} y={440} w={340} h={820} sx={560} sy={900} z={0.95} trim={7.6} rot={-3} enter="down" len={1.3} />
        <At at={0.19} to={9}><Torn n="b257" seed="h2" x={370} y={420} w={340} h={820} sx={560} sy={1000} z={0.55} trim={7.8} rot={1.5} enter="up" len={1.3} /></At>
        <At at={0.38} to={9}><Torn n="wt1410" seed="h3" x={716} y={440} w={340} h={820} sx={560} sy={900} z={1} trim={9.5} rot={3} enter="down" len={1.3} /></At>
      </At>
      <Host pose={2} at={t} to={rm} x={310} w={440} />
      <At at={rm} to={end}>
        <Cut n="wd518" x={50} y={610} h={540} rot={-5} enter="left" halo={K.red} />
        <Cut n="wt1410" x={740} y={590} h={700} rot={4} enter="right" halo={K.red} />
        <Cut n="b257" x={305} y={615} h={720} enter="up" delay={2} halo={K.red} />
      </At>
      <At at={0} to={0.6}><RipOpen /></At>
      {/* negative delays: the hook is readable on frame 1, which is also the cover */}
      <At at={0} to={rm}><Mid y={130}><Pop rot={-3} delay={-14}><Fat size={170}>WEH!</Fat></Pop></Mid></At>
      <At at={0} to={rm}><Mid y={288}><Pop rot={1} delay={-14}><Paper seed="hk" bg={K.brown} color="#fff" pad="20px 34px"><div style={{ fontFamily: BIG, fontWeight: 400, fontSize: 74 }}><span style={{ color: K.yellow }}>TIGA PRODUK</span> LG SEKALI?</div></Paper></Pop></Mid></At>
      <At at={rm} to={end}><Mid y={140}><Slam size={300}>RM38</Slam></Mid></At>
      <At at={b("sebulan")} to={end}><Mid y={430}><Pop rot={-2}><Paper seed="sj" bg={K.brown} color="#fff" pad="18px 40px"><div style={{ fontFamily: BIG, fontWeight: 400, fontSize: 92 }}>SEBULAN JE?!</div></Paper></Pop></Mid></At>
      <Host pose={4} at={rm} to={end} x={40} w={540} />
      <At at={b("lapan")} to={end}><Usp seed="l8" x={545} y={1120} size={78} bg={K.green} color="#fff" rot={-4}>8 BULAN<br />PERTAMA!</Usp></At>
    </Impact></AbsoluteFill>
  );
};

// ---------- 2. WATER PURIFIER ----------
export const S2: React.FC = () => {
  const b = beatOf("s2"), end = 8.7, m = b("model"), d = b("design"), p = b("pilihan"), z = b("semua"), r = b("price");
  return (
    <AbsoluteFill><Impact at={r} power={0.7}>
      <Backdrop bg="#bfe6f7" ray="#e3f6ff" cy={760} />
      <At at={0} to={m}><Cut n="wd518" x={110} y={370} h={960} rot={-4} enter="left" halo={K.blue} /><Drop x={60} y={420} w={110} rot={-12} /><Drop x={540} y={500} w={150} rot={10} /><Drop x={520} y={980} w={90} rot={-8} c="#7cc8f5" /></At>
      <Clip n="wd518" at={m} to={d} trim={0.7} rate={0.95} dy={-170} zoom={[1.25, 1.4]} origin="62% 45%" />
      <At at={b(2.4)} to={d}><Usp seed="u4" x={520} y={380} size={64} bg={K.blue} color="#fff" rot={3}>4-STAGE<br />ALL-PURI FILTER</Usp></At>
      <At at={d} to={p}><Torn n="wd518" seed="t2" x={40} y={350} w={660} h={980} sx={540} sy={930} z={0.98} trim={3.1} rate={1.5} rot={-2} enter="left" len={1.4} /></At>
      <At at={b(4.25)} to={p}><Usp seed="u1" x={590} y={430} size={74} bg={K.yellow} rot={4}>TANKLESS<br />DESIGN</Usp></At>
      <Clip n="wd518" at={p} to={z} trim={7.4} rate={0.9} dy={-215} zoom={[1.75, 1.9]} origin="50% 40%" />
      <At at={b("panas")} to={z}><Usp seed="p1" x={50} y={820} size={68} bg={K.red} color="#fff" rot={-4}>AIR PANAS</Usp></At>
      <At at={b("suhu")} to={z}><Usp seed="p2" x={90} y={960} size={68} bg={K.yellow} rot={2}>SUHU BILIK</Usp></At>
      <At at={b("sejuk")} to={z}><Usp seed="p3" x={50} y={1100} size={68} bg={K.blue} color="#fff" rot={-3}>SEJUK</Usp></At>
      <At at={z} to={end}>
        <Cut n="wd518" x={70} y={380} h={940} rot={-3} enter="up" halo={K.blue} />
        <Drop x={30} y={400} w={100} rot={-10} /><Drop x={470} y={1160} w={120} rot={12} />
      </At>
      <At at={b(8.55)} to={end}><Usp seed="u5" x={500} y={355} size={50} rot={-2}>AUTO STERILIZATION</Usp></At>
      <At at={b(8.9)} to={end}><Usp seed="tq" x={640} y={450} size={56} bg={K.brown} color="#fff" rot={3}>LG THINQ</Usp></At>
      <At at={r} to={end}><Price x={480} y={505} size={390} rm={8} /></At>
      <Host pose={4} at={0} to={m} x={470} w={600} from="right" />
      <Host pose={3} at={m} to={d} x={20} w={360} from="left" />
      <Host pose={2} at={d} to={p} x={560} w={500} from="right" />
      <Host pose={4} at={p} to={z} x={500} w={540} from="right" />
      <Host pose={3} at={z} to={end} x={640} w={290} />
      <Header n={1} top="LG PURICARE" main="WD518AN" bg={K.blue} />
    </Impact></AbsoluteFill>
  );
};

// ---------- 3. FRIDGE ----------
export const S3: React.FC = () => {
  const b = beatOf("s3"), end = 8.2, sd = b("side"), ru = b("ruang"), te = b("tekno"), un = b("untuk"), r = b("price");
  return (
    <AbsoluteFill><Impact at={r} power={0.7}>
      <Backdrop bg={K.cream} ray="#ffe3a6" cy={760} />
      <At at={0} to={sd}><Cut n="b257" x={40} y={365} h={985} rot={-2} enter="left" halo={K.yellow} /></At>
      <Clip n="b257" at={sd} to={ru} trim={4.1} rate={1.7} dy={-40} zoom={[1.02, 1.08]} origin="50% 30%" />
      <Clip n="b257" at={ru} to={te} trim={7.75} rate={0.9} dy={-60} zoom={[1.02, 1.22]} origin="50% 42%" />
      <At at={b(3.5)} to={te}><Apple x={60} y={400} w={150} rot={-10} /><Carrot x={850} y={430} w={160} rot={8} /><Usp seed="f1" x={280} y={370} size={70} bg={K.brown} color="#fff" rot={-2}>SPACIOUS STORAGE</Usp></At>
      <At at={b("luas")} to={te}><Milk x={60} y={640} w={150} rot={6} /><Fish x={830} y={690} w={170} rot={-8} /><Usp seed="f2" x={80} y={900} size={110} bg={K.yellow} rot={-4}>665L*<div style={{ fontSize: 48 }}>CAPACITY</div></Usp></At>
      <Clip n="b257" at={te} to={un} trim={8.6} rate={0.6} dy={-120} zoom={[1.5, 1.62]} origin="50% 42%" />
      <At at={te} to={un}><Chill x={330} y={420} h={560} /><Chill x={780} y={420} h={560} /></At>
      <At at={b("sejuk")} to={un}><Usp seed="f3" x={60} y={390} size={66} bg={K.blue} color="#fff" rot={-3}>LINEAR COOLING</Usp></At>
      <At at={b(5.5)} to={un}><Usp seed="f4" x={440} y={540} size={66} rot={3}>MULTI AIR FLOW</Usp></At>
      <Clip n="b257" at={un} to={r} trim={0.2} rate={1} dy={-60} zoom={[1.5, 1.75]} origin="72% 40%" />
      <At at={b(6.5)} to={r}><Usp seed="f5" x={60} y={380} size={66} bg={K.red} color="#fff" rot={-2}>SMART INVERTER<br />COMPRESSOR</Usp></At>
      <At at={r} to={end}><Cut n="b257" x={30} y={365} h={980} rot={-2} enter="left" halo={K.yellow} /><Price x={520} y={360} size={470} rm={10} /></At>
      <Host pose={2} at={0} to={sd} x={560} w={500} from="right" />
      <Host pose={3} at={sd} to={ru} x={700} w={330} from="right" />
      <Host pose={4} at={ru} to={te} x={510} w={520} from="right" />
      <Host pose={3} at={te} to={un} x={30} w={370} from="left" />
      <Host pose={4} at={un} to={r} x={30} w={520} from="left" />
      <Host pose={2} at={r} to={end} x={590} w={385} />
      <Header n={2} top="LG SIDE-BY-SIDE" main="B257 665L*" bg={K.brown} />
    </Impact></AbsoluteFill>
  );
};

// ---------- 4. WASHER TOWER ----------
export const S4: React.FC = () => {
  const b = beatOf("s4"), end = 8.4, tw = b("tower"), ba = b("basuh"), ke = b("kering"), du = b("dua"), re = b("reka"), r = b("price");
  const split = du;
  return (
    <AbsoluteFill><Impact at={r} power={0.7}>
      <Backdrop bg={K.yellow} ray="#ffe07a" cy={760} />
      <At at={0} to={tw}><Cut n="wt1410" x={90} y={365} h={980} rot={-3} enter="right" halo={K.red} /></At>
      {/* y 0-268 of this clip holds the old RM23 tag: it stays under the header */}
      <Clip n="wt1410" at={tw} to={ba} trim={0.4} dy={0} zoom={[1, 1.03]} origin="50% 0%" />
      {/* split screen: washing, then drying */}
      <At at={ba} to={split}>
        <At at={0} to={ke - ba}>
          <Torn n="wt1410" seed="w0" x={30} y={345} w={1020} h={985} sx={650} sy={980} z={1} z2={1.18} trim={17.9} rate={0.7} rot={-1} enter="left" len={1.3} />
          <At at={0.25} to={9}><Swirl cx={610} cy={830} r={250} color="#39a9f0" /></At>
        </At>
        <At at={ke - ba} to={9}>
          <Torn n="wt1410" seed="w1" x={30} y={345} w={1020} h={500} sx={600} sy={920} z={1} trim={18.9} rate={0.6} enter="up" len={1.5} />
          <Swirl cx={570} cy={600} r={185} color="#39a9f0" />
        </At>
        <Shirt x={60} y={380} w={130} rot={-14} c={K.blue} /><Sock x={80} y={640} w={120} rot={10} />
      </At>
      <At at={b("kg14")} to={split}><Usp seed="g14" x={690} y={400} size={118} bg={K.blue} color="#fff" rot={4}>14KG<div style={{ fontSize: 58 }}>WASH</div></Usp></At>
      <At at={ke} to={split}>
        <Torn n="wt1410" seed="w2" x={30} y={845} w={1020} h={490} sx={545} sy={690} z={1} trim={13.7} rate={0.4} rot={1} enter="right" len={1.5} />
        <Swirl cx={560} cy={1085} r={170} color={K.red} dir={-1} />
      </At>
      <At at={b("kg10")} to={split}><Usp seed="g10" x={690} y={890} size={118} bg={K.red} color="#fff" rot={-4}>10KG<div style={{ fontSize: 58 }}>DRY</div></Usp></At>
      <Clip n="wt1410" at={du} to={re} trim={16.8} rate={0.75} dy={-60} zoom={[1, 1.08]} origin="50% 40%" />
      <At at={b(6.25)} to={re}><Usp seed="w3" x={60} y={380} size={66} bg={K.brown} color="#fff" rot={-3}>AI DIRECT DRIVE</Usp></At>
      <At at={b(6.55)} to={re}><Usp seed="w4" x={400} y={510} size={66} bg={K.white} rot={3}>TURBOWASH 360</Usp></At>
      <Clip n="wt1410" at={re} to={r} trim={12.9} rate={0.9} dy={-80} zoom={[1, 1.1]} origin="50% 40%" />
      <At at={b(7.85)} to={r}><Usp seed="w5" x={60} y={380} size={66} bg={K.red} color="#fff" rot={-2}>DUAL INVERTER<br />HEAT PUMP</Usp></At>
      <At at={r} to={end}><Cut n="wt1410" x={60} y={365} h={980} rot={-3} enter="right" halo={K.red} /><Price x={470} y={480} size={430} rm={20} /></At>
      <At at={b(9.4)} to={end}><Usp seed="w6" x={620} y={365} size={62} bg={K.brown} color="#fff" rot={3}>LG THINQ</Usp></At>
      <Host pose={4} at={0} to={tw} x={470} w={600} from="right" />
      <Host pose={2} at={tw} to={ba} x={560} w={500} from="right" />
      <Host pose={3} at={ba} to={split} x={30} w={330} from="left" />
      <Host pose={4} at={du} to={re} x={460} w={560} from="right" />
      <Host pose={2} at={re} to={r} x={40} w={460} from="left" />
      <Host pose={2} at={r} to={end} x={590} w={380} />
      <Header n={3} top="LG WASHER TOWER" main="WT14/10KG" bg={K.red} />
    </Impact></AbsoluteFill>
  );
};

// ---------- 5. COMBO REVEAL ----------
const Plus: React.FC<{ x: number; y: number; delay: number }> = ({ x, y, delay }) => (
  <div style={{ position: "absolute", left: x, top: y }}><Pop delay={delay} rot={8}><div style={{ width: 84, height: 84, borderRadius: "50%", background: K.red, border: "8px solid #fff", color: "#fff", fontFamily: BIG, fontSize: 84, lineHeight: "62px", textAlign: "center", boxSizing: "border-box", boxShadow: "0 8px 12px rgba(40,10,0,.45)" }}>+</div></Pop></div>
);
const Tag: React.FC<{ x: number; y: number; rm: number; delay: number; rot: number }> = ({ x, y, rm, delay, rot }) => (
  <div style={{ position: "absolute", left: x, top: y }}><Pop delay={delay} rot={rot}><Paper seed={`tag${rm}`} bg={K.red} color="#fff" pad="14px 26px 16px"><div style={{ fontFamily: BIG, fontWeight: 400, fontSize: 82, lineHeight: 0.95 }}>RM{rm}<div style={{ fontSize: 34, color: K.yellow }}>SEBULAN</div></div></Paper></Pop></div>
);
export const S5: React.FC = () => {
  const b = beatOf("s5"), end = 6.4, rm = b("rm38"), pl = b("plus"), oh = b("ohsem"), hop = F(b("tiga"));
  const f = useCurrentFrame();
  return (
    <AbsoluteFill><Impact at={rm} power={1.5}>
      <Backdrop bg={K.cream} ray="#ffd98a" cy={640} />
      <AbsoluteFill style={{ scale: String(interpolate(f, [0, F(end)], [1, 1.035])), transformOrigin: "50% 40%" }}>
        {/* round paper stage, as on the poster */}
        <div style={{ position: "absolute", left: 40, top: 850, width: 1000, height: 150, borderRadius: "50%", background: "#e9b97c", boxShadow: "0 46px 0 #c98f4f, 0 70px 26px rgba(40,10,0,.4)" }} />
        <Cut n="wd518" x={75} y={470} h={470} enter="left" bump={hop} />
        <At at={0.3} to={end}><Cut n="b257" x={322} y={330} h={625} enter="down" bump={hop - F(0.3) + 3} /></At>
        <At at={0.6} to={end}><Cut n="wt1410" x={735} y={335} h={620} enter="right" bump={hop - F(0.6) + 6} /></At>
        <At at={pl} to={end}><Tag x={45} y={665} rm={8} delay={0} rot={-4} /><Plus x={262} y={690} delay={3} /><Tag x={385} y={665} rm={10} delay={5} rot={2} /><Plus x={648} y={690} delay={8} /><Tag x={745} y={665} rm={20} delay={10} rot={-2} /></At>
      </AbsoluteFill>
      <At at={0} to={oh}><Mid y={140}><Pop rot={-2}><Paper seed="cmb" bg={K.brown} color="#fff" pad="24px 46px"><div style={{ fontFamily: BIG, fontWeight: 400, fontSize: 104 }}>COMBO <span style={{ color: K.yellow }}>3</span> PRODUK</div></Paper></Pop></Mid></At>
      <At at={oh} to={end}><Mid y={120}><Slam size={170}>OHSEM!</Slam></Mid></At>
      <Host pose={4} at={b("host")} to={rm} x={20} w={470} from="left" />
      <Host pose={2} at={rm} to={end} x={10} w={385} from="left" />
      <At at={rm} to={end}><div style={{ position: "absolute", left: 385, top: 885, width: 570, display: "flex", justifyContent: "center" }}><Slam size={320}><span style={{ fontSize: "58%" }}>RM</span>38</Slam></div></At>
      <At at={rm + 0.25} to={end}><Usp seed="tot" x={385} y={885} size={52} bg={K.yellow} rot={-6}>TOTAL</Usp></At>
      <At at={b("sebulan")} to={end}><Usp seed="bln" x={700} y={1120} size={66} bg={K.brown} color="#fff" rot={-4}>/BULAN</Usp></At>
      <At at={b("lapan")} to={end}><Usp seed="l8b" x={375} y={1222} size={62} bg={K.green} color="#fff" rot={-1}>8 BULAN PERTAMA!</Usp></At>
      <At at={rm} to={rm + 1.4}><Confetti cx={680} cy={1080} /></At>
      <At at={oh} to={end}><Confetti cx={540} cy={260} /></At>
    </Impact></AbsoluteFill>
  );
};

// ---------- 6. BENEFITS + CTA ----------
export const S6: React.FC = () => {
  const b = beatOf("s6"), end = 9.45, tu = b("tunggu"), wa = b("wa"), wk = b("walk"), kip = b("kip");
  return (
    <AbsoluteFill><Impact at={kip} power={0.6}>
      <Backdrop bg={K.yellow} ray="#ffe07a" cy={700} />
      <At at={0} to={tu}><Logo x={295} y={130} w={490} /></At>
      <At at={0} to={tu}>
        <Cut n="wd518" x={60} y={370} h={460} rot={-4} enter="left" halo={K.red} />
        <Cut n="wt1410" x={770} y={320} h={560} rot={4} enter="right" halo={K.red} />
        <Cut n="b257" x={365} y={320} h={620} enter="down" halo={K.red} delay={3} />
      </At>
      <Host pose={2} at={0} to={tu} x={245} w={590} />
      <At at={b("deposit")} to={tu}><Usp seed="z1" x={30} y={790} size={68} bg={K.red} color="#fff" rot={-4}>ZERO<br />DEPOSIT</Usp></At>
      <At at={b("hantar")} to={tu}><Usp seed="z2" x={715} y={800} size={60} rot={4}>FREE<br />DELIVERY</Usp></At>
      <At at={b("pasang")} to={tu}><Usp seed="z3" x={30} y={980} size={56} bg={K.brown} color="#fff" rot={3}>FREE<br />INSTALLATION</Usp></At>
      <At at={b("servis")} to={tu}><Usp seed="z4" x={570} y={985} size={48} bg={K.green} color="#fff" rot={-3}>FREE SERVICE/<br />MAINTENANCE*</Usp></At>
      <At at={b("waranti")} to={tu}><Usp seed="z5" x={195} y={1180} size={52} bg={K.blue} color="#fff" rot={-1}>WARRANTY MENGIKUT PELAN*</Usp></At>

      <At at={tu} to={end}>
        <Cut n="wd518" x={50} y={380} h={400} rot={-4} enter="left" halo={K.red} />
        <Cut n="b257" x={225} y={300} h={540} enter="down" halo={K.red} />
        <Cut n="wt1410" x={800} y={310} h={500} rot={4} enter="right" halo={K.red} />
      </At>
      <At at={tu} to={end}><Mid y={130}><Pop rot={-2}><Fat size={128}>NAK COMBO NI?</Fat></Pop></Mid></At>
      <Host pose={4} at={tu} to={end} x={400} w={640} from="right" />
      <At at={b(6.6)} to={end}><Price x={30} y={610} size={400} rm={38} /></At>
      <At at={wa} to={end}><Wa x={40} y={985} w={120} rot={-6} /><Usp seed="wa" x={165} y={975} size={60} bg={K.green} color="#fff" rot={-2}>WHATSAPP KAMI<br />SEKARANG!</Usp></At>
      <At at={wk} to={end}><Pin x={40} y={1165} w={120} /><Usp seed="wk" x={165} y={1140} size={50} rot={1}>ATAU WALK-IN KE<div style={{ fontSize: 54, color: K.red }}>LG SUBSCRIBE KIPMALL BANGI</div></Usp></At>
      <At at={wa} to={end}><Arrow x={690} y={930} w={190} flip rot={-20} /></At>
    </Impact></AbsoluteFill>
  );
};
