#!/usr/bin/env node
// iart-local: make a video by chatting with a coding agent (Claude Code or Codex); the film plays live next to the chat
// and every saved version is kept.
import { createServer } from "node:http";
import { spawn } from "node:child_process";
// cross-spawn: on Windows, quotes arguments for .cmd shims (claude.cmd, codex.cmd, npx.cmd) instead of a raw shell.
import xspawn from "cross-spawn";
import { cpSync, createWriteStream, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { pipeline } from "node:stream/promises";
import { createHash, randomBytes } from "node:crypto";
import { homedir } from "node:os";
import { basename, delimiter, dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createLive, sendFile } from "../lib/live.mjs";
import { AGENTS } from "../lib/agents.mjs";
import { EXIT } from "../lib/remote.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { version: VERSION } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const args = process.argv.slice(2);
if (args.includes("--version") || args.includes("-v")) { console.log(VERSION); process.exit(0); }
if (args.includes("--help") || args.includes("-h")) {
  console.log(`iart-local ${VERSION}: make a video by chatting with Claude Code or Codex.

  iart-local [folder] [--agent claude|codex] [--model <model>] [--context <folder>] [--port 5170] [--no-open]

  folder     the video's folder: empty or new for a new video (default: this folder)
  --agent    the coding agent to run (default: Claude Code if installed, else Codex)
  --model    the agent's model (Claude: sonnet, opus, haiku or a full id; Codex: its model names)
  --context  a folder the agent may read for material (notes, data, a repo), never write

Voice and images need keys, read from the environment or ~/.iart-local/.env:
  ELEVENLABS_API_KEY   narration (iart-tts)
  GEMINI_API_KEY       generated pictures (iart-image)
Without them the agent makes films in code only.`);
  process.exit(0);
}
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const optValues = new Set(["--model", "--context", "--port", "--agent"].map((n) => args.indexOf(n) + 1).filter((i) => i > 0));
const project = resolve(args.find((a, i) => !a.startsWith("--") && !optValues.has(i)) ?? ".");
const context = opt("--context") && resolve(opt("--context"));
const fail = (msg) => { console.error(msg); process.exit(1); };
const win = process.platform === "win32";

// ---------- what this needs on the computer ----------
const has = (cmd) => xspawn.sync(cmd, ["--version"], { stdio: "ignore" }).status === 0;
const agentName = opt("--agent") ?? (has("claude") ? "claude" : has("codex") ? "codex" : "claude");
if (!AGENTS[agentName]) fail(`--agent is claude or codex, not ${agentName}.`);
const model = opt("--model") ?? (agentName === "claude" ? "sonnet" : undefined);
if (!has(agentName)) fail(`iart-local runs ${agentName === "claude" ? "Claude Code" : "Codex"}, which isn't installed.\n` +
  (agentName === "claude" ? "Install it (https://docs.claude.com/en/docs/claude-code/setup) and run `claude` once to sign in."
    : "Install it (npm install -g @openai/codex) and run `codex` once to sign in.") + "\nThen try again.");
if (!has("git")) fail("iart-local keeps versions with git, which isn't installed. Install git, then try again.");
if (context && !existsSync(context)) fail(`--context ${context} doesn't exist.`);

// Child processes find iart-save / iart-tts / iart-image here, and don't think they run inside another Claude Code.
const env = { ...process.env, PATH: `${join(root, "bin")}${delimiter}${process.env.PATH}` };
delete env.CLAUDECODE;
delete env.CLAUDE_CODE_ENTRYPOINT;
// No MCP servers: the user's claude.ai connectors spend credits on their own. Voice and images go through iart-tts / iart-image.
env.ENABLE_CLAUDEAI_MCP_SERVERS = "false";

// Voice and image keys: from the environment, else ~/.iart-local/.env (or the file IART_ENV names). Only these keys
// are read, and the file sits outside the project, so the agent never reads it and git never saves it.
const stateDir = join(homedir(), ".iart-local");
// IART_TTS_MODEL / IART_IMAGE_MODEL swap the voice or image model (defaults: eleven_v4, gemini-3.1-flash-lite-image).
const KEYS = { ELEVENLABS_API_KEY: "ELEVENLABS_API_KEY", GEMINI_API_KEY: "GEMINI_KEY", GEMINI_KEY: "GEMINI_KEY",
  IART_TTS_MODEL: "IART_TTS_MODEL", IART_IMAGE_MODEL: "IART_IMAGE_MODEL" };
for (const file of [process.env.IART_ENV, join(stateDir, ".env")]) {
  if (!file || !existsSync(file)) continue;
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const m = line.match(/^\s*(?:export\s+)?([A-Z_]+)\s*=\s*(.*)$/);
    if (m && KEYS[m[1]] && !env[KEYS[m[1]]]) env[KEYS[m[1]]] = m[2].trim().replace(/^(["'])(.*)\1$/, "$2");
  }
}
if (env.GEMINI_API_KEY && !env.GEMINI_KEY) env.GEMINI_KEY = env.GEMINI_API_KEY;
const voice = !!env.ELEVENLABS_API_KEY, images = !!env.GEMINI_KEY;
// The iart-* tools run in this process's environment, with the keys. The agent gets none of them: its iart-* commands
// hand their work back here (lib/remote.mjs), authenticated by a token that lives only as long as this server.
const token = randomBytes(16).toString("hex");
const toolEnv = { ...env, IART_LOCAL_DIRECT: "1" };
const agentEnv = { ...env, IART_LOCAL_TOKEN: token };
for (const k of ["ELEVENLABS_API_KEY", "GEMINI_KEY", "GEMINI_API_KEY"]) delete agentEnv[k];

// ---------- set up the folder ----------
function run(cmd, cmdArgs) {
  const r = xspawn.sync(cmd, cmdArgs, { cwd: project, env, stdio: "inherit" });
  if (r.status !== 0) fail(`\n${cmd} ${cmdArgs.join(" ")} failed.`);
}
mkdirSync(project, { recursive: true });
const empty = readdirSync(project).every((f) => f.startsWith("."));
const pkg = join(project, "package.json");
const isRemotion = existsSync(pkg) && /"remotion"/.test(readFileSync(pkg, "utf8"));
if (!empty && !isRemotion) fail(`${project} isn't a video project (no Remotion in package.json, not empty).\n` +
  "Make the video in its own folder and read this one as material:\n" +
  `  iart-local ~/Videos/<name> --context ${project}`);
if (empty) {
  console.log(`New video in ${project}`);
  cpSync(join(root, "template"), project, { recursive: true });
  // npm drops files named .gitignore from packages, so the template carries it as "gitignore".
  renameSync(join(project, "gitignore"), join(project, ".gitignore"));
}
if (!existsSync(join(project, ".git"))) run("git", ["init", "-q"]);
if (!existsSync(join(project, "node_modules"))) {
  console.log("Installing packages (first run only) …");
  run("npm", ["install", "--no-audit", "--no-fund", "--loglevel=error"]);
}
// Remotion fetches its browser on a project's first render (about 200 MB): fetch it now, while the user types.
if (!existsSync(join(project, "node_modules/.remotion"))) {
  xspawn("npx", ["remotion", "browser", "ensure"], { cwd: project, env, stdio: "ignore" }).on("error", () => {});
}

// ---------- chat history, kept outside the project ----------
mkdirSync(stateDir, { recursive: true });
const key = createHash("sha1").update(project).digest("hex").slice(0, 12);
const stateFile = join(stateDir, key + ".json");
let state = existsSync(stateFile) ? JSON.parse(readFileSync(stateFile, "utf8")) : {};
state.project = project;
state.events ??= [];
// A session belongs to one agent: switching agents keeps the chat on screen and starts a new session.
if (state.agent !== agentName) Object.assign(state, { agent: agentName, sessionId: null });
const saveState = () => writeFileSync(stateFile, JSON.stringify(state));

function title() {
  try {
    const first = readFileSync(join(project, "README.md"), "utf8").split("\n")[0];
    if (first.startsWith("# ") && first.slice(2).trim() !== "Untitled video") return first.slice(2).trim();
  } catch { /* no README */ }
  return basename(project);
}

// ---------- versions, written by iart-save ----------
const versionsFile = join(project, ".iart-local/versions.json");
const versions = () => { try { return JSON.parse(readFileSync(versionsFile, "utf8")); } catch { return []; } };

// The live draft (the code as it is now) and the project's assets, served for the player.
const live = createLive({ project, root });

// ---------- the agent ----------
// The craft guide and its technique examples, the same for every project.
const CRAFT = readFileSync(join(root, "context/craft.md"), "utf8") +
  `\n\nThe examples are in ${join(root, "context/references")}; the template, with src/motion.tsx, is in ${join(root, "template")}.`;
// Claude Code also refuses `iart-save` until it has Read frames rendered after its last change (check-frames.mjs);
// iart-save itself refuses until stills newer than the last change exist, for every agent.
const HOOKS = JSON.stringify({ hooks: { PreToolUse: [{ matcher: "Bash",
  hooks: [{ type: "command", command: `node ${JSON.stringify(join(root, "lib/check-frames.mjs"))}` }] }] } });
const look = agentName === "codex" ? "open each PNG with your image viewing tool" : "Read each PNG";
const SYSTEM = "You are running inside iart-local, a chat next to a video player. This folder is the video the user " +
  "is making: build and edit it here, never in a new folder. The player shows the code live as you edit it, and each " +
  "saved version. A message that starts with \"At v3 0:02.5:\" is about that moment of version 3; \"At the draft 0:02.5:\" " +
  "is about that moment of the code as it is now. \"(marked at x 40%, y 62%: .iart-local/notes/<file>.png)\" means the user " +
  `marked that spot on that frame; the PNG is the frame with the spot circled: ${look} before you change anything. ` +
  "Save each finished change with `iart-save` (section 4 of the guide below); the player shows it as the next version. " +
  "Each version is a git tag: to bring the folder back to exactly how v2 was, run `git restore --source=v2 -- .`, look at " +
  "stills, then save. Never run `git commit`, " +
  "`git reset` or `git stash` yourself. " +
  (agentName === "claude" ? "Write and change files with the Write and Edit tools, never with shell redirection, heredocs " +
    "or `sed -i`: the safety check here blocks those. " : "") +
  `To look at a picture (a still you rendered, the user's file), ${look}. ` +
  (voice ? "Narration is recorded with `iart-tts` (section 3 of the guide says how); never use macOS `say` or another voice. "
    : "Narration is off: no ElevenLabs key is set. Make the film without a voice, and if the user asks for one, tell them " +
      "to put ELEVENLABS_API_KEY=… in ~/.iart-local/.env and restart iart-local. Never use macOS `say` or another voice. ") +
  (images ? "Pictures are made with `iart-image` (section 3). "
    : "Generated pictures are off: no Gemini key is set. Draw in code or use the user's files; if the user asks for a " +
      "generated picture, tell them to put GEMINI_API_KEY=… in ~/.iart-local/.env and restart iart-local. ") +
  "Reply in the user's language, briefly." +
  (context ? ` The user's own material (plans, notes, data) is in ${context}: read it for facts, numbers and wording, ` +
    "but never write, move or delete anything there." : "");
// Folders the agent reads outside the project. Claude Code needs them named; Codex's sandbox already reads everywhere.
const agent = AGENTS[agentName]({ project, model, system: SYSTEM + "\n\n" + CRAFT, hooks: HOOKS,
  readDirs: [join(root, "context/references"), join(root, "template"), ...(context ? [context] : [])] });

// ---------- chat events, streamed to every open page ----------
const listeners = new Set();
const broadcast = (ev, id) => { for (const res of listeners) res.write(`${id != null ? `id: ${id}\n` : ""}data: ${JSON.stringify(ev)}\n\n`); };
const record = (ev) => { state.events.push(ev); broadcast(ev, state.events.length - 1); };
let running = null;

async function chat(req, res) {
  if (running) { res.writeHead(409); return res.end("The last message is still running."); }
  let body = "";
  for await (const chunk of req) body += chunk;
  let prompt;
  try { prompt = String(JSON.parse(body).prompt ?? "").trim(); } catch { /* bad body */ }
  if (!prompt) { res.writeHead(400); return res.end("Empty message."); }

  const turn = { started: Date.now(), session: state.sessionId, finished: false };
  record({ kind: "user", text: prompt, at: turn.started });
  const child = xspawn(agent.command, agent.args(prompt, state.sessionId), { cwd: project, env: agentEnv, stdio: ["ignore", "pipe", "pipe"] });
  running = child;
  broadcast({ kind: "busy", on: true });
  res.writeHead(202, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ ok: true }));

  let buf = "", err = "", stopped = false;
  child.stdout.on("data", (d) => {
    buf += d;
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line.startsWith("{")) continue;
      let ev;
      try { ev = JSON.parse(line); } catch { continue; }
      for (const out of agent.parse(ev, turn)) record(out);
      if (turn.session) state.sessionId = turn.session;
      // Codex can stay up after its turn ends; nothing more is coming.
      if (turn.finished) setTimeout(() => child.exitCode == null && child.kill("SIGTERM"), 1500);
    }
  });
  child.stderr.on("data", (d) => { err += d; });
  child.on("error", (e) => { err += String(e.message); });
  child.stop = () => { stopped = true; child.kill("SIGTERM"); };
  child.on("close", (code) => {
    running = null;
    if (stopped) record({ kind: "error", text: "Stopped." });
    else if (!turn.finished) record({ kind: "error", text: (err.trim() || `${agent.name} stopped (exit ${code}).`).slice(-800) });
    if (!turn.finished) record({ kind: "done", seconds: Math.round((Date.now() - turn.started) / 1000) });
    saveState();
    broadcast({ kind: "busy", on: false });
  });
}

function events(req, res) {
  // A reconnecting EventSource sends the last id it got; a fresh page asks from=0.
  const last = req.headers["last-event-id"];
  const from = last != null ? Number(last) + 1 : Number(new URL(req.url, "http://x").searchParams.get("from") ?? 0);
  res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store", Connection: "keep-alive" });
  for (let i = Math.max(0, from); i < state.events.length; i++) res.write(`id: ${i}\ndata: ${JSON.stringify(state.events[i])}\n\n`);
  res.write(`data: ${JSON.stringify({ kind: "busy", on: !!running })}\n\n`);
  listeners.add(res);
  const ping = setInterval(() => res.write(": ping\n\n"), 25_000);
  req.on("close", () => { listeners.delete(res); clearInterval(ping); });
}

// ---------- files the user drops into the chat → assets/imported/; marked frames → .iart-local/notes/ ----------
async function upload(req, res) {
  const q = new URL(req.url, "http://x").searchParams;
  const raw = q.get("name") ?? "file";
  const notes = q.get("to") === "notes";
  const dot = raw.lastIndexOf(".");
  const stem = (dot > 0 ? raw.slice(0, dot) : raw).replace(/[^\p{L}\p{N}_-]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "file";
  const ext = dot > 0 ? raw.slice(dot).toLowerCase().replace(/[^.a-z0-9]/g, "") : "";
  const rel = notes ? ".iart-local/notes" : "assets/imported";
  const dir = join(project, rel);
  mkdirSync(dir, { recursive: true });
  let name = stem + ext;
  for (let i = 2; existsSync(join(dir, name)); i++) name = `${stem}-${i}${ext}`;
  await pipeline(req, createWriteStream(join(dir, name)));
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ path: `${rel}/${name}` }));
}

// ---------- a frame of the draft, for a spot the user marks on it (a saved version's frame comes from its video) ----------
// Rendered outside assets/scratch, so it never counts as the agent having looked (iart-save's check).
async function still(req, res) {
  let body = "";
  for await (const chunk of req) body += chunk;
  const t = Number(JSON.parse(body || "{}").t);
  if (!(t >= 0)) { res.writeHead(400); return res.end("Give t in seconds."); }
  const out = await new Promise((done) => {
    const child = spawn(process.execPath, [join(root, "bin/iart-render"), "still", `${t.toFixed(2)}s`, "--out", ".iart-local/notes/draft"],
      { cwd: project, env: toolEnv, stdio: ["ignore", "pipe", "ignore"] });
    let text = "";
    child.stdout.on("data", (d) => { text += d; });
    child.on("close", (code) => done(code === 0 ? text.trim().split(/\s+/)[0] : null));
  });
  if (!out) { res.writeHead(422); return res.end("The draft didn't render."); }
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ url: "/notes/" + out.replace(/^\.iart-local\/notes\//, "") }));
}

// ---------- the iart-* tools, run here for the agent ----------
const TOOLS = new Set(["iart-save", "iart-render", "iart-tts", "iart-image"]);
async function tool(req, res) {
  if (req.headers["x-iart-token"] !== token) { res.writeHead(403); return res.end("Not started by this iart-local."); }
  let body = "";
  for await (const chunk of req) body += chunk;
  const { tool: name, args = [], cwd } = JSON.parse(body || "{}");
  if (!TOOLS.has(name) || !Array.isArray(args)) { res.writeHead(400); return res.end(`Unknown tool ${name}.`); }
  const r = cwd && resolve(cwd);
  const dir = r && (r === project || r.startsWith(project + sep)) ? r : project;
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
  const child = spawn(process.execPath, [join(root, "bin", name), ...args.map(String)], { cwd: dir, env: toolEnv, stdio: ["ignore", "pipe", "pipe"] });
  child.stdout.on("data", (d) => res.write(d));
  child.stderr.on("data", (d) => res.write(d));
  child.on("close", (code) => res.end(`${EXIT}${code ?? 1}\n`));
  req.on("close", () => { if (child.exitCode == null && !res.writableEnded) child.kill("SIGTERM"); });
}

// ---------- HTTP ----------
// Only this machine's browser tab and the agent's tools may talk to the server: the Host must be ours (no DNS
// rebinding) and a browser request must come from our own page (no other site can drive the agent).
const ours = (host) => host === `127.0.0.1:${port}` || host === `localhost:${port}`;
const server = createServer(async (req, res) => {
  const path = req.url.split("?")[0];
  const origin = req.headers.origin;
  if (!ours(req.headers.host) || (origin && !ours(origin.replace(/^https?:\/\//, "")))) { res.writeHead(403); return res.end(); }
  if (req.method === "POST" && path !== "/upload" && path !== "/tool" && !/json/.test(req.headers["content-type"] ?? "")) { res.writeHead(415); return res.end(); }
  try {
    if (req.method === "POST" && path === "/tool") return await tool(req, res);
    if (req.method === "GET" && path === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
      return res.end(readFileSync(join(root, "web/index.html")));
    }
    if (req.method === "GET" && path === "/state") {
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ title: title(), agent: agent.name, model: model ?? null, busy: !!running, key, voice, images,
        context: context ? basename(context) : null, version: VERSION }));
    }
    if (req.method === "GET" && path === "/events") return events(req, res);
    if (req.method === "GET" && path === "/api/versions") {
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ versions: versions() }));
    }
    const m = path.match(/^\/(video|poster)\/(v\d+)$/);
    if (req.method === "GET" && m) return sendFile(req, res, join(project, ".iart-local/versions", `${m[2]}.${m[1] === "video" ? "mp4" : "jpg"}`));
    if (req.method === "GET" && path.startsWith("/notes/")) {
      const base = join(project, ".iart-local/notes");
      const file = join(base, decodeURIComponent(path.slice("/notes/".length)));
      if (!file.startsWith(base + sep)) { res.writeHead(403); return res.end(); }
      return sendFile(req, res, file);
    }
    if (req.method === "GET" && (path === "/live" || path.startsWith("/live/") || path.startsWith("/assets/"))) return await live.handle(req, res, path);
    if (req.method === "POST" && path === "/chat") return await chat(req, res);
    if (req.method === "POST" && path === "/stop") { running?.stop(); return res.end("ok"); }
    if (req.method === "POST" && path === "/new") {
      if (running) { res.writeHead(409); return res.end("busy"); }
      state = { project, agent: agentName, sessionId: null, events: [] };
      saveState();
      broadcast({ kind: "reset" });
      return res.end("ok");
    }
    if (req.method === "POST" && path === "/upload") return await upload(req, res);
    if (req.method === "POST" && path === "/still") return await still(req, res);
    res.writeHead(404);
    res.end();
  } catch (e) {
    console.error(e);
    if (!res.headersSent) res.writeHead(500);
    res.end(String(e.message || e));
  }
});

const quit = () => { running?.kill("SIGTERM"); live.dispose(); process.exit(0); };
process.on("SIGINT", quit);
process.on("SIGTERM", quit);

function openBrowser(url) {
  const [cmd, cmdArgs] = process.platform === "darwin" ? ["open", [url]]
    : win ? ["cmd", ["/c", "start", "", url]] : ["xdg-open", [url]];
  spawn(cmd, cmdArgs, { stdio: "ignore", detached: true }).on("error", () => {}).unref();
}

let port = Number(opt("--port") ?? 5170);
server.on("error", (e) => {
  if (e.code !== "EADDRINUSE") throw e;
  server.listen(++port, "127.0.0.1");
});
server.once("listening", () => {
  const url = `http://127.0.0.1:${port}/`;
  agentEnv.IART_LOCAL_URL = `http://127.0.0.1:${port}`;
  console.log(`\n  ${title()}  →  ${url}\n  ${agent.name}${model ? ` (${model})` : ""} · Ctrl-C to stop`);
  if (!voice || !images) console.log(`  No ${[!voice && "ElevenLabs", !images && "Gemini"].filter(Boolean).join(" or ")} key: ` +
    `${[!voice && "narration", !images && "generated pictures"].filter(Boolean).join(" and ")} off (see iart-local --help).`);
  if (!args.includes("--no-open")) openBrowser(url);
  live.warm(); // build the draft now, so it is ready when the page asks
});
server.listen(port, "127.0.0.1");
