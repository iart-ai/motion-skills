import { loadFont } from "@remotion/fonts";
import { Audio, Video } from "@remotion/media";
import font from "@fontsource/montserrat/files/montserrat-latin-900-normal.woff2";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { CAPTIONS, HOT, SEGMENTS, SHOTS, STICKERS } from "./data";

export const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
loadFont({ family: "Mont", url: font, weight: "900" });
const FONT = "Mont, 'Noto Color Emoji', sans-serif";

let cursor = 0;
const CUT = SEGMENTS.map(([start, end, rate = 1]) => {
  const seg = { start, end, rate, from: cursor, len: f((end - start) / rate) };
  cursor += seg.len;
  return seg;
});
export const DURATION = cursor;

/** Source seconds -> output frame (a time inside a cut snaps to the next segment). */
const out = (t: number) => {
  const s = CUT.find((c) => t < c.end) ?? CUT[CUT.length - 1];
  return s.from + Math.min(s.len, Math.max(0, f((t - s.start) / s.rate)));
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pop = (frame: number) =>
  interpolate(frame, [0, 8], [0, 1], { ...clamp, easing: Easing.bezier(0.34, 1.8, 0.64, 1) });

const Clip = ({ i }: { i: number }) => {
  const frame = useCurrentFrame();
  const s = CUT[i];
  const base = i % 2 ? 1.07 : 1; // alternate framing so jump cuts read as intentional
  const isShot = SHOTS.some((t) => Math.abs(t - s.start) < 0.6);
  const punch = SHOTS.map(out).reduce((z, at) => {
    const d = frame + s.from - at;
    return d >= 0 && d < 9 ? interpolate(d, [0, 9], [0.14, 0], { ...clamp, easing: Easing.out(Easing.cubic) }) : z;
  }, 0);
  const drift = interpolate(frame, [0, s.len], [0, 0.03], clamp);
  return (
    <AbsoluteFill style={{ scale: String(base + drift + punch), transformOrigin: "50% 36%" }}>
      <Video
        src={staticFile("clean.mp4")}
        trimBefore={f(s.start)}
        playbackRate={s.rate}
        muted
        style={{ width: "100%", height: "100%", filter: "saturate(1.08) contrast(1.04)" }}
      />
      {isShot ? <AbsoluteFill style={{ background: "#fff", opacity: interpolate(frame, [0, 5], [0.45, 0], clamp) }} /> : null}
    </AbsoluteFill>
  );
};

const LINES = CAPTIONS.map((line) => {
  const [body, end] = line.split("|");
  const words = body.split(" ").map((w) => {
    const [text, t] = w.split("@");
    return { text, from: out(Number(t)) };
  });
  return { words, from: words[0].from, to: out(Number(end)) };
});

const Caption = () => {
  const frame = useCurrentFrame();
  const line = LINES.find((l) => frame >= l.from && frame < l.to);
  if (!line) return null;
  return (
    <div style={{ position: "absolute", top: 1330, left: 90, right: 130, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 32px", scale: String(0.85 + 0.15 * pop(frame - line.from)) }}>
      {line.words.map((w, i) => {
        const next = line.words[i + 1]?.from ?? line.to;
        const active = frame >= w.from && frame < next;
        return (
          <span
            key={i}
            style={{
              fontFamily: FONT,
              fontSize: line.words.some((x) => x.text.length > 18) ? 56 : 74,
              lineHeight: 1.18,
              color: active ? "#FFE23D" : HOT.test(w.text) ? "#7CF6C8" : "#fff",
              WebkitTextStroke: "14px #111",
              paintOrder: "stroke fill",
              textShadow: "0 8px 22px rgba(0,0,0,.45)",
              scale: String(active ? 1.1 : 1),
              display: "inline-block",
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

const Sticker = ({ text, tilt = 0, len }: { text: string; tilt?: number; len: number }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: 135, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          fontFamily: FONT, fontSize: 56, color: "#161616", background: "#fff", padding: "20px 38px", borderRadius: 999,
          boxShadow: "0 12px 34px rgba(0,0,0,.35)", rotate: `${tilt}deg`, whiteSpace: "nowrap",
          scale: String(pop(frame)), opacity: interpolate(frame, [len - 5, len], [1, 0], clamp),
        }}
      >
        {text}
      </div>
    </div>
  );
};

const Hook = () => {
  const frame = useCurrentFrame();
  const tag = (bg: string, color: string, size: number, delay: number, tilt: number) =>
    ({ fontFamily: FONT, fontSize: size, color, background: bg, padding: "10px 34px", borderRadius: 24, rotate: `${tilt}deg`, scale: String(pop(frame - delay)), boxShadow: "0 12px 30px rgba(0,0,0,.35)" }) as const;
  return (
    <div style={{ position: "absolute", top: 1010, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: interpolate(frame, [f(3.6), f(4)], [1, 0], clamp) }}>
      <div style={tag("#FF3B6B", "#fff", 88, 0, -3)}>VLOG 📬</div>
      <div style={tag("#fff", "#161616", 54, 5, 2)}>jom edar flyers LG!</div>
    </div>
  );
};

const Rain = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({ length: 16 }, (_, i) => (
        <span key={i} style={{ position: "absolute", left: i % 2 ? 10 + ((i * 53) % 170) : 800 + ((i * 53) % 180), top: -140 + (frame - (i % 6) * 4) * (26 + (i % 4) * 6), fontSize: 84, rotate: `${frame * (i % 2 ? 5 : -5)}deg`, fontFamily: FONT }}>
          {i % 3 ? "💸" : "🧧"}
        </span>
      ))}
    </AbsoluteFill>
  );
};

const Sfx = ({ at, name, volume }: { at: number; name: string; volume: number }) => (
  <Sequence from={at} durationInFrames={f(1.6)} name={name}>
    <Audio src={staticFile(`sfx/${name}.mp3`)} volume={volume} />
  </Sequence>
);

export const Vlog = () => {
  const broll = CUT.find((c) => c.rate !== 1)!;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {CUT.map((s, i) => (
        <Sequence key={s.start} from={s.from} durationInFrames={s.len} premountFor={FPS} name={`clip ${s.start}s`}>
          <Clip i={i} />
          {s.rate === 1 ? (
            // 2-frame edges stop clicks at the jump cuts
            <Audio src={staticFile("voice.wav")} trimBefore={f(s.start)} volume={(fr) => interpolate(fr, [0, 2, s.len - 2, s.len], [0, 1, 1, 0], clamp)} />
          ) : null}
        </Sequence>
      ))}

      {/* music: quiet bed under the voice, up for the b-roll and the outro */}
      <Audio
        src={staticFile("music.wav")}
        loop
        volume={(fr) =>
          interpolate(fr, [broll.from - 8, broll.from + 8, broll.from + broll.len - 8, broll.from + broll.len + 8], [0.13, 0.6, 0.6, 0.13], clamp) *
          interpolate(fr, [DURATION - f(1.2), DURATION], [1, 0], clamp)
        }
      />
      {SHOTS.map((t) => <Sfx key={t} at={Math.max(0, out(t) - 6)} name="whoosh" volume={0.45} />)}
      <Sfx at={0} name="pop" volume={0.6} />

      {STICKERS.map((s) => {
        const from = out(s.at);
        const len = Math.max(f(0.7), out(s.at + s.for) - from);
        return (
          <Sequence key={s.at} from={from} durationInFrames={len} name={s.text}>
            <Sticker text={s.text} tilt={s.tilt} len={len} />
            {s.sfx ? <Audio src={staticFile(`sfx/${s.sfx}.mp3`)} volume={s.sfx === "pop" ? 0.55 : 0.35} /> : null}
          </Sequence>
        );
      })}
      <Sequence from={out(41.4)} durationInFrames={f(1.8)} name="money rain"><Rain /></Sequence>
      <Sequence durationInFrames={f(4)} name="hook"><Hook /></Sequence>
      <Caption />
    </AbsoluteFill>
  );
};
