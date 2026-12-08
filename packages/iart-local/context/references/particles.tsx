// @duration:7
// Technique example: a dense effect drawn on <canvas>, with DOM text on the same clock.
// Not an art-direction template. 1400 particles drift as dust, gather into a turning ring, then scatter.
//
// How it is built, which is the part to copy:
// - Reach for <canvas> when the picture is many small marks (particles, rain, sparks, a field of
//   dots): a thousand DOM nodes or SVG elements are slow to render; one FrameCanvas is not.
// - Every particle's position is a function of its index and the scene time, never stored and
//   advanced, so any frame can be drawn on its own (direct seeks, export). rand(i, k) is a seeded
//   hash: the same particle gets the same numbers on every frame.
// - Each particle eases from where it is in one state to where it is in the next, with its own
//   small delay, so the crowd moves as a wave instead of in lockstep.
// - 'lighter' compositing adds overlapping light, so dense areas glow without a blur filter.
const EVENTS = { gather: 0.8, formed: 3.0, word: 2.6, release: 4.8, end: 7 };
const N = 1400;
const COLORS = ['#ffb35c', '#ff7a59', '#ffd98a'];
const BG = '#13211c';

const rand = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;
const easeIn = (x: number) => clamp01(x) ** 2;
const at = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));

export default function Video() {
  const t = useTime();
  const { width, height } = useVideoConfig();
  const s = Math.min(width, height);
  const word = easeOut(at(t, EVENTS.word, EVENTS.word + 0.8)) * (1 - easeIn(at(t, EVENTS.release, EVENTS.release + 0.6)));
  return <AbsoluteFill style={{ background: BG }}>
    <FrameCanvas draw={(ctx, f) => {
      const { width: w, height: h, time } = f;
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.3;
      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      const gather = at(time, EVENTS.gather, EVENTS.formed);
      const release = at(time, EVENTS.release, EVENTS.end);
      for (let i = 0; i < N; i++) {
        // Dust: a fixed spot plus a slow sway.
        const dx = (rand(i, 1) - 0.5) * w * 1.1 + Math.sin(time * 0.7 + rand(i, 2) * 6.28) * R * 0.08;
        const dy = (rand(i, 3) - 0.5) * h * 1.1 + Math.cos(time * 0.5 + rand(i, 4) * 6.28) * R * 0.08;
        // Ring: each particle has its own angle, band and orbit speed.
        const a = rand(i, 5) * Math.PI * 2 + time * (0.35 + 0.25 * rand(i, 6));
        const band = R * (1 + (rand(i, 7) - 0.5) * 0.18);
        const rx = Math.cos(a) * band, ry = Math.sin(a) * band;
        // Staggered gather: each starts a little later, so the ring forms as a wave.
        const g = easeOut(gather * 1.5 - rand(i, 8) * 0.5);
        // Release: thrown outward along the ring's tangent, faster for the outer ones.
        const r = easeIn(release * 1.3 - rand(i, 9) * 0.3);
        const fling = r * R * (1.5 + 2 * rand(i, 10));
        const x = cx + dx + (rx - dx) * g + (-Math.sin(a) * 0.6 + Math.cos(a)) * fling;
        const y = cy + dy + (ry - dy) * g + (Math.cos(a) * 0.6 + Math.sin(a)) * fling;
        const size = Math.min(w, h) * (0.002 + 0.004 * rand(i, 11)) * (1 + 0.6 * g * (1 - r));
        ctx.globalAlpha = (0.35 + 0.5 * g) * (1 - 0.8 * r);
        ctx.fillStyle = COLORS[i % COLORS.length];
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }} />
    <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontFamily: '"Instrument Serif", serif', fontStyle: 'italic', fontSize: s * 0.11, color: '#ffe9c4',
        opacity: word, transform: `scale(${0.94 + 0.06 * word})`, letterSpacing: 1 }}>together</div>
    </AbsoluteFill>
  </AbsoluteFill>;
}
