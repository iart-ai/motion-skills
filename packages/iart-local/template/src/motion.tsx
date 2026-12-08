// The motion runtime the craft guide uses: <Shot> + GSAP on the scene clock, useTime(), FrameCanvas.
// Trimmed from iArt's player (src/remotion/AnimatedSequence.tsx), so the same scene code works here.
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { SplitText } from "gsap/SplitText";
import { TextPlugin } from "gsap/TextPlugin";
import React, { createContext, useContext, useLayoutEffect, useRef, type CSSProperties } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";

gsap.registerPlugin(CustomEase, DrawSVGPlugin, MorphSVGPlugin, MotionPathPlugin, SplitText, TextPlugin);
export { gsap, CustomEase, SplitText };

// Frames between the scene's start and the nearest enclosing Shot (Remotion restarts the frame inside each Sequence).
const SceneClock = createContext({ offset: 0 });

/** Seconds since the scene's start, inside or outside any Shot. */
export function useTime(): number {
  const frame = useCurrentFrame();
  const { offset } = useContext(SceneClock);
  const { fps } = useVideoConfig();
  return (frame + offset) / fps;
}

function AnimatedFill({ offset, animate, className, style, children }: {
  offset: number; animate: (tl: gsap.core.Timeline) => void; className?: string; style?: CSSProperties; children?: React.ReactNode;
}) {
  const frame = useCurrentFrame() + offset;
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  // Build the timeline once, scoped to this Shot; nudge the playhead so GSAP renders the first frame.
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      animate(tl);
      tl.totalTime(frame / fps + 0.0001, true);
      tl.totalTime(frame / fps, true);
      tlRef.current = tl;
    }, ref.current!);
    return () => { ctx.revert(); tlRef.current = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Every frame is a seek, so any frame renders on its own.
  useLayoutEffect(() => { tlRef.current?.time(frame / fps); }, [frame, fps]);

  return <AbsoluteFill ref={ref} className={className} style={style}>{children}</AbsoluteFill>;
}

/** One shot: shown from `start` to `end` (or for `duration`) in scene seconds; its timeline positions are scene seconds too. */
export function Shot({ start, end, duration, animate, className, style, children }: {
  start?: number; end?: number; duration?: number; animate?: (tl: gsap.core.Timeline) => void;
  className?: string; style?: CSSProperties; children?: React.ReactNode;
}) {
  const { fps, durationInFrames } = useVideoConfig();
  const parent = useContext(SceneClock).offset;
  const startFrame = start != null ? Math.round(start * fps) : parent;
  const from = startFrame - parent;
  const frames = duration != null ? Math.max(1, Math.round(duration * fps))
    : end != null ? Math.max(1, Math.round(end * fps) - startFrame)
    : Math.max(1, durationInFrames - from);
  return (
    <Sequence from={from} durationInFrames={frames}>
      <SceneClock.Provider value={{ offset: startFrame }}>
        {animate ? <AnimatedFill offset={startFrame} animate={animate} className={className} style={style}>{children}</AnimatedFill>
          : <AbsoluteFill className={className} style={style}>{children}</AbsoluteFill>}
      </SceneClock.Provider>
    </Sequence>
  );
}

/** A <canvas> the size of the video, redrawn every frame: for many small marks (particles, rain, dots). */
export function FrameCanvas({ draw, style }: {
  draw: (ctx: CanvasRenderingContext2D, f: { width: number; height: number; time: number; frame: number }) => void;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();
  const time = useTime();
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.save();
    draw(ctx, { width, height, time, frame });
    ctx.restore();
  });
  return <canvas ref={ref} width={width} height={height} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", ...style }} />;
}
