import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BG, Cursor, Finish, K, Phone, SCR, StepTitle } from "../ui";
import { C, FONT, eio, eo, ev, ip, L, sec } from "../lib";

const clickLink = L("s2", ev.click2), clickOpen = L("s2", ev.click2b);
const LINK = { x: 169, y: 505 }, OPEN = { x: 370, y: 1295 };
const path: K[] = [
  { t: 16, x: 860, y: 1250 },
  { t: clickLink - 4, x: LINK.x + 6, y: LINK.y + 8 },
  { t: clickLink + 6, x: LINK.x + 8, y: LINK.y + 10 },
  { t: clickOpen - 4, x: OPEN.x, y: OPEN.y },
];

export const S2: React.FC = () => {
  const f = useCurrentFrame();
  const enter = ip(f, [0, 24], [0, 1], eo);
  const toVideo = ip(f, [clickLink + 4, clickLink + 14], [0, 1]);
  const zoom = ip(f, [clickOpen + 8, 186], [0, 1], eio);
  const scale = (0.8 + enter * 0.02) * (1 + zoom * 3);
  const glow = ip(f, [30, 44], [0, 1]) * (1 - toVideo);
  return (
    <AbsoluteFill>
      <BG />
      <StepTitle step="STEP 01" title="TEKAN LINK DI BIO" at={4} out={clickOpen + 4} />
      <Phone x={540} y={1090 + (1 - enter) * 500} scale={scale} rx={(1 - enter) * 14} ry={(1 - enter) * -22 + Math.sin(f / 30) * 1.2} blur={zoom * 6}
        overlay={<Cursor path={path} clicks={[clickLink, clickOpen]} hideAfter={clickOpen + 14} />}>
        <div style={{ position: "absolute", inset: 0, background: "#000" }}>
          <Img src={staticFile("img/tiktok-profile.jpg")} style={{ width: SCR.w, height: "auto", display: "block" }} />
        </div>
        <div style={{ position: "absolute", left: LINK.x - 150, top: LINK.y - 26, width: 306, height: 54, borderRadius: 14, border: `4px solid ${C.red}`, boxShadow: `0 0 ${24 + 14 * Math.sin(f / 4)}px ${C.red}`, opacity: glow }} />
        <div style={{ position: "absolute", left: LINK.x + 170, top: LINK.y - 24, opacity: glow, fontFamily: FONT, fontWeight: 900, fontSize: 27, background: C.red, color: "#fff", padding: "8px 16px", borderRadius: 12, whiteSpace: "nowrap", transform: `translateX(${Math.sin(f / 5) * 5}px)` }}>◀ LINK DI BIO</div>
        <div style={{ position: "absolute", inset: 0, opacity: toVideo, background: "#000" }}>
          <Sequence from={clickLink + 4}>
            <OffthreadVideo src={staticFile("video/site-recording.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "fill" }} />
          </Sequence>
        </div>
        {/* after "Open": the real website recording (t=6.0s) */}
        <Sequence from={sec(10.5 - 5)}>
          <div style={{ position: "absolute", inset: 0, background: "#000" }}>
            <OffthreadVideo src={staticFile("video/site-recording.mp4")} muted startFrom={sec(6)} style={{ width: "100%", height: "100%", objectFit: "fill" }} />
          </div>
        </Sequence>
      </Phone>
      <Finish />
    </AbsoluteFill>
  );
};
