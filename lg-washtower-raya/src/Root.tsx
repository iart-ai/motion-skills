import React from "react";
import { AbsoluteFill, Composition, Img, staticFile, Still } from "remotion";
import { Ad, TOTAL, useFonts } from "./Ad";
import { C, FPS, NameTag, Paper } from "./ui";
import { Combo, COMBO_TOTAL, ComboCtaEnd, ComboCtaMap } from "./combo/Combo";

/** Transparent layers that scripts/finish.sh lays over the CTA clip, so the presenter and the name stay on screen to the end. */
const Layer: React.FC<{ pose: number; w: number; x: number; bottom: number; tag: [number, number] }> = ({ pose, w, x, bottom, tag }) => {
  useFonts();
  return (
    <AbsoluteFill>
      <Img src={staticFile(`img/p${pose}.png`)} style={{ position: "absolute", width: w, left: x, bottom: 1920 - bottom, filter: "drop-shadow(0 16px 18px rgba(0,0,0,.6))" }} />
      <NameTag x={tag[0]} y={tag[1]} />
    </AbsoluteFill>
  );
};
const CtaMap: React.FC = () => <Layer pose={4} w={460} x={30} bottom={1420} tag={[36, 1332]} />;
const CtaEnd: React.FC = () => <Layer pose={2} w={385} x={348} bottom={1725} tag={[238, 1638]} />;
/** Covers the clip's own "Sewa kat sini.", which the name plate would cut in half. */
const CtaHere: React.FC = () => {
  useFonts();
  return <AbsoluteFill><div style={{ position: "absolute", left: 596, top: 1282 }}><Paper seed="here" bg={C.yellow} pad="42px 40px 46px"><div style={{ fontSize: 42 }}>SEWA KAT SINI!</div></Paper></div></AbsoluteFill>;
};

export const Root: React.FC = () => (
  <>
    <Composition id="Ad" component={Ad} width={1080} height={1920} fps={FPS} durationInFrames={TOTAL} />
    {/* Double Ohsem 3-product combo. `lift` moves the picture up: Reels covers more of the bottom than TikTok. */}
    <Composition id="Combo" component={Combo} width={1080} height={1920} fps={FPS} durationInFrames={COMBO_TOTAL} defaultProps={{ captions: true, lift: 0 }} />
    <Still id="ComboCtaMap" component={ComboCtaMap} width={1080} height={1920} />
    <Still id="ComboCtaEnd" component={ComboCtaEnd} width={1080} height={1920} />
    <Still id="CtaMap" component={CtaMap} width={1080} height={1920} />
    <Still id="CtaHere" component={CtaHere} width={1080} height={1920} />
    <Still id="CtaEnd" component={CtaEnd} width={1080} height={1920} />
  </>
);
