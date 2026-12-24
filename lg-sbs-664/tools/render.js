// node tools/render.js            -> out/silent.mp4 + out/cues.json   (run tools/blender.py first)
// node tools/render.js 1.5 9 30   -> stills in out/still-*.jpg
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..'), OUT = path.join(root, 'out'), FRAMES = path.join(OUT, 'frames');
(async () => {
  const F = JSON.parse(fs.readFileSync(path.join(root, 'film.json')));
  const stills = process.argv.slice(2).map(Number);
  const idx = path.join(OUT, 'fridge/index.json');
  const frames = fs.existsSync(idx) ? JSON.parse(fs.readFileSync(idx)) : null;
  if (!frames) throw new Error('run tools/blender.py first');
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const open = async () => {
    const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on('pageerror', e => { console.error(e.message); process.exit(1); });
    await p.goto('file://' + path.join(root, 'index.html'));
    await p.evaluate(async ([F, frames]) => {
      build(F, frames);
      await Promise.all([...document.images].map(i => i.decode()));   // throws on a missing asset
      await document.fonts.ready;
    }, [F, frames]);
    return p;
  };
  const first = await open();
  const film = await first.evaluate(() => FILM);
  if (film.DUR < 50 || film.DUR > 60) throw new Error('duration outside 50-60 s: ' + film.DUR);
  fs.writeFileSync(path.join(OUT, 'cues.json'), JSON.stringify(film));
  const shot = async (p, t, file) => { await p.evaluate(t => seek(t), t); await p.screenshot({ path: file, type: 'jpeg', quality: 93 }); };
  if (stills.length) {
    for (const t of stills) await shot(first, t, path.join(OUT, `still-${t}.jpg`));
  } else {
    fs.rmSync(FRAMES, { recursive: true, force: true });
    fs.mkdirSync(FRAMES, { recursive: true });
    const n = Math.round(film.DUR * F.fps), W = 4;
    const pages = [first, ...await Promise.all([...Array(W - 1)].map(open))];
    await Promise.all(pages.map(async (p, w) => {
      for (let i = w; i < n; i += W) await shot(p, i / F.fps, path.join(FRAMES, `${String(i).padStart(5, '0')}.jpg`));
    }));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(F.fps), '-i', path.join(FRAMES, '%05d.jpg'), '-frames:v', String(n),
      '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', path.join(OUT, 'silent.mp4')]);
  }
  console.log('duration', film.DUR);
  await browser.close();
})();
