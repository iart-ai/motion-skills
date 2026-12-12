import React from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import { BG, Finish, Phone, Words } from "../ui";
import { C, FONT, eio, eo, ex, ev, ip, L } from "../lib";

const T = (a: number) => L("s5", a);
const Check: React.FC<{ p: number }> = ({ p }) => (
  <svg width="340" height="340" viewBox="0 0 120 120">
    <circle cx="60" cy="60" r="54" fill="#12c35a" opacity={ip(p, [0, 0.3], [0, 1])} />
    <circle cx="60" cy="60" r="54" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="3" />
    <path d="M34 62 L53 80 L88 42" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="100" strokeDashoffset={100 * (1 - ip(p, [0.25, 1], [0, 1], eo))} />
  </svg>
);

const Box: React.FC<{ f: number }> = ({ f }) => {
  const open = ip(f, [T(ev.box5) - 70, T(ev.box5) - 50], [1, 1]) * (1 - ip(f, [T(ev.box5) + 14, T(ev.box5) + 40], [0, 1], eio));
  const drop = ip(f, [T(ev.box5) - 30, T(ev.box5) + 14], [0, 1], eio);
  const stamp = ip(f, [T(ev.hit5b) - 4, T(ev.hit5b) + 10], [0, 1], ex);
  const appear = ip(f, [T(ev.box5) - 70, T(ev.box5) - 40], [0, 1], eo);
  const bounce = Math.sin(ip(f, [T(ev.hit5b) - 2, T(ev.hit5b) + 16], [0, 1]) * Math.PI) * -26;
  const zoom = ip(f, [T(ev.whoosh5) - 12, 244], [1, 9], eio);
  return (
    <div style={{ position: "absolute", left: 540 - 260, top: 1050 - 210 + bounce, width: 520, height: 420, opacity: appear, transform: `scale(${zoom * (0.8 + 0.2 * appear)})`, transformOrigin: "50% 62%" }}>
      <svg width="520" height="420" viewBox="0 0 520 420" style={{ overflow: "visible" }}>
        <ellipse cx="260" cy="400" rx="250" ry="26" fill="rgba(0,0,0,.45)" />
        <polygon points="40,160 480,160 460,390 60,390" fill="#c8975a" />
        <polygon points="40,160 480,160 470,230 50,230" fill="#d7a96a" />
        <rect x="236" y="160" width="48" height="230" fill="#e8d3a8" opacity={ip(f, [T(ev.box5) + 30, T(ev.box5) + 44], [0, 1])} />
        {/* flaps */}
        <g style={{ transformOrigin: "40px 160px", transform: `rotate(${-open * 78}deg)` }}><polygon points="40,160 260,160 260,90 70,90" fill="#b98548" /></g>
        <g style={{ transformOrigin: "480px 160px", transform: `rotate(${open * 78}deg)` }}><polygon points="480,160 260,160 260,90 450,90" fill="#b98548" /></g>
        <rect x="90" y="262" width="340" height="104" rx="12" fill="#000" opacity={0.9} />
        <image href={staticFile("img/logo.jpg")} x="96" y="262" width="328" height="104" preserveAspectRatio="xMidYMid slice" />
      </svg>
      {/* product dropping in */}
      <div style={{ position: "absolute", left: 110, top: -40 + drop * 150, width: 300, height: 300, borderRadius: 40, background: "#fff", boxShadow: "0 20px 60px rgba(0,0,0,.4)", opacity: 1 - ip(f, [T(ev.box5) + 4, T(ev.box5) + 16], [0, 1]), transform: `scale(${1 - drop * 0.35}) rotate(${(1 - drop) * -8}deg)`, overflow: "hidden" }}>
        <Img src={staticFile("img/water.jpg")} style={{ width: "100%", height: "100%", objectFit: "contain", mixBlendMode: "multiply" }} />
      </div>
      <div style={{ position: "absolute", left: -40, right: -40, top: 190, height: 140, borderRadius: "50%", border: `${12 * (1 - stamp)}px solid rgba(255,255,255,${1 - stamp})`, transform: `scale(${0.6 + stamp})`, opacity: stamp > 0 ? 1 : 0 }} />
    </div>
  );
};

export const S5: React.FC = () => {
  const f = useCurrentFrame();
  const phoneOut = ip(f, [0, 26], [0, 1], eio);
  const chk = ip(f, [20, 62], [0, 1]);
  const shock = ip(f, [24, 60], [0, 1], ex);
  const top = ip(f, [T(ev.box5) - 70, T(ev.box5) - 40], [0, 1], eo);
  const flash = ip(f, [226, 244], [0, 1]);
  return (
    <AbsoluteFill>
      <BG a="#0b8a4a" b="#a50034" />
      <Phone x={540} y={1130 - phoneOut * 300} scale={0.84 - phoneOut * 0.5} opacity={1 - phoneOut} rx={phoneOut * 20}><div style={{ position: "absolute", inset: 0, background: "#0b141a" }} /></Phone>
      {/* shockwave + confetti */}
      {[0, 1].map((i) => <div key={i} style={{ position: "absolute", left: 540 - 450, top: 760 - 450, width: 900, height: 900, borderRadius: "50%", border: `${10 - i * 4}px solid rgba(70,255,140,${(1 - shock) * 0.7})`, transform: `scale(${0.2 + shock * (1.4 + i * 0.5)})` }} />)}
      {Array.from({ length: 44 }).map((_, i) => {
        const a = random(`ca${i}`) * Math.PI * 2, r = (300 + random(`cr${i}`) * 520) * ip(f, [24, 80], [0, 1], ex), g = ip(f, [24, 110], [0, 1]) * 220;
        const col = ["#ff2d55", "#ffd23d", "#25d366", "#fff", "#4aa3ff"][i % 5];
        return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * r, top: 760 + Math.sin(a) * r * 0.8 + g, width: 16, height: 30, background: col, borderRadius: 4, opacity: ip(f, [24, 30], [0, 1]) * (1 - ip(f, [90, 125], [0, 1])), transform: `rotate(${random(`cs${i}`) * 360 + f * 8}deg)` }} />;
      })}
      <div style={{ position: "absolute", left: 540 - 170, top: 300, transform: `scale(${(0.4 + 0.6 * ip(f, [18, 38], [0, 1], ex)) * (1 - top * 0.45)})`, transformOrigin: "50% 100%", opacity: 1 - top }}><Check p={chk} /></div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 700 - top * 380, textAlign: "center" }}>
        <Words text="ORDER CONFIRMED!" at={30} size={104} />
        <div style={{ height: 22 }} />
        <Words text="MUDAH, CEPAT & SENANG!" at={56} size={62} color="#c9ffd9" weight={800} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1330, textAlign: "center", fontFamily: FONT, color: "#fff", fontWeight: 700, fontSize: 36, opacity: top }}>Pesanan anda sedang diuruskan oleh team kami</div>
      <Box f={f} />
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      <Finish />
    </AbsoluteFill>
  );
};
