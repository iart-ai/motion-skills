import React from "react";
import { AbsoluteFill, Composition, Img, staticFile, Still } from "remotion";
import { Ad, TOTAL } from "./Ad";
import { C, FPS, Paper, Row } from "./ui";

/** Transparent labels that scripts/finish.sh lays over the CTA map; the lowest one hides the clip's own "Sewa kat sini."
 *  The shop photo is cropped to leave out the dated promo banner on its left. */
const CtaLabels: React.FC = () => (
  <AbsoluteFill>
    <div style={{ position: "absolute", top: 612, left: 42, width: 996, height: 610, overflow: "hidden", border: "14px solid #fff", boxSizing: "border-box", rotate: "-1.2deg", boxShadow: "0 16px 30px rgba(0,0,0,.55)" }}>
      <Img src={staticFile("img/store.jpg")} style={{ position: "absolute", width: 1310, left: -246, top: -186 }} />
    </div>
    <Row y={472} gap={0}>
      <Paper seed="here" bg={C.yellow} pad="18px 40px"><div style={{ fontSize: 72 }}>KAMI DI SINI</div></Paper>
      <div style={{ width: 0, height: 0, marginTop: -8, borderLeft: "30px solid transparent", borderRight: "30px solid transparent", borderTop: `44px solid ${C.yellow}` }} />
    </Row>
    <Row y={1245}><Paper seed="go" pad="34px 40px"><div style={{ fontSize: 64 }}>PERGI LG SUBSCRIBE<div style={{ color: C.red }}>KIPMALL BANGI STORE</div></div></Paper></Row>
  </AbsoluteFill>
);

export const Root: React.FC = () => (
  <>
    <Composition id="Ad" component={Ad} width={1080} height={1920} fps={FPS} durationInFrames={TOTAL} />
    <Still id="CtaLabels" component={CtaLabels} width={1080} height={1920} />
  </>
);
