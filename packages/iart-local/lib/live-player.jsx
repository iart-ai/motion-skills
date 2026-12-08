// Runs inside /live: plays the project's film with @remotion/player and gives the page around it (same origin) a
// small API on window.iart: play, pause, seek, and the events ready / frame / play / pause / error.
import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Player } from "@remotion/player";

const listeners = new Set();
// Events go to listeners here and straight to the page around the frame, which may subscribe after "ready".
const emit = (type, data = {}) => {
  const ev = { type, ...data };
  for (const fn of listeners) fn(ev);
  try { if (window.parent !== window) window.parent.iartLiveEvent?.(ev, window); } catch { /* not our page */ }
};

// The compositions the project's Root declares, read by rendering it once into a detached node.
function readCompositions() {
  window.__iartComps = [];
  const Root = window.__iartRoot;
  if (!Root) throw new Error("src/index.ts did not call registerRoot().");
  const node = document.createElement("div");
  const root = createRoot(node);
  flushSync(() => root.render(React.createElement(Root)));
  root.unmount();
  return window.__iartComps;
}

async function resolveComposition() {
  const comps = readCompositions();
  const comp = comps.find((c) => c.id === "Main") ?? comps[0];
  if (!comp) throw new Error("The project declares no <Composition>.");
  let meta = { width: comp.width, height: comp.height, fps: comp.fps, durationInFrames: comp.durationInFrames, props: comp.defaultProps ?? {} };
  if (comp.calculateMetadata) {
    const calc = await comp.calculateMetadata({ defaultProps: meta.props, props: meta.props, abortSignal: new AbortController().signal, compositionId: comp.id, isRendering: false });
    meta = { ...meta, ...calc, props: calc?.props ?? meta.props };
  }
  const component = comp.component ?? (comp.lazyComponent ? React.lazy(comp.lazyComponent) : null);
  return { id: comp.id, component, ...meta };
}

const Live = forwardRef(function Live({ comp, startFrame }, ref) {
  const player = useRef(null);
  useImperativeHandle(ref, () => player.current, []);
  useEffect(() => {
    const p = player.current;
    if (!p) return;
    if (startFrame) p.seekTo(Math.min(startFrame, comp.durationInFrames - 1));
    const onFrame = (e) => emit("frame", { frame: e.detail.frame });
    const onPlay = () => emit("play");
    const onPause = () => emit("pause");
    const onError = (e) => emit("error", { message: String(e.detail?.error?.message ?? e.detail?.error ?? "error") });
    p.addEventListener("frameupdate", onFrame);
    p.addEventListener("seeked", onFrame);
    p.addEventListener("play", onPlay);
    p.addEventListener("pause", onPause);
    p.addEventListener("error", onError);
    emit("ready", { fps: comp.fps, durationInFrames: comp.durationInFrames, width: comp.width, height: comp.height, frame: p.getCurrentFrame() });
    return () => {
      p.removeEventListener("frameupdate", onFrame); p.removeEventListener("seeked", onFrame);
      p.removeEventListener("play", onPlay); p.removeEventListener("pause", onPause); p.removeEventListener("error", onError);
    };
  }, [comp, startFrame]);
  return (
    <Player ref={player} component={comp.component} inputProps={comp.props} durationInFrames={comp.durationInFrames}
      fps={comp.fps} compositionWidth={comp.width} compositionHeight={comp.height} acknowledgeRemotionLicense
      style={{ width: "100%", height: "100%" }} clickToPlay={false} doubleClickToFullscreen={false} spaceKeyToPlayOrPause={false}
      numberOfSharedAudioTags={8}
      errorFallback={({ error }) => { emit("error", { message: String(error?.message ?? error) }); return null; }} />
  );
});

export async function mount() {
  const el = document.getElementById("stage");
  const ref = React.createRef();
  const embedded = new URLSearchParams(location.search).has("embed");
  const startFrame = embedded ? 0 : Number(sessionStorage.getItem("iart-frame") || 0);
  const wasPlaying = !embedded && sessionStorage.getItem("iart-playing") === "1";
  window.iart = {
    on: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    play: () => ref.current?.play(),
    pause: () => ref.current?.pause(),
    seek: (frame) => ref.current?.seekTo(frame),
    mute: (on) => (on ? ref.current?.mute() : ref.current?.unmute()),
    frame: () => ref.current?.getCurrentFrame() ?? 0,
    playing: () => !!ref.current?.isPlaying(),
    keep: () => { // called before a reload, so the next build opens on the same frame
      sessionStorage.setItem("iart-frame", String(ref.current?.getCurrentFrame() ?? 0));
      sessionStorage.setItem("iart-playing", ref.current?.isPlaying() ? "1" : "0");
    },
  };
  try {
    const comp = await resolveComposition();
    window.iart.meta = comp;
    el.style.aspectRatio = `${comp.width} / ${comp.height}`;
    createRoot(el).render(<Live ref={ref} comp={comp} startFrame={startFrame} />);
    if (wasPlaying) requestAnimationFrame(() => ref.current?.play());
  } catch (e) {
    window.iart.failed = String(e.message || e);
    emit("error", { message: window.iart.failed });
  }
}
