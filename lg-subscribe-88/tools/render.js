// node tools/render.js            -> out/silent.mp4 + out/cues.json
// node tools/render.js 1.5 9 30   -> stills in out/still-*.jpg
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..'), OUT = path.join(root, 'out'), FPS = 30;
(async () => {
  const F = JSON.parse(fs.readFileSync(path.join(root, 'film.json')));
  const browser = await chromium.launch();
  const open = async () => {
    const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on('pageerror', e => { console.error(e.message); process.exit(1); });
    await p.goto('file://' + path.join(root, 'index.html'));
    await p.evaluate(async F => {
      build(F);
      await Promise.all([...document.images].map(i => i.decode()));   // throws on a missing asset
      await document.fonts.ready;
    }, F);
    return p;
  };
  fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });
  const first = await open();
  const film = await first.evaluate(() => FILM);
  if (film.DUR < 40 || film.DUR > 50) throw new Error('duration outside 40-50s: ' + film.DUR);
  fs.writeFileSync(path.join(OUT, 'cues.json'), JSON.stringify(film));
  const shot = async (p, t, file) => { await p.evaluate(t => seek(t), t); await p.screenshot({ path: file, type: 'jpeg', quality: 94 }); };
  const stills = process.argv.slice(2).map(Number);
  if (stills.length) {
    for (const t of stills) await shot(first, t, path.join(OUT, `still-${t}.jpg`));
  } else {
    const n = Math.round(film.DUR * FPS), W = 4;
    const pages = [first, ...await Promise.all([...Array(W - 1)].map(open))];
    await Promise.all(pages.map(async (p, w) => {
      for (let i = w; i < n; i += W) await shot(p, i / FPS, path.join(OUT, 'frames', `${String(i).padStart(5, '0')}.jpg`));
    }));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(OUT, 'frames', '%05d.jpg'), '-frames:v', String(n),
      '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', path.join(OUT, 'silent.mp4')]);
  }
  console.log('duration', film.DUR.toFixed(2));
  await browser.close();
})();
