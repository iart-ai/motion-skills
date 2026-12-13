import { Easing, interpolate } from "remotion";
import TL from "./timeline.json";

export const FPS = TL.fps;
export const sec = (s: number) => Math.round(s * FPS);
export type SceneKey = keyof typeof TL.scenes;
export const sceneRange = (k: SceneKey) => ({ from: sec(TL.scenes[k][0]), dur: sec(TL.scenes[k][1] - TL.scenes[k][0]) });
const W = TL.warp as [number, number][];
/** scene events were authored against the first VO take; map them onto the current take (piecewise linear) */
export const warp = (t: number) => {
  if (t <= W[0][0]) return t - W[0][0] + W[0][1];
  for (let i = 1; i < W.length; i++) if (t <= W[i][0]) return W[i - 1][1] + ((t - W[i - 1][0]) / (W[i][0] - W[i - 1][0])) * (W[i][1] - W[i - 1][1]);
  return t - W[W.length - 1][0] + W[W.length - 1][1];
};
/** event time (first-take VO seconds) -> absolute seconds; the VO starts OFF s into the video */
export const v = (t: number) => warp(t) + TL.off;
/** caption time (current-take VO seconds) -> absolute seconds */
export const vn = (t: number) => t + TL.off;
/** absolute seconds -> frame local to a scene */
export const L = (k: SceneKey, abs: number) => sec(abs - TL.scenes[k][0]);
/** VO-relative seconds -> frame local to a scene */
export const LV = (k: SceneKey, t: number) => L(k, v(t));
export const CAPS = TL.cap as [number, number, string, string][];

export const eo = Easing.out(Easing.cubic);
export const eio = Easing.inOut(Easing.cubic);
export const back = Easing.out(Easing.back(1.8));
export const ip = (f: number, [a, b]: [number, number], [c, d]: [number, number], easing: (t: number) => number = eio) =>
  interpolate(f, [a, b], [c, d], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

export const INK = "#1a1a24";
export const ORANGE = "#ff7a1a";
export const FONT = "Inter, 'Helvetica Neue', Arial, sans-serif";
