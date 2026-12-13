import { Easing, interpolate } from "remotion";
import TL from "./timeline.json";

export const FPS = TL.fps;
export const sec = (s: number) => Math.round(s * FPS);
export type SceneKey = keyof typeof TL.scenes;
export const sceneRange = (k: SceneKey) => ({ from: sec(TL.scenes[k][0]), dur: sec(TL.scenes[k][1] - TL.scenes[k][0]) });
/** VO-relative seconds -> absolute seconds (the VO starts OFF s into the video) */
export const v = (t: number) => t + TL.off;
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
