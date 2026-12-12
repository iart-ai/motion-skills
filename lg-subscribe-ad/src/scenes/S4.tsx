import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BG, Cursor, Finish, K, Phone, SCR, StepTitle, WaIcon } from "../ui";
import { C, FONT, eio, eo, ev, ip, L } from "../lib";

const T = (abs: number) => L("s4", abs);
const CARD = { x: 70, y: 450, w: 940, h: 1030 };
const BTN = { x: CARD.x + CARD.w - 48 - 160, y: CARD.y + CARD.h - 48 - 55 };
const click = T(ev.click4);
const path: K[] = [{ t: 14, x: 330, y: 1100 }, { t: click - 6, x: BTN.x + 10, y: BTN.y + 6 }, { t: click, x: BTN.x + 12, y: BTN.y + 8 }];

const PRODUCT = "LG PuriCare™ ATOM-U Water Purifier, Solid Black";
const PREFILL = `Hai Muslimin, saya berminat dengan LG Subscribe: ${PRODUCT} (WU525BS). Boleh share pelan & harga bulanan terkini?`;
type Msg = { me: boolean; text: string; at: number; typingFrom?: number };
const MSGS: Msg[] = [
  { me: true, text: PREFILL, at: T(ev.send1) },
  { me: false, text: "Baik tuan/puan! Saya bantu semak promosi dan kelayakan langganan.", at: T(ev.notif1), typingFrom: T(ev.notif1) - 28 },
  { me: true, text: "Baik, saya berminat.", at: T(ev.send2) },
  { me: false, text: "Terima kasih! Kami bantu uruskan pesanan tuan/puan.", at: T(ev.notif2), typingFrom: T(ev.notif2) - 34 },
];

const Detail: React.FC<{ f: number }> = ({ f }) => {
  const grow = ip(f, [0, 22], [0, 1], eo);
  const w = 450 + (CARD.w - 450) * grow, h = 570 + (CARD.h - 570) * grow;
  const body = ip(f, [10, 34], [0, 1]);
  return (
    <div style={{ position: "absolute", left: 540 - w / 2, top: 960 + (CARD.y + CARD.h / 2 - 960) * grow - h / 2, width: w, height: h, borderRadius: 44, background: "#fff", overflow: "hidden", boxShadow: "0 50px 140px rgba(0,0,0,.6)", fontFamily: FONT, color: "#17171d" }}>
      <div style={{ position: "absolute", left: (w - CARD.w) / 2, top: 0, width: CARD.w, height: CARD.h, padding: 48, opacity: body }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <span style={{ color: "#777", fontWeight: 600, fontSize: 28 }}>Water Purifiers</span>
          <span style={{ border: `2px solid ${C.red}`, color: C.red, fontWeight: 800, fontSize: 23, padding: "4px 14px", borderRadius: 8 }}>Subscription</span>
          <span style={{ background: "#ffe3c4", color: "#b4560a", fontWeight: 800, fontSize: 23, padding: "4px 14px", borderRadius: 8 }}>OHSEM promo</span>
        </div>
        <div style={{ fontWeight: 900, fontSize: 44, lineHeight: 1.08, marginTop: 14 }}>{PRODUCT}</div>
        <div style={{ color: "#888", fontWeight: 700, fontSize: 28, marginTop: 8 }}>WU525BS</div>
        <div style={{ position: "relative", height: 260, marginTop: 4 }}>
          <Img src={staticFile("img/water.jpg")} style={{ position: "absolute", left: "50%", marginLeft: -130, width: 260, height: 260, objectFit: "contain", mixBlendMode: "multiply" }} />
        </div>
        <div style={{ display: "inline-block", background: "#eef0f4", fontWeight: 800, fontSize: 25, padding: "6px 16px", borderRadius: 8 }}>Hot · Cold · Ambient</div>
        <ul style={{ margin: "14px 0 0", paddingLeft: 30, fontSize: 26, lineHeight: 1.35, color: "#333", fontWeight: 500 }}>
          <li>WQA-certified All Puri Filter system</li><li>Auto-sanitization of water pipes and outlets</li><li>Sleek built-in design</li>
        </ul>
        <div style={{ color: C.red, fontWeight: 900, fontSize: 28, marginTop: 14 }}>50% OFF · OHSEM promo</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
          <span style={{ fontWeight: 700, fontSize: 28 }}>From</span><span style={{ fontWeight: 900, fontSize: 76, letterSpacing: -2 }}>RM 55.00</span>
          <span style={{ color: "#999", textDecoration: "line-through", fontWeight: 700, fontSize: 30 }}>RM110.00</span>
        </div>
        <div style={{ color: "#555", fontSize: 24, fontWeight: 500 }}>per month · first 9 months, then RM110/mth</div>
        <div style={{ color: "#555", fontSize: 24, fontWeight: 500 }}>7 years · Self Service · every 6 months</div>
        <div style={{ position: "absolute", left: 48, bottom: 78, fontWeight: 700, fontSize: 30 }}>View details ›</div>
        <div style={{ position: "absolute", right: 48, bottom: 48, width: 320, height: 110, borderRadius: 24, background: C.red, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontWeight: 900, fontSize: 40, boxShadow: `0 14px 40px rgba(214,0,28,${0.35 + 0.25 * Math.sin(f / 6)})`, transform: `scale(${1 + interpolate(f, [click - 12, click, click + 8], [0, 0.06, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) })` }}>
          <WaIcon size={46} />Subscribe
        </div>
      </div>
    </div>
  );
};

const Bubble: React.FC<{ m: Msg; f: number }> = ({ m, f }) => {
  const { fps } = useVideoConfig();
  const sp = spring({ frame: f - m.at, fps, config: { damping: 14, stiffness: 190, mass: 0.6 } });
  if (f < m.at) return null;
  return (
    <div style={{ display: "flex", justifyContent: m.me ? "flex-end" : "flex-start", margin: "10px 0", transform: `scale(${0.6 + 0.4 * sp})`, transformOrigin: m.me ? "100% 100%" : "0 100%", opacity: Math.min(1, sp * 2) }}>
      <div style={{ maxWidth: 560, background: m.me ? "#005c4b" : "#202c33", color: "#e9edef", borderRadius: m.me ? "26px 26px 6px 26px" : "26px 26px 26px 6px", padding: "16px 22px 12px", fontFamily: FONT, fontSize: 30, lineHeight: 1.32 }}>
        {m.text}
        <div style={{ textAlign: "right", fontSize: 20, color: "#8696a0", marginTop: 4 }}>12:09 {m.me && <span style={{ color: "#53bdeb" }}>✓✓</span>}</div>
      </div>
    </div>
  );
};

const Chat: React.FC<{ f: number }> = ({ f }) => {
  const typing = MSGS.find((m) => m.typingFrom !== undefined && f >= m.typingFrom && f < m.at);
  const shown = MSGS.filter((m) => f >= m.at);
  const draft = f >= T(ev.send1) - 28 && f < T(ev.send1) ? PREFILL : f >= T(ev.send2) - 14 && f < T(ev.send2) ? "Baik, saya berminat.".slice(0, Math.ceil(((f - (T(ev.send2) - 14)) / 12) * 20)) : "";
  return (
    <div style={{ position: "absolute", inset: 0, background: "#0b141a", fontFamily: FONT }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 190, background: "#1f2c34", display: "flex", alignItems: "flex-end", padding: "0 26px 22px", gap: 20 }}>
        <div style={{ color: "#e9edef", fontSize: 44, marginBottom: 6 }}>‹</div>
        <div style={{ width: 150, height: 84, borderRadius: 18, overflow: "hidden", background: "#000", flex: "none", display: "flex", alignItems: "center" }}><Img src={staticFile("img/logo.jpg")} style={{ width: 150 }} /></div>
        <div><div style={{ color: "#e9edef", fontWeight: 700, fontSize: 32 }}>LG Subscribe Pioneer Group</div><div style={{ color: "#8696a0", fontSize: 24 }}>{typing ? "typing…" : "online"}</div></div>
      </div>
      <div style={{ position: "absolute", left: 24, right: 24, top: 220, bottom: 170 }}>
        {shown.map((m, i) => <Bubble key={i} m={m} f={f} />)}
        {typing && (
          <div style={{ display: "inline-flex", gap: 10, background: "#202c33", borderRadius: 26, padding: "22px 26px", marginTop: 10 }}>
            {[0, 1, 2].map((i) => <span key={i} style={{ width: 14, height: 14, borderRadius: "50%", background: "#8696a0", transform: `translateY(${Math.sin(f / 3 - i) * 6}px)`, opacity: 0.6 + 0.4 * Math.sin(f / 3 - i) }} />)}
          </div>
        )}
      </div>
      <div style={{ position: "absolute", left: 18, right: 18, bottom: 40, minHeight: 84, borderRadius: 42, background: "#1f2c34", display: "flex", alignItems: "center", padding: "10px 28px", gap: 14, color: "#e9edef", fontSize: 26 }}>
        <div style={{ flex: 1, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis", color: draft ? "#e9edef" : "#8696a0" }}>{draft || "Message"}</div>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#00a884", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, transform: draft ? "scale(1.1)" : "scale(1)" }}>➤</div>
      </div>
    </div>
  );
};

export const S4: React.FC = () => {
  const f = useCurrentFrame();
  const out = ip(f, [click + 4, click + 30], [0, 1], eio);
  const up = ip(f, [click + 10, click + 46], [0, 1], eo);
  return (
    <AbsoluteFill>
      <BG a="#0b6b3a" b="#a50034" />
      <StepTitle step="STEP 03" title="TEKAN ORDER & TERUS KE WHATSAPP" at={4} size={74} />
      <div style={{ position: "absolute", inset: 0, opacity: 1 - out, transform: `scale(${1 - out * 0.12}) translateY(${-out * 160}px)`, filter: `blur(${out * 12}px)` }}>
        <Detail f={f} />
        <div style={{ position: "absolute", inset: 0 }}><Cursor path={path} clicks={[click]} size={64} /></div>
      </div>
      <Phone x={540} y={1130 + (1 - up) * 1500} scale={0.84} rx={(1 - up) * 18} opacity={up > 0 ? 1 : 0}>
        <Chat f={f} />
      </Phone>
      <Finish />
    </AbsoluteFill>
  );
};
