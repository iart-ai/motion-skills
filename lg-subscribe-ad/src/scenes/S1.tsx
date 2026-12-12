import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { BG, Finish, Phone, SCR, Words } from "../ui";
import { C, FONT, eio, eo, ev, ip, L } from "../lib";

const HUES = [["#3b1d6e", "#ff5e8a"], ["#0f4c5c", "#5bd1c4"], ["#5c2a0f", "#ffb347"]];
const Rail: React.FC = () => (
  <div style={{ position: "absolute", right: 22, bottom: 250, display: "flex", flexDirection: "column", gap: 40, alignItems: "center" }}>
    {["♥", "💬", "★", "➦"].map((s, i) => (
      <div key={i} style={{ width: 84, height: 84, borderRadius: "50%", background: "rgba(0,0,0,.35)", color: "#fff", fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT }}>{s}</div>
    ))}
  </div>
);

export const S1: React.FC = () => {
  const f = useCurrentFrame();
  const swipes = [ev.swipe1, ev.swipe2, ev.swipe3].map((t) => L("s1", t));
  const page = swipes.reduce((a, s) => a + ip(f, [s, s + 14], [0, 1], eo), 0);
  const scale = ip(f, [0, 150], [0.7, 0.98], eio), ry = ip(f, [0, 105], [-26, 0], eo), rx = ip(f, [0, 105], [12, 0], eo);
  const promo = ip(f, [L("s1", 2.9) + 10, L("s1", 2.9) + 30], [0, 1]);
  return (
    <AbsoluteFill>
      <BG />
      <Phone x={540} y={1250 + Math.sin(f / 16) * 14} scale={scale} rx={rx} ry={ry} rz={ip(f, [0, 105], [-5, 0], eo)}>
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${-page * SCR.h}px)` }}>
          {HUES.map(([a, b], i) => (
            <div key={i} style={{ position: "absolute", left: 0, top: i * SCR.h, width: SCR.w, height: SCR.h, background: `linear-gradient(160deg,${a},${b})` }}>
              <div style={{ position: "absolute", left: 120, top: 380, width: 500, height: 500, borderRadius: "50%", background: "rgba(255,255,255,.12)" }} />
              <div style={{ position: "absolute", left: 40, bottom: 230, width: 360, height: 26, borderRadius: 13, background: "rgba(255,255,255,.55)" }} />
              <div style={{ position: "absolute", left: 40, bottom: 180, width: 260, height: 20, borderRadius: 10, background: "rgba(255,255,255,.3)" }} />
            </div>
          ))}
          <div style={{ position: "absolute", left: 0, top: 3 * SCR.h, width: SCR.w, height: SCR.h, background: "#000" }}>
            <Img src={staticFile("img/kedai.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.08 + promo * 0.04})` }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(0,0,0,.55),transparent 35%,rgba(0,0,0,.85) 90%)" }} />
            <Img src={staticFile("img/logo.jpg")} style={{ position: "absolute", left: 120, top: 170, width: 500, mixBlendMode: "screen", opacity: promo }} />
            <div style={{ position: "absolute", left: 40, right: 130, bottom: 190, fontFamily: FONT, color: "#fff", opacity: promo, transform: `translateY(${(1 - promo) * 30}px)` }}>
              <div style={{ fontWeight: 800, fontSize: 40 }}>@lgkipmallbangistore</div>
              <div style={{ fontWeight: 600, fontSize: 34, marginTop: 10, lineHeight: 1.3 }}>Ansuran barangan elektrik · Tanpa deposit · Cover seluruh Malaysia</div>
              <div style={{ marginTop: 22, display: "inline-block", background: C.red, padding: "10px 26px", borderRadius: 14, fontWeight: 800, fontSize: 34 }}>🔗 Link di bio</div>
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", top: 100, left: 0, right: 0, textAlign: "center", fontFamily: FONT, color: "#fff", fontWeight: 700, fontSize: 34 }}>
          <span style={{ opacity: 0.6 }}>Following</span> &nbsp;&nbsp;|&nbsp;&nbsp; <span style={{ borderBottom: "4px solid #fff", paddingBottom: 6 }}>For You</span>
        </div>
        <Rail />
      </Phone>
      <div style={{ position: "absolute", left: 40, right: 40, top: 170 }}>
        <Words text="NAK PRODUK LG?" at={6} size={100} />
        <div style={{ height: 8 }} />
        <Words text="TAK PERLU SUSAH!" at={52} size={100} grad={`linear-gradient(90deg,#ff2d55,${C.red} 60%,#ff8a3d)`} />
      </div>
      <Finish />
    </AbsoluteFill>
  );
};
