import { Easing, interpolate } from "remotion";
import TL from "./timeline.json";

export const FPS = TL.fps;
export const sec = (s: number) => Math.round(s * FPS);
export const ev = TL.ev;
export type SceneKey = keyof typeof TL.scenes;
export const sceneRange = (k: SceneKey) => ({ from: sec(TL.scenes[k][0]), dur: sec(TL.scenes[k][1] - TL.scenes[k][0]) });
/** absolute seconds -> frame local to a scene */
export const L = (k: SceneKey, abs: number) => sec(abs - TL.scenes[k][0]);

export const eo = Easing.out(Easing.cubic);
export const eio = Easing.inOut(Easing.cubic);
export const ex = Easing.out(Easing.exp);
export const bez = Easing.bezier(0.45, 0, 0.2, 1);
export const ip = (f: number, [a, b]: [number, number], [c, d]: [number, number], easing: (t: number) => number = eio) =>
  interpolate(f, [a, b], [c, d], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

export const C = { red: "#d6001c", deep: "#a50034", ink: "#07070b", wa: "#25d366" };
export const FONT = "Inter, 'Helvetica Neue', Arial, sans-serif";
export const VO = TL.vo as Record<string, number>;
