import React from "react";
import { AbsoluteFill, Img, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { BG, Finish, Words } from "./ui";
import { C, FONT, eio, eo, ex, ip } from "./lib";

// 15 s Facebook/IG story (1080x1920). Product photos are the real LG images in public/img.
const PRODUCTS = [
  { img: "fridge", name: "Peti Sejuk LG", tag: "Simpan segar lebih lama" },
  { img: "washer", name: "Mesin Basuh LG", tag: "Cuci bersih, jimat tenaga" },
  { img: "water", name: "Penapis Air LG", tag: "Air bersih setiap hari" },
  { img: "ac", name: "Penyaman Udara LG", tag: "Sejuk & jimat elektrik" },
  { img: "air", name: "Penapis Udara LG", tag: "Udara segar di rumah" },
];
// cut points follow the word timings of public/audio/story-vo.mp3
const HOOK = 63, STARTS = [63, 92, 123, 156, 175], END_AT = 210, TOTAL = 525;
const END = TOTAL - END_AT;
const slideDur = (i: number) => (STARTS[i + 1] ?? END_AT) - STARTS[i];
const E = (abs: number) => Math.round(abs * 30) - END_AT; // VO second -> End-local frame

const Logo: React.FC<{ w: number }> = ({ w }) => (
  <div style={{ width: w, borderRadius: w * 0.05, overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,.5)" }}>
    <Img src={staticFile("img/logo.jpg")} style={{ width: w, display: "block" }} />
  </div>
);

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: f, fps, config: { damping: 12, stiffness: 130 } });
  return (
    <AbsoluteFill>
      <BG />
      <div style={{ position: "absolute", top: 260, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${sp})` }}><Logo w={640} /></div>
      <div style={{ position: "absolute", top: 760, left: 60, right: 60 }}>
        <Words text="TAK PERLU BELI." at={0} size={112} />
        <div style={{ height: 18 }} />
        <Words text="LANGGAN JE!" at={32} size={150} grad="linear-gradient(90deg,#ff5a78,#ff2d55 55%,#ffa24d)" />
      </div>
      <Finish />
    </AbsoluteFill>
  );
};

const Slide: React.FC<{ p: (typeof PRODUCTS)[number]; i: number }> = ({ p, i }) => {
  const f = useCurrentFrame();
  const SLIDE = slideDur(i);
  const { fps } = useVideoConfig();
  const inX = ip(f, [0, 8], [1080, 0], ex), outX = ip(f, [SLIDE - 6, SLIDE], [0, -1080], eio);
  const pop = spring({ frame: f - 4, fps, config: { damping: 11, stiffness: 140 } });
  const zoom = 1 + f * 0.0016; // slow push-in keeps the still photo alive
  const txt = ip(f, [4, 12], [0, 1], eo);
  return (
    <AbsoluteFill>
      <BG a={i % 2 ? "#0a57ff" : "#a50034"} b={i % 2 ? "#a50034" : "#0a57ff"} />
      {/* progress bars, story style */}
      <div style={{ position: "absolute", top: 60, left: 40, right: 40, display: "flex", gap: 10 }}>
        {PRODUCTS.map((_, k) => (
          <div key={k} style={{ flex: 1, height: 8, borderRadius: 4, background: "#ffffff44", overflow: "hidden" }}>
            <div style={{ height: "100%", background: "#fff", width: `${k < i ? 100 : k > i ? 0 : ip(f, [0, SLIDE], [0, 100], (t) => t)}%` }} />
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${inX + outX}px)` }}>
        <div style={{ position: "absolute", top: 150, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 44, letterSpacing: 8, color: "#ffffffcc" }}>LG SUBSCRIBE</div>
        {/* white card so the real product photo sits on its own studio background */}
        <div style={{ position: "absolute", left: 90, top: 260, width: 900, height: 1000, borderRadius: 56, background: "#fff", overflow: "hidden", boxShadow: "0 50px 120px rgba(0,0,0,.55)", transform: `scale(${0.85 + 0.15 * pop})` }}>
          <Img src={staticFile(`img/${p.img}.jpg`)} style={{ position: "absolute", inset: 40, width: 820, height: 920, objectFit: "contain", transform: `scale(${zoom})` }} />
          <div style={{ position: "absolute", top: 36, left: 36, background: C.red, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 34, padding: "10px 26px", borderRadius: 999 }}>LANGGAN</div>
        </div>
        <div style={{ position: "absolute", top: 1320, left: 60, right: 60, textAlign: "center", opacity: txt, transform: `translateY(${(1 - txt) * 50}px)` }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 92, color: "#fff", letterSpacing: -2 }}>{p.name}</div>
          <div style={{ marginTop: 14, fontFamily: FONT, fontWeight: 600, fontSize: 48, color: "#ffffffdd" }}>{p.tag}</div>
        </div>
      </div>
      <Finish />
    </AbsoluteFill>
  );
};

const End: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: f, fps, config: { damping: 11, stiffness: 120 } });
  const sweep = ip(f, [8, 40], [-300, 1000], eio);
  const pulse = 1 + 0.03 * Math.sin(f / 4);
  const perks: [string, number][] = [["Bayaran bulanan", E(9.04)], ["Servis berkala", E(10.04)], ["Hantar & pasang ke rumah", E(11.04)]];
  return (
    <AbsoluteFill>
      <BG />
      <div style={{ position: "absolute", top: 220, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${0.6 + 0.4 * sp})` }}>
        <div style={{ position: "relative", overflow: "hidden", borderRadius: 36 }}>
          <Logo w={760} />
          <div style={{ position: "absolute", top: 0, bottom: 0, left: sweep, width: 120, background: "linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent)", transform: "skewX(-20deg)" }} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 540, left: 50, right: 50, textAlign: "center" }}>
        <Words text="SEMUA PRODUK LG SEBENAR" at={2} size={64} />
        <div style={{ marginTop: 26, display: "flex", justifyContent: "center", gap: 16 }}>
          {PRODUCTS.map((p, k) => {
            const s = spring({ frame: f - 6 - k * 3, fps, config: { damping: 12, stiffness: 150 } });
            return <div key={k} style={{ width: 180, height: 180, borderRadius: 28, background: "#fff", transform: `scale(${s})`, boxShadow: "0 16px 40px rgba(0,0,0,.45)" }}><Img src={staticFile(`img/${p.img}.jpg`)} style={{ width: 180, height: 180, objectFit: "contain", padding: 14 }} /></div>;
          })}
        </div>
      </div>
      <div style={{ position: "absolute", top: 900, left: 90, right: 90 }}>
        {perks.map(([t, at], k) => {
          const o = ip(f, [at - 4, at + 8], [0, 1], eo);
          return (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 26, marginBottom: 30, opacity: o, transform: `translateX(${(1 - o) * -80}px)`, background: "#ffffff14", border: "2px solid #ffffff22", borderRadius: 28, padding: "26px 32px" }}>
              <div style={{ width: 64, height: 64, borderRadius: 32, background: C.red, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 900, fontFamily: FONT }}>✓</div>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 50, color: "#fff" }}>{t}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 1380, left: 0, right: 0, textAlign: "center", opacity: ip(f, [E(13.0), E(13.0) + 12], [0, 1]) }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 86, color: "#fff" }}>LGSubscribe4U.my</div>
        <div style={{ margin: "40px auto 0", display: "inline-block", background: `linear-gradient(90deg,${C.red},#ff2d55)`, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 56, padding: "28px 64px", borderRadius: 999, opacity: ip(f, [E(15.8), E(15.8) + 8], [0, 1]), transform: `scale(${pulse * (0.7 + 0.3 * ip(f, [E(15.8), E(15.8) + 10], [0, 1], ex))})`, boxShadow: "0 20px 60px rgba(214,0,28,.6)" }}>LANGGAN SEKARANG</div>
        <div style={{ marginTop: 40, fontSize: 70, color: "#fff", opacity: ip(f, [E(15.8), E(15.8) + 8], [0, 1]), transform: `translateY(${Math.sin(f / 5) * -12}px)` }}>↑</div>
      </div>
      <Finish />
    </AbsoluteFill>
  );
};

export const STORY_FRAMES = TOTAL;

export const Story: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence durationInFrames={HOOK} name="Hook"><Hook /></Sequence>
    {PRODUCTS.map((p, i) => (
      <Sequence key={p.img} from={STARTS[i]} durationInFrames={slideDur(i)} name={p.name}><Slide p={p} i={i} /></Sequence>
    ))}
    <Sequence from={END_AT} durationInFrames={END} name="End"><End /></Sequence>
    <Audio src={staticFile("audio/story-vo.mp3")} volume={1} />
    <Audio src={staticFile("audio/music.wav")} volume={(f) => 0.22 * ip(f, [STORY_FRAMES - 20, STORY_FRAMES], [1, 0])} />
  </AbsoluteFill>
);
