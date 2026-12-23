// node tools/render.js            -> out/silent.mp4 + out/cues.json
// node tools/render.js 1.5 9 30   -> stills in out/still-*.jpg
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..'), OUT = path.join(root, 'out'), FPS = 30;
const FEED = !!process.env.FEED, TAG = FEED ? '-feed' : '', FRAMES = path.join(OUT, 'frames' + TAG);
(async () => {
  const F = JSON.parse(fs.readFileSync(path.join(root, 'film.json')));
  const browser = await chromium.launch();
  const open = async () => {
    const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on('pageerror', e => { console.error(e.message); process.exit(1); });
    await p.goto('file://' + path.join(root, 'index.html'));
    await p.evaluate(async ([F, FEED]) => {
      window.FEED = FEED;
      build(F);
      await Promise.all([...document.images].map(i => i.decode()));   // throws on a missing asset
      await document.fonts.ready;
    }, [F, FEED]);
    return p;
  };
  fs.mkdirSync(FRAMES, { recursive: true });
  const first = await open();
  const film = await first.evaluate(() => FILM);
  if (film.DUR < 40 || film.DUR > 50) throw new Error('duration outside 40-50s: ' + film.DUR);
  fs.writeFileSync(path.join(OUT, 'cues.json'), JSON.stringify(film));
  const shot = async (p, t, file) => { await p.evaluate(t => seek(t), t); await p.screenshot({ path: file, type: 'jpeg', quality: 94 }); };
  const stills = process.argv.slice(2).map(Number);
  // safe-zone check: no visible text under the Reels UI (top 14%, bottom 35%) or off the sides
  const bad = await first.evaluate(() => {
    const { DUR, start, hits } = FILM, ends = [...Object.values(start).slice(1), DUR].map(v => v - .04), bad = new Set();
    const times = [0, ...ends, ...hits.map(h => h + .5)];
    for (let t = .3; t < DUR; t += .25) times.push(t);
    for (const t of times) {
      seek(t);
      const full = ends.includes(t) || t === 0 || hits.some(h => h + .5 === t);     // entrances finished
      for (const e of document.querySelectorAll(full ? '.title b,.title span,.chip,.big,.foot,.cap,.row,.cta,.tag,.name,.brand,.hero88,.face' : '.cap')) {
        let o = 1; for (let n = e; n && n.id !== 'stage'; n = n.parentElement) o *= +getComputedStyle(n).opacity;
        if (o < .99 || !e.getClientRects().length) continue;
        const range = document.createRange(); range.selectNodeContents(e);
        const q = e.matches('.title b,.title span,.big,.cap,.brand,.face') ? range.getBoundingClientRect() : e.getBoundingClientRect();
        if (q.left < 30 || q.right > 1050 || q.top < 262 || q.bottom > 1250)
          bad.add(`t=${t.toFixed(2)} ${e.className} "${e.textContent.slice(0, 24)}" x${q.left | 0}-${q.right | 0} y${q.top | 0}-${q.bottom | 0}`);
      }
    }
    return [...bad];
  });
  if (bad.length) console.log('OUTSIDE SAFE ZONE (' + bad.length + '):\n' + bad.slice(0, 25).join('\n'));
  if (stills.length) {
    for (const t of stills) await shot(first, t, path.join(OUT, `still${TAG}-${t}.jpg`));
  } else {
    const n = Math.round(film.DUR * FPS), W = 4;
    const pages = [first, ...await Promise.all([...Array(W - 1)].map(open))];
    await Promise.all(pages.map(async (p, w) => {
      for (let i = w; i < n; i += W) await shot(p, i / FPS, path.join(FRAMES, `${String(i).padStart(5, '0')}.jpg`));
    }));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(FRAMES, '%05d.jpg'), '-frames:v', String(n),
      '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', path.join(OUT, `silent${TAG}.mp4`)]);
  }
  console.log('duration', film.DUR.toFixed(2));
  await browser.close();
})();
