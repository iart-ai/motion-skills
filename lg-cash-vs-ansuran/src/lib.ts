import { Easing, interpolate } from "remotion";
import T from "./timing.json";

export const FPS = 30;
export const W = 1080, H = 1920;
export const DUR = T.dur;
export const WORDS = T.words;
export const f = (s: number) => Math.round(s * FPS);
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const TOK = WORDS.map((w) => norm(w.w));

/** Start time (s) of the nth occurrence of a phrase in the spoken words. Throws if missing so a script change can't silently desync cues. */
export const at = (phrase: string, nth = 0): number => {
  const p = phrase.split(/\s+/).map(norm);
  let hit = 0;
  for (let i = 0; i + p.length <= TOK.length; i++) {
    if (p.every((t, j) => TOK[i + j] === t) && hit++ === nth) return WORDS[i].s;
  }
  throw new Error(`anchor not found: "${phrase}" #${nth}`);
};

export const eio = Easing.inOut(Easing.cubic);
export const eo = Easing.out(Easing.cubic);
export const back = Easing.out(Easing.back(1.8));
export const ip = (x: number, [a, b]: [number, number], [c, d]: [number, number], easing = eio) =>
  interpolate(x, [a, b], [c, d], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

export const C = { lg: "#a50034", red: "#e4002b", ink: "#111318", slate: "#3b4250", green: "#18b26b", gold: "#ffcc33", paper: "#ffffff" };
export const FONT = "Inter, 'Helvetica Neue', Arial, sans-serif";
