// node tools/render.js            -> out/silent.mp4 + out/cues.json
// node tools/render.js 1.5 9 30   -> stills in out/still-*.jpg
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..'), OUT = path.join(root, 'out'), FRAMES = path.join(OUT, 'frames');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp' };
(async () => {
  const F = JSON.parse(fs.readFileSync(path.join(root, 'film.json')));
  const files = { logo: 'assets/logo-subscribe.webp', pioneer: 'assets/logo-pioneer.webp' };
  for (const f of fs.readdirSync(path.join(root, 'assets/cut'))) files[f.slice(2, -4)] = 'assets/cut/' + f;
  for (const f of fs.readdirSync(path.join(root, 'assets/fridge'))) files[f.slice(0, -4)] = 'assets/fridge/' + f;
  const server = http.createServer((q, r) => {
    const file = path.join(root, decodeURIComponent(q.url.split('?')[0]));
    if (!file.startsWith(root) || !fs.existsSync(file)) { r.statusCode = 404; return r.end(); }
    r.setHeader('content-type', TYPES[path.extname(file)] || 'application/octet-stream');
    fs.createReadStream(file).pipe(r);
  }).listen(0);
  const stills = process.argv.slice(2).map(Number);
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const open = async () => {
    const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on('pageerror', e => { console.error(e.message); process.exit(1); });
    await p.goto(`http://localhost:${server.address().port}/index.html`);
    await p.evaluate(([F, files]) => build(F, files), [F, files]);
    return p;
  };
  const first = await open();
  const film = await first.evaluate(() => FILM);
  fs.writeFileSync(path.join(OUT, 'cues.json'), JSON.stringify(film));
  const bad = await first.evaluate(() => problems());
  console.log(bad.length ? 'TEXT CHECK:\n' + bad.join('\n') : 'text check: no overlapping or off-frame words');
  const shot = async (p, t, file) => {
    const url = await p.evaluate(t => { seek(t); return document.getElementById('c').toDataURL('image/jpeg', .93); }, t);
    fs.writeFileSync(file, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
  };
  if (stills.length) {
    for (const t of stills) await shot(first, t, path.join(OUT, `still-${t}.jpg`));
  } else {
    fs.rmSync(FRAMES, { recursive: true, force: true });
    fs.mkdirSync(FRAMES, { recursive: true });
    const n = Math.round(film.DUR * F.fps), WK = 4;
    const pages = [first, ...await Promise.all([...Array(WK - 1)].map(open))];
    await Promise.all(pages.map(async (p, w) => {
      for (let i = w; i < n; i += WK) await shot(p, i / F.fps, path.join(FRAMES, `${String(i).padStart(5, '0')}.jpg`));
    }));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(F.fps), '-i', path.join(FRAMES, '%05d.jpg'), '-frames:v', String(n),
      '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', path.join(OUT, 'silent.mp4')]);
  }
  console.log(JSON.stringify(Object.fromEntries(Object.entries(film.S).map(([k, v]) => [k, +v.a.toFixed(2)]))));
  await browser.close();
  server.close();
})();
