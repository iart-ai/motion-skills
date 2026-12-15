// 2-D kit shared by the scenes (kinetic type, pills, subtitles, callouts), from lg-inverter.
import * as M from './lib/motion.js';
const { W, E, prog, lerp, clamp, springU, SPRING, font, layout, glyph, text, rrect, TAU, FORMAT } = M;
export const C = { ink: '#16171A', paper: '#F4EFE6', card: '#FFFFFF', accent: '#A50034', grey: '#5B5D63', cold: '#3E9BD6', hot: '#F08A3C' };
export const DISPLAY = 'Display', UI = 'UI';
export const B = (t) => t / 0.46875;   // 128 bpm grid (beats.json)
export const sp = (t, t0, cfg = SPRING.snappy) => springU(B(t), B(t0), cfg);
export function kinetic(ctx, str, x, base, size, color, t0, t1, t, { align = 'left', weight = 900, fam = DISPLAY, track = -0.035, stagger = 0.022 } = {}) {
  if (t < t0 - 0.05 || t > t1 + 0.5) return 0;
  const f = font(size, weight, fam), L = layout(ctx, str, f, track * size);
  const x0 = align === 'center' ? x - L.width / 2 : x;
  const out = E.inBack(prog(t, t1, t1 + 0.35), 1.3);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, base - L.asc - size * 0.35, W, L.asc + size * 0.35 + L.desc + size * 0.12); ctx.clip();
  L.glyphs.forEach((gl, j) => {
    const k = sp(t, t0 + j * stagger, SPRING.bouncy);
    if (k <= 0) return;
    glyph(ctx, gl.ch, x0 + gl.cx, base + (1 - k) * size * 1.1 + out * size * 1.3, f, color);
  });
  ctx.restore();
  return L.width;
}
export function pill(ctx, str, x, y, t0, t1, t, { bg = C.accent, fg = '#fff', size = 34, align = 'left' } = {}) {
  const k = sp(t, t0), out = E.inCubic(prog(t, t1, t1 + 0.3));
  if (k <= 0 || out >= 1) return;
  const f = font(size, 700, UI);
  ctx.save();
  ctx.font = f; ctx.letterSpacing = `${size * 0.12}px`;
  const w = ctx.measureText(str).width + size * 1.1, h = size * 1.75;
  const px = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.globalAlpha = clamp(k * 1.5) * (1 - out);
  ctx.translate(px + w / 2, y + h / 2); ctx.scale(lerp(0.6, 1, clamp(k)), lerp(0.6, 1, clamp(k))); ctx.translate(-w / 2, -h / 2);
  rrect(ctx, 0, 0, w, h, h / 2); ctx.fillStyle = bg; ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(str, size * 0.55, h / 2 + 2);
  ctx.restore();
}
export function callout(ctx, str, p, dx, dy, t0, t1, t, { bg = C.ink, size = 38 } = {}) {
  const k = sp(t, t0, SPRING.bouncy), out = E.inCubic(prog(t, t1, t1 + 0.25));
  if (k <= 0 || out >= 1) return;
  const [ax, ay] = p, y = ay + dy;
  // keep the whole tag inside the safe area: slide it along x, the leader follows
  const fw = (ctx.font = font(size, 700, UI), ctx.letterSpacing = `${size * 0.1}px`, ctx.measureText(str).width + size * 1.1);
  const x = dx < 0 ? clamp(ax + dx, FORMAT.safe.x + fw, W - FORMAT.safe.x) : clamp(ax + dx, FORMAT.safe.x, W - FORMAT.safe.x - fw);
  ctx.save(); ctx.globalAlpha = clamp(k * 1.4) * (1 - out);
  // leader draws from the anchor out to the tag
  const lk = clamp(k);
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(lerp(ax, x, lk), lerp(ay, y, lk));
  ctx.lineWidth = 5; ctx.strokeStyle = bg; ctx.stroke();
  ctx.beginPath(); ctx.arc(ax, ay, 11, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  const f = font(size, 700, UI);
  ctx.font = f; ctx.letterSpacing = `${size * 0.1}px`;
  const w = ctx.measureText(str).width + size * 1.1, h = size * 1.8;
  const left = dx < 0;
  ctx.translate(x, y); ctx.scale(lk, lk);
  rrect(ctx, left ? -w : 0, -h / 2, w, h, 16); ctx.fillStyle = bg; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillText(str, (left ? -w : 0) + size * 0.55, 3);
  ctx.restore();
}
export function subtitle(ctx, t, SUBS) {
  let cur = null, t0 = 0;
  for (const [s, str] of SUBS) if (t >= s) { cur = str; t0 = s; }
  if (!cur) return;
  ctx.font = font(46, 700, UI);
  // long lines shrink to fit the safe width instead of running off the frame
  const size = Math.min(46, 46 * (W - 200) / ctx.measureText(cur).width), f = font(size, 700, UI);
  ctx.font = f;
  const w = ctx.measureText(cur).width;
  const k = sp(t, t0 - 0.04);
  const y = 1440 + (1 - k) * 24;
  ctx.save(); ctx.globalAlpha = clamp(k * 1.6);
  rrect(ctx, W / 2 - w / 2 - 26, y - size - 6, w + 52, size + 34, 18); ctx.fillStyle = 'rgba(18,18,20,0.86)'; ctx.fill();
  text(ctx, cur, W / 2, y, f, '#fff', 'center');
  ctx.restore();
}
