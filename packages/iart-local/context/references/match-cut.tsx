// @duration:7
// Technique example: a match cut. Not an art-direction template.
// An orange slice seen from above becomes the sun over the sea, in one frame.
//
// How it is built, which is the part to copy:
// - Two Shots. A cut is one Shot ending where the next starts: both name EVENTS.cut.
// - The match is computed once. disc(t) gives the round thing's centre, radius and turn for any
//   scene time, and both Shots draw from it, so at the cut the two shapes sit in the same place,
//   at the same size, turning at the same speed. What carries across is position, size and
//   motion; colour and subject change. Shape alone is not enough: if the motion stops or jumps
//   at the cut, it reads as two pictures.
// - The camera keeps moving through the cut (the push-in continues), then the second Shot
//   pulls back to show where we are now. The surprise is in that pull-back, not in the cut.
const EVENTS = { start: 0, cut: 3.2, rays: 3.5, pullBack: 3.9, settled: 5.6, title: 5.2, end: 7 };
const SEGMENTS = 10;

const smooth = Easing.bezier(0.65, 0, 0.35, 1);
const at = (t: number, from: number, to: number, easing = smooth) =>
  interpolate(t, [from, to], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });

/** The round thing, in px, at scene time t: the one source of truth for both Shots. */
function disc(t: number, width: number, height: number) {
  const s = Math.min(width, height);
  // Push-in that accelerates into the cut and keeps going a moment after it.
  const push = at(t, EVENTS.start, EVENTS.pullBack, Easing.in(Easing.quad));
  const pull = at(t, EVENTS.pullBack, EVENTS.settled, Easing.bezier(0.16, 1, 0.3, 1));
  const r = s * (0.2 + 0.16 * push) * (1 - 0.62 * pull);
  const cx = width / 2;
  const cy = height / 2 - height * 0.2 * pull; // the sun rises to sit above the horizon
  const turn = 18 * t; // degrees: one constant speed on both sides of the cut
  return { cx, cy, r, turn };
}

export default function Video() {
  const t = useTime();
  const { width, height } = useVideoConfig();
  const d = disc(t, width, height);
  return <>
    <Shot start={EVENTS.start} end={EVENTS.cut} style={{ background: '#dfe9e4' }}>
      <OrangeSlice {...d} width={width} height={height} />
    </Shot>
    <Shot start={EVENTS.cut} end={EVENTS.end}>
      <SunOverSea {...d} t={t} width={width} height={height} />
    </Shot>
  </>;
}

type Disc = ReturnType<typeof disc> & { width: number; height: number };

/** Shot 1: a slice on a cool table. Segments are wedges; the separators are what become rays. */
function OrangeSlice({ cx, cy, r, turn, width, height }: Disc) {
  const wedges = Array.from({ length: SEGMENTS }, (_, i) => {
    const a0 = (i / SEGMENTS) * Math.PI * 2, a1 = ((i + 1) / SEGMENTS) * Math.PI * 2, gap = 0.035;
    const p = (a: number, k: number) => `${Math.cos(a) * r * k},${Math.sin(a) * r * k}`;
    return `M${p(a0 + gap, 0.12)} L${p(a0 + gap, 0.8)} A${r * 0.8} ${r * 0.8} 0 0 1 ${p(a1 - gap, 0.8)} L${p(a1 - gap, 0.12)} Z`;
  });
  return <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
    <ellipse cx={cx + r * 0.06} cy={cy + r * 0.1} rx={r * 1.02} ry={r * 1.02} fill="#9fb5ab" opacity={0.45} />
    <g transform={`translate(${cx} ${cy}) rotate(${turn})`}>
      <circle r={r} fill="#f08a24" />
      <circle r={r * 0.9} fill="#ffe7c2" />
      {wedges.map((d, i) => <path key={i} d={d} fill={i % 2 ? '#ff9d2e' : '#ffa53d'} />)}
      <circle r={r * 0.1} fill="#fff1d9" />
    </g>
  </svg>;
}

/** Shot 2: the same disc is the sun. Rays grow out of the separators, then the camera pulls back to the sea. */
function SunOverSea({ cx, cy, r, turn, t, width, height }: Disc & { t: number }) {
  const rays = at(t, EVENTS.rays, EVENTS.settled, Easing.bezier(0.16, 1, 0.3, 1));
  const pull = at(t, EVENTS.pullBack, EVENTS.settled, Easing.bezier(0.16, 1, 0.3, 1)); // the same move as disc()
  const horizon = height * (1.05 - 0.4 * pull); // below the picture at the cut, rises into it
  const { fps } = useVideoConfig();
  const title = spring({ frame: (t - EVENTS.title) * fps, fps, config: { damping: 14, stiffness: 120 } });
  return <AbsoluteFill style={{ background: 'linear-gradient(180deg, #ff9a6b 0%, #ffc59a 55%, #ffe3c4 100%)' }}>
    <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
      <g transform={`translate(${cx} ${cy}) rotate(${turn})`}>
        {Array.from({ length: SEGMENTS }, (_, i) => (
          <rect key={i} x={-r * 0.035} y={-r * (1.15 + 0.55 * rays)} width={r * 0.07} height={r * 0.55 * rays}
            rx={r * 0.035} fill="#fff3b0" transform={`rotate(${(i / SEGMENTS) * 360})`} />
        ))}
        <circle r={r} fill="#ffd45c" />
        <circle r={r * 0.9} fill="#ffe27a" />
      </g>
      <rect x={0} y={horizon} width={width} height={height} fill="#2f8f8a" />
      {/* The sun's reflection: stripes under it on the water, narrower with depth. */}
      {Array.from({ length: 5 }, (_, i) => {
        const y = horizon + (i + 0.6) * height * 0.03, w = r * (1.4 - i * 0.22);
        return <rect key={i} x={cx - w / 2} y={y} width={w} height={height * 0.012} rx={height * 0.006} fill="#ffe27a" opacity={0.7 - i * 0.1} />;
      })}
    </svg>
    <div style={{ position: 'absolute', left: 0, right: 0, top: horizon + height * 0.14, textAlign: 'center',
      fontFamily: '"Fraunces", serif', fontWeight: 600, fontSize: Math.min(width, height) * 0.09, color: '#fff7e8',
      opacity: title, transform: `translateY(${(1 - title) * 20}px)` }}>Squeeze the day</div>
  </AbsoluteFill>;
}
