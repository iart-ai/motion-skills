import React from "react";
import { AbsoluteFill, Composition, Img, OffthreadVideo, Sequence, getStaticFiles, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, DUR, FONT, FPS, H, W, WORDS, at, back, eo, f, ip } from "./lib";

// Every cue hangs off a spoken phrase (see lib.at), so a re-render of the A-roll only needs a new timing.json.
const K = {
  ramai: at("Ramai tersalah"),
  cash: at("Kalau beli cash"), c1: at("duit besar"), c2: at("satu hingga dua"), c3: at("Lepas tu"),
  sub: at("Kalau ambil LG"), s1: at("tak ada bayaran"), s2: at("Bayar bulanan je"), s3: at("Waranti lima"), s4: at("Servis penyelenggaraan"),
  own: at("Bila habis kontrak"), milik: at("jadi milik awak"),
  prod: at("Ada untuk"),
  items: ["peti sejuk", "mesin basuh", "aircond", "penapis air", "penapis udara", "TV"].map((p) => at(p)),
  verdict: at("Jadi mana"), win: at("LG Subscribe memang"),
  cta: at("Datang LG"), follow: at("Follow"), share: at("share"), like: at("like"),
};
const END = DUR;
const PANELS: [number, number][] = [[K.cash, K.own], [K.prod, END]]; // captions step aside while a card carries the words

const useT = () => useCurrentFrame() / FPS;

/* ---------- building blocks ---------- */
const Panel: React.FC<{ from: number; to: number; top?: number; bg?: string; children: React.ReactNode }> = ({ from, to, top = 1010, bg = "rgba(255,255,255,0.97)", children }) => {
  const t = useT();
  if (t < from - 0.05 || t > to + 0.4) return null;
  const k = ip(t, [from, from + 0.35], [0, 1], eo) * ip(t, [to, to + 0.3], [1, 0]);
  return (
    <div style={{ position: "absolute", left: 56, right: 56, top, transform: `translateY(${(1 - k) * 140}px) scale(${0.96 + 0.04 * k})`, opacity: k,
      background: bg, borderRadius: 40, padding: "36px 40px", boxShadow: "0 24px 60px rgba(0,0,0,0.35)", fontFamily: FONT }}>
      {children}
    </div>
  );
};

const Header: React.FC<{ label: string; color: string; sub?: string }> = ({ label, color, sub }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 22 }}>
    <div style={{ background: color, color: "#fff", fontWeight: 900, fontSize: 52, padding: "8px 26px", borderRadius: 18, letterSpacing: 1 }}>{label}</div>
    {sub && <div style={{ fontSize: 34, fontWeight: 700, color: C.slate }}>{sub}</div>}
  </div>
);

const Bullet: React.FC<{ t0: number; good: boolean; text: React.ReactNode }> = ({ t0, good, text }) => {
  const t = useT();
  const k = ip(t, [t0, t0 + 0.3], [0, 1], back);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, margin: "14px 0", opacity: Math.min(1, k * 2), transform: `translateX(${(1 - k) * -60}px)` }}>
      <div style={{ width: 66, height: 66, flex: "0 0 66px", borderRadius: 33, background: good ? C.green : C.red, color: "#fff", fontSize: 44, fontWeight: 900,
        display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${k})` }}>{good ? "✓" : "✕"}</div>
      <div style={{ fontSize: 46, fontWeight: 800, color: C.ink, lineHeight: 1.15 }}>{text}</div>
    </div>
  );
};

const Fine: React.FC = () => (
  <div style={{ marginTop: 16, fontSize: 22, color: "#6b7280", fontWeight: 600 }}>*Tertakluk terma &amp; syarat LG. Sumber: lg.com/my/lg-subscribe</div>
);

/* ---------- scenes ---------- */
const Hook: React.FC = () => {
  const t = useT();
  if (t > K.cash + 0.3) return null;
  const out = ip(t, [K.cash - 0.1, K.cash + 0.25], [1, 0]);
  const a = ip(t, [0.15, 0.5], [0, 1], back), b = ip(t, [0.55, 0.9], [0, 1], back), vs = ip(t, [0.9, 1.15], [0, 1], back);
  const st = ip(t, [K.ramai, K.ramai + 0.22], [0, 1], back);
  const pill = (txt: string, bg: string, k: number, dir: number): React.CSSProperties => ({
    background: bg, color: "#fff", fontSize: 92, fontWeight: 900, padding: "14px 40px", borderRadius: 28, transform: `translateX(${(1 - k) * dir * 300}px) rotate(${dir * -3}deg)`, opacity: k, boxShadow: "0 16px 40px rgba(0,0,0,0.35)" });
  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: out }}>
      <div style={{ position: "absolute", top: 170, width: "100%", display: "flex", justifyContent: "center", alignItems: "center", gap: 26 }}>
        <div style={pill("CASH", C.slate, a, -1)}>CASH</div>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.gold, transform: `scale(${vs})`, textShadow: "0 4px 16px rgba(0,0,0,0.6)" }}>VS</div>
        <div style={pill("ANSURAN", C.lg, b, 1)}>ANSURAN</div>
      </div>
      <div style={{ position: "absolute", top: 330, width: "100%", textAlign: "center", opacity: Math.min(1, st * 2) }}>
        <span style={{ display: "inline-block", background: C.gold, color: C.ink, fontSize: 54, fontWeight: 900, padding: "10px 30px", borderRadius: 16, transform: `scale(${0.6 + 0.4 * st}) rotate(-2deg)` }}>Ramai tersalah pilih!</span>
      </div>
    </AbsoluteFill>
  );
};

const Cash: React.FC = () => (
  <Panel from={K.cash} to={K.sub - 0.15}>
    <Header label="BELI CASH" color={C.slate} />
    <Bullet t0={K.c1} good={false} text="Bayar penuh sekali gus" />
    <Bullet t0={K.c2} good={false} text="Waranti 1 hingga 2 tahun" />
    <Bullet t0={K.c3} good={false} text="Servis & rosak: tanggung sendiri" />
  </Panel>
);

const Subscribe: React.FC = () => (
  <Panel from={K.sub} to={K.own - 0.15}>
    <Header label="LG SUBSCRIBE" color={C.lg} sub="ansuran bulanan" />
    <Bullet t0={K.s1} good text="Tiada bayaran pendahuluan" />
    <Bullet t0={K.s2} good text="Bayar bulanan je" />
    <Bullet t0={K.s3} good text={<>Waranti <span style={{ color: C.lg }}>5 atau 7 tahun</span>*</>} />
    <Bullet t0={K.s4} good text="Servis + tukar barang guna habis" />
    <Fine />
  </Panel>
);

const Own: React.FC = () => {
  const t = useT();
  if (t < K.own - 0.05 || t > K.prod + 0.3) return null;
  const k = ip(t, [K.own, K.own + 0.3], [0, 1], eo) * ip(t, [K.prod - 0.1, K.prod + 0.2], [1, 0]);
  const s = ip(t, [K.milik, K.milik + 0.18], [2.2, 1], eo);
  const so = ip(t, [K.milik, K.milik + 0.1], [0, 1]);
  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: k }}>
      <div style={{ position: "absolute", top: 160, width: "100%", textAlign: "center" }}>
        <span style={{ background: "rgba(17,19,24,0.85)", color: "#fff", fontSize: 50, fontWeight: 800, padding: "12px 30px", borderRadius: 18 }}>Habis kontrak</span>
      </div>
      <div style={{ position: "absolute", top: 270, width: "100%", textAlign: "center", opacity: so }}>
        <span style={{ display: "inline-block", border: `10px solid ${C.green}`, color: C.green, background: "rgba(255,255,255,0.92)", fontSize: 110, fontWeight: 900,
          padding: "6px 40px", borderRadius: 26, transform: `scale(${s}) rotate(-6deg)` }}>MILIK AWAK</span>
      </div>
    </AbsoluteFill>
  );
};

const PRODUCTS: [string, string][] = [["fridge", "Peti sejuk"], ["washer", "Mesin basuh"], ["ac", "Aircond"], ["water", "Penapis air"], ["air", "Penapis udara"], ["tv", "TV"]];
const Products: React.FC = () => {
  const t = useT();
  return (
    <Panel from={K.prod} to={K.verdict - 0.15} top={930} bg="rgba(255,255,255,0.98)">
      <Header label="ADA UNTUK" color={C.lg} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>
        {PRODUCTS.map(([img, name], i) => {
          const k = ip(t, [K.items[i], K.items[i] + 0.3], [0, 1], back);
          return (
            <div key={img} style={{ opacity: Math.min(1, k * 2), transform: `scale(${0.5 + 0.5 * k})`, textAlign: "center" }}>
              <div style={{ height: 250, borderRadius: 24, background: "#f3f4f6", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                <Img src={staticFile(`img/${img}.jpg`)} style={{ maxWidth: "92%", maxHeight: "92%", objectFit: "contain", mixBlendMode: "multiply" }} />
              </div>
              <div style={{ fontSize: 32, fontWeight: 800, color: C.ink, marginTop: 10 }}>{name}</div>
            </div>
          );
        })}
      </div>
    </Panel>
  );
};

const ROWS: [string, string, string][] = [["Bayar awal", "Penuh", "RM0"], ["Waranti", "1–2 thn", "5–7 thn*"], ["Servis", "Sendiri", "Termasuk"], ["Jadi milik", "Terus", "Habis kontrak"]];
const Verdict: React.FC = () => {
  const t = useT();
  const win = ip(t, [K.win, K.win + 0.35], [0, 1], back);
  const cell: React.CSSProperties = { fontSize: 38, fontWeight: 800, padding: "14px 10px", textAlign: "center" };
  return (
    <Panel from={K.verdict} to={K.cta - 0.15} top={960}>
      <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr 1.25fr", alignItems: "center", position: "relative" }}>
        <div />
        <div style={{ ...cell, color: C.slate, fontWeight: 900 }}>CASH</div>
        <div style={{ ...cell, color: "#fff", background: C.lg, borderRadius: "18px 18px 0 0", fontWeight: 900, transform: `scale(${1 + 0.06 * win})` }}>
          LG SUBSCRIBE {win > 0.5 ? "👑" : ""}
        </div>
        {ROWS.map(([lab, a, b], i) => {
          const k = ip(t, [K.verdict + 0.25 + i * 0.4, K.verdict + 0.55 + i * 0.4], [0, 1], eo);
          return (
            <React.Fragment key={lab}>
              <div style={{ ...cell, textAlign: "left", color: C.slate, opacity: k, fontSize: 34 }}>{lab}</div>
              <div style={{ ...cell, color: C.ink, opacity: k }}>{a}</div>
              <div style={{ ...cell, color: C.lg, opacity: k, background: `rgba(165,0,52,${0.06 + 0.1 * win})` }}>{b}</div>
            </React.Fragment>
          );
        })}
      </div>
      <div style={{ marginTop: 18, textAlign: "center", fontSize: 44, fontWeight: 900, color: C.green, opacity: win, transform: `scale(${0.7 + 0.3 * win})` }}>Paling berbaloi: LG Subscribe ✓</div>
      <Fine />
    </Panel>
  );
};

const Cta: React.FC = () => {
  const t = useT();
  const pill = (txt: string, t0: number) => {
    const k = ip(t, [t0, t0 + 0.25], [0, 1], back);
    return <div key={txt} style={{ background: C.lg, color: "#fff", fontSize: 42, fontWeight: 900, padding: "12px 30px", borderRadius: 40, transform: `scale(${k})`, opacity: Math.min(1, k * 2) }}>{txt}</div>;
  };
  return (
    <Panel from={K.cta} to={END + 1} top={980}>
      <div style={{ display: "flex", gap: 26, alignItems: "center" }}>
        <Img src={staticFile("img/kedai.jpg")} style={{ width: 330, height: 248, objectFit: "cover", borderRadius: 22 }} />
        <div>
          <Img src={staticFile("img/logo.jpg")} style={{ width: 300, mixBlendMode: "multiply" }} />
          <div style={{ fontSize: 50, fontWeight: 900, color: C.ink, lineHeight: 1.1, marginTop: 8 }}>Kipmall Bangi</div>
          <div style={{ fontSize: 32, fontWeight: 700, color: C.slate, marginTop: 6 }}>Datang, tengok sendiri</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 18, justifyContent: "center", marginTop: 26 }}>
        {pill("Follow", K.follow)}{pill("Share", K.share)}{pill("Like ♥", K.like)}
      </div>
    </Panel>
  );
};

/* ---------- captions: 1–3 word groups, current word in gold ---------- */
const GROUPS = (() => {
  const g: number[][] = []; let cur: number[] = [];
  WORDS.forEach((w, i) => {
    cur.push(i);
    if (cur.length === 3 || /[.,?!]$/.test(w.w) || (WORDS[i + 1] && WORDS[i + 1].s - w.e > 0.25)) { g.push(cur); cur = []; }
  });
  if (cur.length) g.push(cur);
  return g;
})();
const Captions: React.FC = () => {
  const t = useT();
  if (PANELS.some(([a, b]) => t >= a - 0.1 && t < b)) return null;
  const grp = GROUPS.find((g) => t >= WORDS[g[0]].s - 0.05 && t < WORDS[g[g.length - 1]].e + 0.15);
  if (!grp) return null;
  const k = ip(t, [WORDS[grp[0]].s - 0.05, WORDS[grp[0]].s + 0.08], [0.85, 1], eo);
  return (
    <div style={{ position: "absolute", top: 1380, width: "100%", textAlign: "center", fontFamily: FONT, transform: `scale(${k})` }}>
      {grp.map((i) => {
        const on = t >= WORDS[i].s && t < WORDS[i].e + 0.1;
        return (
          <span key={i} style={{ fontSize: 76, fontWeight: 900, margin: "0 12px", color: on ? C.gold : "#fff", textTransform: "uppercase",
            WebkitTextStroke: "3px #000", paintOrder: "stroke fill", textShadow: "0 6px 18px rgba(0,0,0,0.55)" }}>{WORDS[i].w.replace(/[.,?!]$/, "")}</span>
        );
      })}
    </div>
  );
};

/* ---------- sound ---------- */
const SFX: [number, string, number][] = [
  [0.15, "whoosh", 0.5], [0.55, "whoosh", 0.5], [0.9, "thump", 0.8], [K.ramai, "pop", 0.6],
  [K.cash, "whoosh", 0.55], [K.c1, "cash", 0.55], [K.c2, "buzz", 0.35], [K.c3, "buzz", 0.35],
  [K.sub, "whoosh", 0.55], [K.s1, "pop", 0.55], [K.s2, "pop", 0.55], [K.s3, "pop", 0.55], [K.s4, "pop", 0.55],
  [K.milik, "stamp", 0.9], [K.prod, "whoosh", 0.55], ...K.items.map((x): [number, string, number] => [x, "pop", 0.45]),
  [K.verdict, "whoosh", 0.55], [K.win, "ding", 0.6], [K.cta, "whoosh", 0.55], [K.follow, "pop", 0.5], [K.share, "pop", 0.5], [K.like, "ding", 0.45],
];

const AROLL = "video/aroll.mp4";
const hasAroll = () => getStaticFiles().some((s) => s.name === AROLL);

export const Film: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {hasAroll()
      ? <OffthreadVideo src={staticFile(AROLL)} style={{ width: W, height: H, objectFit: "cover" }} />
      : <AbsoluteFill style={{ background: "linear-gradient(#3a3f4b,#15171c)", color: "#888", fontSize: 60, fontFamily: FONT, alignItems: "center", justifyContent: "center" }}>A-ROLL</AbsoluteFill>}
    <Hook /><Cash /><Subscribe /><Own /><Products /><Verdict /><Cta /><Captions />
    <Audio src={staticFile("audio/music.wav")} volume={0.1} />
    {SFX.map(([t, n, v], i) => (
      <Sequence key={i} from={Math.max(0, f(t))} name={`sfx-${n}`}><Audio src={staticFile(`audio/${n}.wav`)} volume={v} /></Sequence>
    ))}
  </AbsoluteFill>
);

export const Root: React.FC = () => (
  <Composition id="CashVsAnsuran" component={Film} width={W} height={H} fps={FPS} durationInFrames={Math.ceil(END * FPS)} />
);
