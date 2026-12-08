// @duration:5
// Technique example: scoped GSAP on the shared frame clock. Not an art-direction template.
// SplitText splits the copy inside the Shot; the timeline staggers its parts, so text moves as one gesture.
// Every time is in EVENTS once; the Shot and each tween position name it.
const EVENTS = { start: 0, title: 0.15, rule: 0.7, sub: 1.1, dot: 1.5, end: 5 };

export default function Video() {
  const { height } = useVideoConfig();
  return <Shot start={EVENTS.start} end={EVENTS.end} style={{ background: 'linear-gradient(180deg, #c3cfbf 0%, #aebca9 100%)', color: '#17221a',
    display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }} animate={tl => {
    const title = SplitText.create('.title', { type: 'words,chars', mask: 'words' });
    const sub = SplitText.create('.sub', { type: 'words' });
    tl.fromTo('.stage', { scale: 1 }, { scale: 1.06, duration: EVENTS.end - EVENTS.start, ease: 'sine.inOut' }, EVENTS.start);
    tl.from(title.chars, { yPercent: 110, rotate: 4, duration: 1.2, ease: 'expo.out', stagger: 0.04 }, EVENTS.title);
    tl.fromTo('.rule', { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'power4.inOut' }, EVENTS.rule);
    tl.from(sub.words, { y: 18, opacity: 0, filter: 'blur(6px)', duration: 0.9, ease: 'power3.out', stagger: 0.08 }, EVENTS.sub);
    tl.fromTo('.dot', { scale: 0 }, { scale: 1, duration: 0.9, ease: 'back.out(2.4)' }, EVENTS.dot);
  }}>
    <div className="stage" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: height * 0.025 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: height * 0.012 }}>
        <h1 className="title" style={{ margin: 0, fontFamily: '"Bricolage Grotesque", sans-serif', fontWeight: 700,
          fontSize: height * 0.16, letterSpacing: -4, lineHeight: 1.05 }}>Make it move</h1>
        <span className="dot" style={{ width: height * 0.026, height: height * 0.026, borderRadius: '50%', background: '#9b2f3c' }} />
      </div>
      <div className="rule" style={{ width: '100%', height: 4, borderRadius: 2, background: '#17221a', transformOrigin: 'left' }} />
      <div className="sub" style={{ fontFamily: '"Bricolage Grotesque", sans-serif', fontSize: height * 0.034, fontWeight: 500, opacity: 0.75 }}>
        One gesture, many parts
      </div>
    </div>
  </Shot>;
}
