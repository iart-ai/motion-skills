// node tools/render.js            -> out/silent.mp4 + out/cues.json (2 samples per frame = 180° shutter motion blur)
// node tools/render.js 1.5 9 30   -> stills in out/still-*.jpg
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..'), OUT = path.join(root, 'out'), FRAMES = path.join(OUT, 'frames');
(async () => {
  const stills = process.argv.slice(2).map(Number), FPS = 30, WK = 4;
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  let film;
  const open = async () => {
    const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on('pageerror', e => { console.error(e.message); process.exit(1); });
    p.on('requestfailed', r => { console.error('missing', r.url()); process.exit(1); });
    await p.goto('file://' + path.join(root, 'index.html'));
    film = await p.evaluate(() => build());
    return p;
  };
  const shot = async (p, t, file) => { await p.evaluate(t => seek(t), t); await p.screenshot({ path: file, type: 'jpeg', quality: 92 }); };
  const first = await open();
  fs.writeFileSync(path.join(OUT, 'cues.json'), JSON.stringify(film));
  if (stills.length) {
    for (const t of stills) await shot(first, t, path.join(OUT, `still-${t}.jpg`));
  } else {
    const bad = await first.evaluate(() => problems());
    console.log(bad.length ? 'TEXT CHECK:\n' + bad.join('\n') : 'text check: ok');
    fs.rmSync(FRAMES, { recursive: true, force: true });
    fs.mkdirSync(FRAMES, { recursive: true });
    const n = Math.round(film.DUR * FPS) * 2;
    const pages = [await open(), ...await Promise.all([...Array(WK - 1)].map(open))];
    await Promise.all(pages.map(async (p, w) => {
      for (let i = w; i < n; i += WK) await shot(p, (Math.floor(i / 2) + (i % 2 ? .375 : .125)) / FPS, path.join(FRAMES, `${String(i).padStart(5, '0')}.jpg`));
    }));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS * 2), '-i', path.join(FRAMES, '%05d.jpg'),
      '-vf', "tmix=frames=2,select='mod(n\\,2)',setpts=N/(30*TB),noise=alls=3:allf=t+u", '-r', String(FPS), '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', path.join(OUT, 'silent.mp4')]);
  }
  await browser.close();
})();
