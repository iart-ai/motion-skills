import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Finish, Words } from "../ui";
import { C, FONT, eio, eo, ex, ev, ip, L } from "../lib";

const Person: React.FC = () => {
  const f = useCurrentFrame();
  const sway = Math.sin(f / 18) * 1.5;
  return (
    <g transform={`translate(430,1330) scale(1.85) rotate(${sway} 0 0)`}>
      <ellipse cx={0} cy={4} rx={70} ry={12} fill="rgba(0,0,0,.3)" />
      <rect x={-32} y={-120} width={26} height={118} rx={10} fill="#5d4a7c" /><rect x={6} y={-120} width={26} height={118} rx={10} fill="#6b5a8a" />
      <rect x={-34} y={-226} width={68} height={116} rx={26} fill="#fff3f8" />
      <g transform="translate(34,-205) rotate(-40)"><rect x={-10} y={0} width={20} height={92} rx={10} fill="#fff3f8" /><circle cx={0} cy={96} r={11} fill="#d9a077" /></g>
      <g transform="translate(-34,-205) rotate(8)"><rect x={-10} y={0} width={20} height={92} rx={10} fill="#fff3f8" /><circle cx={0} cy={96} r={11} fill="#d9a077" /></g>
      <path d="M-40,-236 Q0,-310 40,-236 L52,-188 Q0,-166 -52,-188 Z" fill="#f1b8cf" />
      <circle cx={0} cy={-246} r={23} fill="#d9a077" />
      <circle cx={8} cy={-250} r={2.8} fill="#222" /><circle cx={-8} cy={-250} r={2.8} fill="#222" />
      <path d="M-9,-238 Q0,-228 9,-238" stroke="#7a2b2b" strokeWidth={3.4} fill="none" strokeLinecap="round" />
    </g>
  );
};

const Room: React.FC = () => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f1ebe1" /><stop offset="1" stopColor="#d9d0c1" /></linearGradient>
      <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b98d63" /><stop offset="1" stopColor="#8d6644" /></linearGradient>
      <linearGradient id="win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff9e8" /><stop offset="1" stopColor="#cfe6ff" /></linearGradient>
      <radialGradient id="beamL" cx="0.2" cy="0.1" r="1"><stop offset="0" stopColor="#fff2c8" stopOpacity={0.55} /><stop offset="1" stopColor="#fff2c8" stopOpacity={0} /></radialGradient>
    </defs>
    <rect width={1080} height={1180} fill="url(#wall)" />
    <rect y={1180} width={1080} height={740} fill="url(#floor)" />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={i * 100 - 60} y1={1180} x2={i * 180 - 400} y2={1920} stroke="#7e5a3b" strokeOpacity={0.35} strokeWidth={3} />)}
    <rect y={1170} width={1080} height={20} fill="#e8e0d2" />
    <rect x={70} y={290} width={400} height={620} fill="#fff" /><rect x={84} y={304} width={372} height={592} fill="url(#win)" /><line x1={270} y1={304} x2={270} y2={896} stroke="#fff" strokeWidth={10} /><line x1={84} y1={560} x2={456} y2={560} stroke="#fff" strokeWidth={10} />
    <path d="M60,280 Q120,600 90,930 L40,930 L40,280 Z" fill="#fffaf0" opacity={0.85} /><path d="M480,280 Q420,600 450,930 L500,930 L500,280 Z" fill="#fffaf0" opacity={0.85} />
    <polygon points="84,304 456,304 880,1180 380,1180" fill="url(#beamL)" />
    <rect x={560} y={330} width={200} height={260} fill="#fff" stroke="#2d2f38" strokeWidth={10} /><rect x={580} y={350} width={160} height={220} fill="#d9544f" opacity={0.85} /><circle cx={660} cy={450} r={46} fill="#f7c873" />
    <rect x={800} y={400} width={160} height={200} fill="#fff" stroke="#2d2f38" strokeWidth={10} /><rect x={816} y={416} width={128} height={168} fill="#6b8fb5" opacity={0.7} />
    <line x1={640} y1={0} x2={640} y2={170} stroke="#2d2f38" strokeWidth={4} /><path d="M580,170 h120 l-20,60 h-80 Z" fill="#2d2f38" /><ellipse cx={640} cy={236} rx={46} ry={10} fill="#ffe1a0" opacity={0.9} />
    <ellipse cx={540} cy={1540} rx={620} ry={150} fill="#e9dccb" opacity={0.85} />
    {/* sofa */}
    <rect x={-60} y={1040} width={560} height={260} rx={50} fill="#6d7280" /><rect x={-40} y={970} width={520} height={150} rx={46} fill="#7b8190" />
    <rect x={20} y={1000} width={150} height={140} rx={36} fill="#c9a24b" /><rect x={-60} y={1290} width={560} height={26} fill="#4f535f" />
    {/* console + purifier */}
    <rect x={560} y={1010} width={450} height={26} rx={8} fill="#2d2f38" /><rect x={590} y={1036} width={16} height={190} fill="#2d2f38" /><rect x={960} y={1036} width={16} height={190} fill="#2d2f38" />
    <ellipse cx={785} cy={1016} rx={110} ry={14} fill="rgba(0,0,0,.28)" />
    <rect x={900} y={1180} width={130} height={110} rx={10} fill="#8a5a3a" /><path d="M965,1180 Q860,1000 900,860 M965,1180 Q1000,980 1010,880 M965,1180 Q940,1020 960,820" stroke="#2f7d3a" strokeWidth={26} fill="none" strokeLinecap="round" />
  </svg>
);

export const S7: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = (a: number) => L("s7", a);
  const pull = ip(f, [0, 150], [1.5, 1.0], eio), px = ip(f, [0, 150], [-230, 0], eio), py = ip(f, [0, 150], [-380, 0], eio);
  const logoT = T(ev.logo7), endCard = ip(f, [logoT - 4, logoT + 12], [0, 1]);
  const head = 1 - ip(f, [logoT - 6, logoT + 8], [0, 1]);
  const logoSp = spring({ frame: f - logoT, fps, config: { damping: 11, stiffness: 120, mass: 0.9 } });
  const sweep = ip(f, [logoT + 8, logoT + 40], [-300, 1300], eio);
  const cta = ip(f, [T(54.2), T(54.2) + 20], [0, 1], eo);
  return (
    <AbsoluteFill style={{ background: "#d9d0c1", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 50%", transform: `translate(${px}px,${py}px) scale(${pull})`, filter: `blur(${endCard * 6}px)` }}>
        <Room />
        <Img src={staticFile("img/water.jpg")} style={{ position: "absolute", left: 785 - 240, top: 1016 - 470, width: 480, height: 480, objectFit: "contain", mixBlendMode: "multiply" }} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Person /></svg>
      </div>
      <AbsoluteFill style={{ background: `linear-gradient(180deg,rgba(8,8,16,${0.86 + endCard * 0.1}),rgba(8,8,16,.5) 24%,transparent 42%,transparent 52%,rgba(8,8,16,${0.55 + endCard * 0.3}) 100%)` }} />
      <div style={{ position: "absolute", left: 50, right: 50, top: 170, opacity: head }}>
        <Words text="DAH PILIH, DAH ORDER," at={8} size={72} />
        <div style={{ height: 10 }} />
        <Words text="LG SAMPAI DEPAN RUMAH!" at={30} size={72} grad="linear-gradient(90deg,#ff5a78,#ff2d55 55%,#ffa24d)" />
      </div>
      {/* end card */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center", opacity: endCard, transform: `scale(${0.6 + 0.4 * logoSp})` }}>
        <div style={{ position: "relative", width: 800, margin: "0 auto", overflow: "hidden", borderRadius: 40 }}>
          <Img src={staticFile("img/logo.jpg")} style={{ width: 800, display: "block" }} />
          <div style={{ position: "absolute", top: 0, bottom: 0, left: sweep, width: 120, background: "linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent)", transform: "skewX(-20deg)" }} />
        </div>
        <div style={{ marginTop: 34, fontFamily: FONT, fontWeight: 900, fontSize: 92, color: "#fff", letterSpacing: -2 }}>LGSubscribe4U.my</div>
        <div style={{ margin: "10px auto 0", width: 560 * ip(f, [logoT + 14, logoT + 34], [0, 1], ex), height: 8, borderRadius: 4, background: C.red }} />
        <div style={{ marginTop: 26, fontFamily: FONT, fontWeight: 700, fontSize: 38, letterSpacing: 8, color: "#ffffffdd" }}>LG SUBSCRIBE PIONEER GROUP</div>
      </div>
      {/* CTA */}
      <div style={{ position: "absolute", left: 50, right: 50, top: 1060, textAlign: "center", opacity: cta, transform: `translateY(${(1 - cta) * 60}px)` }}>
        <Words text="NAK ORDER?" at={T(54.2) + 4} size={118} />
        <div style={{ margin: "26px auto 0", display: "inline-block", background: `linear-gradient(90deg,${C.red},#ff2d55)`, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 50, padding: "26px 46px", borderRadius: 28, boxShadow: `0 20px 60px rgba(214,0,28,${0.5 + 0.3 * Math.sin(f / 5)})`, transform: `scale(${1 + 0.025 * Math.sin(f / 5)})` }}>
          TEKAN LINK DI BIO TIKTOK SEKARANG!
        </div>
        <div style={{ marginTop: 24, fontSize: 74, color: "#fff", transform: `translateY(${Math.sin(f / 5) * -12}px)` }}>↑</div>
      </div>
      <AbsoluteFill style={{ background: "rgba(6,6,14,.6)", opacity: endCard }} />
      <AbsoluteFill style={{ background: "#fff", opacity: ip(f, [logoT - 1, logoT + 2], [0, 0.85]) * (1 - ip(f, [logoT + 2, logoT + 14], [0, 1])) }} />
      <Finish />
    </AbsoluteFill>
  );
};
