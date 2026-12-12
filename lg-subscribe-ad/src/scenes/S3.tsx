import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { BG, Cursor, Finish, K, Phone, StepTitle, cursorPos } from "../ui";
import { C, FONT, eio, eo, ev, ip, L, sec } from "../lib";

const COLS = [66, 390, 714], ROWS = [640, 1090], CW = 300, CH = 380;
type Card = { label: string; img: string; c: number; r: number };
const CARDS: Card[] = [
  { label: "Peti Sejuk", img: "fridge", c: 0, r: 0 },
  { label: "Penapis Air", img: "water", c: 1, r: 0 },
  { label: "Penyaman Udara", img: "ac", c: 2, r: 0 },
  { label: "Mesin Basuh", img: "washer", c: 0, r: 1 },
  { label: "Penapis Udara", img: "air", c: 1, r: 1 },
  { label: "TV", img: "tv", c: 2, r: 1 },
];
const ctr = (c: Card) => ({ x: COLS[c.c] + CW / 2, y: ROWS[c.r] + CH / 2 });
const T = (abs: number) => L("s3", abs);
const W = ctr(CARDS[1]);
const path: K[] = [
  { t: T(ev.hover3[0]) - 28, x: 1000, y: 1700 },
  { t: T(ev.hover3[0]), ...ctr(CARDS[3]) },
  { t: T(ev.hover3[1]), ...ctr(CARDS[0]) },
  { t: T(ev.hover3[2]), ...ctr(CARDS[2]) },
  { t: T(ev.hover3[3]), x: W.x - 30, y: W.y + 40 },
  { t: T(ev.click3) - 2, x: W.x + 10, y: W.y + 20 },
];
const CHIPS = ["Semua", "Water Purifiers", "Air Purifiers", "Styler", "Residential AC"];
export const S3: React.FC = () => {
  const f = useCurrentFrame();
  const clickF = T(ev.click3);
  const phoneS = ip(f, [0, 30], [3.2, 0.8], eo), phoneOut = ip(f, [58, 96], [0, 1], eio);
  const pos = cursorPos(path, f);
  const pick = ip(f, [clickF + 4, clickF + 48], [0, 1], eio);
  return (
    <AbsoluteFill>
      <BG a="#a50034" b="#0a57ff" />
      <StepTitle step="STEP 02" title="PILIH PRODUK KEGEMARAAN ANDA" sub="Pelbagai pilihan produk LG." at={14} out={clickF + 20} />
      <Phone x={540 - phoneOut * 900} y={1090} scale={phoneS * (1 - phoneOut * 0.15)} ry={phoneOut * 40} opacity={1 - phoneOut * 0.4}>
        <OffthreadVideo src={staticFile("video/site-recording.mp4")} muted startFrom={sec(6.5)} style={{ width: "100%", height: "100%", objectFit: "fill" }} />
      </Phone>
      {/* category chips */}
      <div style={{ position: "absolute", left: 66, right: 66, top: 530, display: "flex", gap: 14, opacity: ip(f, [60, 80], [0, 1]) * (1 - pick), fontFamily: FONT, fontWeight: 700, fontSize: 28 }}>
        {CHIPS.map((c, i) => {
          const on = i === 1 && f > T(ev.hover3[3]);
          return <div key={c} style={{ padding: "10px 22px", borderRadius: 999, whiteSpace: "nowrap", background: on ? C.red : "rgba(255,255,255,.12)", color: "#fff", border: "1px solid rgba(255,255,255,.2)", transform: `scale(${on ? 1.06 : 1})` }}>{c}</div>;
        })}
      </div>
      {CARDS.map((c, i) => {
        const pop = ip(f, [T(ev.cardpop[i]), T(ev.cardpop[i]) + 22], [0, 1], eo);
        const cc = ctr(c), d = Math.hypot(pos.x - cc.x, pos.y - cc.y), hov = ip(d, [90, 220], [1, 0]) * ip(f, [path[0].t, path[0].t + 20], [0, 1]);
        const sel = i === 1;
        const fl = Math.sin(f / 22 + i) * 8;
        const dx = sel ? (540 - cc.x) * pick : (cc.x - 540) * pick * 0.35, dy = sel ? (960 - cc.y) * pick : (cc.y > 900 ? 140 : -80) * pick;
        const sc = (0.7 + 0.3 * pop) * (1 + hov * 0.07) * (sel ? 1 + pick * 0.5 : 1 - pick * 0.15);
        return (
          <div key={c.label} style={{ position: "absolute", left: COLS[c.c], top: ROWS[c.r], width: CW, height: CH, opacity: pop * (sel ? 1 : 1 - pick * 0.85), filter: sel ? undefined : `blur(${pick * 10}px)`, transform: `perspective(1200px) translate(${dx}px,${dy + fl + (1 - pop) * 120}px) rotateY(${(1 - pop) * 40 + (pos.x - cc.x) * hov * 0.012}deg) rotateX(${(cc.y - pos.y) * hov * 0.01}deg) scale(${sc})`, borderRadius: 38, background: "linear-gradient(160deg,#fff,#eceef3)", boxShadow: `0 ${30 + hov * 30}px ${70 + hov * 40}px rgba(0,0,0,.45), 0 0 0 ${hov * 5}px ${C.red}`, overflow: "hidden", zIndex: sel ? 5 : 1 }}>
            <div style={{ position: "absolute", left: 22, top: 20, background: C.red, color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 21, padding: "6px 14px", borderRadius: 10 }}>LG Subscribe</div>
            <Img src={staticFile(`img/${c.img}.jpg`)} style={{ position: "absolute", left: 20, top: 56, width: 260, height: 260, objectFit: "contain", mixBlendMode: "multiply" }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 22, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 31, color: "#15151c" }}>{c.label}</div>
          </div>
        );
      })}
      <Cursor path={path} clicks={[clickF]} size={64} hideAfter={clickF + 30} />
      <Finish />
    </AbsoluteFill>
  );
};
