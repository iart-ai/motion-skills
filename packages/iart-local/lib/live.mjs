// The live draft: the project's own src/, bundled with esbuild and played with @remotion/player, rebuilt on every save
// of a file. It answers /live (the player page), /live/bundle.js|css, /live/events (rebuilds, as server-sent events)
// and /assets/* (what staticFile() points at).
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { extname, join, sep } from "node:path";

const TYPES = { ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".m4a": "audio/mp4",
  ".mp4": "video/mp4", ".webm": "video/webm", ".mov": "video/quicktime", ".json": "application/json", ".woff2": "font/woff2",
  ".woff": "font/woff", ".ttf": "font/ttf", ".otf": "font/otf" };

/** A file with Range support (video and audio seek with it). */
export function sendFile(req, res, file, type = TYPES[extname(file).toLowerCase()] ?? "application/octet-stream") {
  if (!existsSync(file) || !statSync(file).isFile()) { res.writeHead(404); return res.end(); }
  const size = statSync(file).size;
  const headers = { "Content-Type": type, "Accept-Ranges": "bytes", "Cache-Control": "no-store" };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
  if (!m) { res.writeHead(200, { ...headers, "Content-Length": size }); return createReadStream(file).pipe(res); }
  const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
  const end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  if (start > end || start >= size) { res.writeHead(416, { "Content-Range": `bytes */${size}` }); return res.end(); }
  res.writeHead(206, { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": end - start + 1 });
  createReadStream(file, { start, end }).pipe(res);
}

export function createLive({ project, root }) {
  const dir = join(project, ".iart-local/live");
  const out = join(dir, "out");
  const clients = new Set();
  let ctx = null, starting = null, last = { ok: false, errors: [], at: 0 };

  const broadcast = (data) => { for (const res of clients) res.write(`data: ${JSON.stringify(data)}\n\n`); };

  function entryFile() {
    for (const f of ["src/index.ts", "src/index.tsx", "src/index.js", "src/index.jsx"]) if (existsSync(join(project, f))) return join(project, f);
    return null;
  }

  async function start() {
    const entry = entryFile();
    if (!entry) { last = { ok: false, errors: ["This project has no src/index.ts that calls registerRoot()."], at: Date.now() }; return; }
    const req = createRequire(join(project, "package.json"));
    let esbuild, remotionEsm;
    try {
      esbuild = req("esbuild");
      remotionEsm = join(req.resolve("remotion/package.json"), "..", "dist/esm/index.mjs");
      req.resolve("@remotion/player");
    } catch (e) {
      last = { ok: false, errors: [`The live draft needs this project's packages: ${e.message.split("\n")[0]}. Run npm install.`], at: Date.now() };
      return;
    }
    mkdirSync(out, { recursive: true });
    // The project's `remotion` import, with registerRoot and <Composition> caught so the draft can read the film's
    // size, fps and length; everything else is Remotion itself, the same instance the player uses.
    writeFileSync(join(dir, "remotion-shim.js"), `export * from ${JSON.stringify(remotionEsm)};
import React from "react";
const add = (props) => { (window.__iartComps ||= []).push(props); return null; };
export const Composition = (props) => add(props);
export const Still = (props) => add({ ...props, durationInFrames: 1, fps: props.fps ?? 30 });
export const Folder = ({ children }) => React.createElement(React.Fragment, null, children);
export const registerRoot = (component) => { window.__iartRoot = component; };
`);
    writeFileSync(join(dir, "entry.jsx"), `import ${JSON.stringify(entry)};
import { mount } from ${JSON.stringify(join(root, "lib/live-player.jsx"))};
mount();
`);
    const srcDir = join(project, "src") + sep;
    const shim = join(dir, "remotion-shim.js");
    ctx = await esbuild.context({
      entryPoints: [join(dir, "entry.jsx")], bundle: true, outdir: out, entryNames: "bundle", format: "esm",
      jsx: "automatic", sourcemap: "linked", logLevel: "silent", target: "es2022", absWorkingDir: project,
      // The player file lives in the iart-local package, but its imports must come from the project's node_modules.
      nodePaths: [join(project, "node_modules")],
      // Production React: a third of the size and parse time; build errors still come from esbuild in full.
      define: { "process.env.NODE_ENV": '"production"' }, minify: true,
      loader: { ".png": "file", ".jpg": "file", ".jpeg": "file", ".webp": "file", ".gif": "file", ".svg": "file",
        ".mp3": "file", ".wav": "file", ".mp4": "file", ".woff2": "file", ".woff": "file", ".ttf": "file", ".otf": "file" },
      publicPath: "/live/out",
      plugins: [{
        name: "iart-live",
        setup(build) {
          build.onResolve({ filter: /^remotion$/ }, (args) => (args.importer.startsWith(srcDir) ? { path: shim } : undefined));
          build.onEnd((result) => {
            last = { ok: result.errors.length === 0, at: Date.now(),
              errors: result.errors.map((e) => `${e.location ? `${e.location.file.replace(project + sep, "")}:${e.location.line}: ` : ""}${e.text}`) };
            broadcast(last);
          });
        },
      }],
    });
    await ctx.rebuild().catch(() => {});
    await ctx.watch();
  }

  const ensure = () => (starting ??= start().catch((e) => { last = { ok: false, errors: [String(e.message || e)], at: Date.now() }; }));

  async function handle(req, res, path) {
    if (path === "/live") {
      ensure();
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
      return res.end(readFileSync(join(root, "web/live.html")));
    }
    if (path === "/live/events") {
      await ensure();
      res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store", Connection: "keep-alive" });
      res.write(`data: ${JSON.stringify({ ...last, hello: true })}\n\n`);
      clients.add(res);
      req.on("close", () => clients.delete(res));
      return;
    }
    if (path === "/live/out/bundle.css" && (await ensure(), !existsSync(join(out, "bundle.css")))) {
      res.writeHead(200, { "Content-Type": "text/css", "Cache-Control": "no-store" });
      return res.end(); // the project imports no CSS
    }
    if (path.startsWith("/live/out/")) {
      await ensure();
      const file = join(out, decodeURIComponent(path.slice("/live/out/".length)));
      if (!file.startsWith(out + sep)) { res.writeHead(403); return res.end(); }
      return sendFile(req, res, file);
    }
    if (path.startsWith("/assets/")) {
      const base = join(project, "assets");
      const file = join(base, decodeURIComponent(path.slice("/assets/".length)));
      if (!file.startsWith(base + sep)) { res.writeHead(403); return res.end(); }
      return sendFile(req, res, file);
    }
    return false;
  }

  return { handle, warm: ensure, dispose: () => ctx?.dispose() };
}
