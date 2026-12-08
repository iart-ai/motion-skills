#!/usr/bin/env node
// iart-local: make a video by chatting with Claude Code; every version is kept and plays next to the chat.
// Usage: iart-local [folder] [--model sonnet] [--context <folder to read from>] [--port 5170] [--no-open]
import { createServer } from "node:http";
import { spawn, spawnSync } from "node:child_process";
import { cpSync, createReadStream, createWriteStream, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from "node:fs";
import { pipeline } from "node:stream/promises";
import { createHash } from "node:crypto";
import { homedir } from "node:os";
import { basename, delimiter, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log(`iart-local [folder] [--model sonnet] [--context <folder>] [--port 5170] [--no-open]

  folder     the video's folder: empty or new for a new video (default: this folder)
  --model    the Claude model Claude Code runs (sonnet, opus, haiku or a full id)
  --context  a folder the agent may read for material (notes, data, a repo), never write

Voice and images need keys, read from the environment or ~/.iart-local/.env:
  ELEVENLABS_API_KEY   narration (iart-tts)
  GEMINI_API_KEY       generated pictures (iart-image)
Without them the agent makes films in code only.`);
  process.exit(0);
}
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const optValues = new Set(["--model", "--context", "--port"].map((n) => args.indexOf(n) + 1).filter((i) => i > 0));
const project = resolve(args.find((a, i) => !a.startsWith("--") && !optValues.has(i)) ?? ".");
const model = opt("--model") ?? "sonnet";
// A folder the agent may read for material (plans, notes, data) but never writes to.
const context = opt("--context") && resolve(opt("--context"));
const fail = (msg) => { console.error(msg); process.exit(1); };

// ---------- what this needs on the computer ----------
const has = (cmd) => spawnSync(cmd, ["--version"], { stdio: "ignore", shell: process.platform === "win32" }).status === 0;
if (!has("claude")) fail("iart-local runs Claude Code, which isn't installed.\n" +
  "Install it (https://docs.claude.com/en/docs/claude-code/setup), run `claude` once to sign in, then try again.");
if (!has("git")) fail("iart-local keeps versions with git, which isn't installed. Install git, then try again.");

// Child processes find iart-save / iart-tts / iart-image here, and don't think they run inside another Claude Code.
const env = { ...process.env, PATH: `${join(root, "bin")}${delimiter}${process.env.PATH}` };
delete env.CLAUDECODE;
delete env.CLAUDE_CODE_ENTRYPOINT;
// No MCP servers: the user's claude.ai connectors spend credits on their own. Voice and images go through iart-tts / iart-image.
env.ENABLE_CLAUDEAI_MCP_SERVERS = "false";

// Voice and image keys: from the environment, else ~/.iart-local/.env (or the file IART_ENV names). Only these keys
// are read, and the file sits outside the project, so the agent never reads it and git never saves it.
const stateDir = join(homedir(), ".iart-local");
const KEYS = { ELEVENLABS_API_KEY: "ELEVENLABS_API_KEY", GEMINI_API_KEY: "GEMINI_KEY", GEMINI_KEY: "GEMINI_KEY" };
for (const file of [process.env.IART_ENV, join(stateDir, ".env")]) {
  if (!file || !existsSync(file)) continue;
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const m = line.match(/^\s*(?:export\s+)?([A-Z_]+)\s*=\s*(.*)$/);
    if (m && KEYS[m[1]] && !env[KEYS[m[1]]]) env[KEYS[m[1]]] = m[2].trim().replace(/^(["'])(.*)\1$/, "$2");
  }
}
if (env.GEMINI_API_KEY && !env.GEMINI_KEY) env.GEMINI_KEY = env.GEMINI_API_KEY;
const voice = !!env.ELEVENLABS_API_KEY, images = !!env.GEMINI_KEY;

// ---------- set up the folder ----------
function run(cmd, cmdArgs) {
  const r = spawnSync(cmd, cmdArgs, { cwd: project, env, stdio: "inherit", shell: process.platform === "win32" });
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
  console.log(`New video in ${project} …`);
  cpSync(join(root, "template"), project, { recursive: true });
  // npm drops files named .gitignore from packages, so the template carries it as "gitignore".
  renameSync(join(project, "gitignore"), join(project, ".gitignore"));
}
if (!existsSync(join(project, ".git"))) run("git", ["init", "-q"]);
if (!existsSync(join(project, "node_modules"))) {
  console.log("Installing packages …");
  run("npm", ["install", "--no-audit", "--no-fund"]);
}

// ---------- chat history, kept outside the project ----------
mkdirSync(stateDir, { recursive: true });
const key = createHash("sha1").update(project).digest("hex").slice(0, 12);
const stateFile = join(stateDir, key + ".json");
let state = existsSync(stateFile) ? JSON.parse(readFileSync(stateFile, "utf8")) : { project, sessionId: null, events: [] };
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
const versions = () => (existsSync(versionsFile) ? JSON.parse(readFileSync(versionsFile, "utf8")) : []);

// A saved render or poster, with Range support so the player can seek.
function media(req, res, file, type) {
  if (!existsSync(file)) { res.writeHead(404); return res.end(); }
  const size = statSync(file).size;
  const headers = { "Content-Type": type, "Accept-Ranges": "bytes", "Cache-Control": "no-store" };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
  if (!m) { res.writeHead(200, { ...headers, "Content-Length": size }); return createReadStream(file).pipe(res); }
  const start = m[1] ? Number(m[1]) : size - Number(m[2]);
  const end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  if (start > end || start >= size) { res.writeHead(416, { "Content-Range": `bytes */${size}` }); return res.end(); }
  res.writeHead(206, { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": end - start + 1 });
  createReadStream(file, { start, end }).pipe(res);
}

// ---------- Claude Code ----------
// Unattended: nobody is there to click "allow". Auto mode lets Claude Code's classifier approve ordinary steps and
// block risky ones; the everyday video commands below are pre-approved so they skip the check.
const ALLOWED = ["Read", "Edit", "Write", "Glob", "Grep", "Bash(npx remotion:*)", "Bash(npm run:*)", "Bash(npm install:*)",
  "Bash(iart-save:*)", "Bash(iart-tts:*)", "Bash(iart-image:*)", "Bash(git log:*)", "Bash(git checkout:*)", "Bash(git diff:*)",
  "Bash(git show:*)", "Bash(ffmpeg:*)", "Bash(ffprobe:*)", "Bash(ls:*)", "Bash(mkdir:*)", "Bash(cp:*)", "Bash(mv:*)",
  "Bash(cat:*)", "Bash(head:*)", "Bash(tail:*)", "Bash(python3:*)"];
// The craft guide and its technique examples, the same for every project.
const CRAFT = readFileSync(join(root, "context/craft.md"), "utf8") +
  `\n\nThe examples are in ${join(root, "context/references")}; the template, with src/motion.tsx, is in ${join(root, "template")}.`;
// `iart-save` is refused until the agent has looked at frames rendered after its last change (check-frames.mjs).
const HOOKS = JSON.stringify({ hooks: { PreToolUse: [{ matcher: "Bash",
  hooks: [{ type: "command", command: `node ${JSON.stringify(join(root, "lib/check-frames.mjs"))}` }] }] } });
const SYSTEM = "You are running inside iart-local, a chat next to a video player. This folder is the video the user " +
  "is making: build and edit it here, never in a new folder. The user watches each saved version in the player; a message " +
  "that starts with \"At v3 0:02.5:\" is about that moment of that version. Save each finished change with `iart-save` " +
  "(section 4 of the guide below); the player shows it as the next version. Each version is a git tag: to go back to " +
  "v2, run `git checkout v2 -- src assets`, then save. Never run `git commit`, `git reset` or `git stash` yourself. " +
  "Write and change files with the Write and Edit tools, never with shell redirection, heredocs or `sed -i`: " +
  "the safety check here blocks those. " +
  (voice ? "Narration is recorded with `iart-tts` (section 3 of the guide says how); never use macOS `say` or another voice. "
    : "Narration is off: no ElevenLabs key is set. Make the film without a voice, and if the user asks for one, tell them " +
      "to put ELEVENLABS_API_KEY=… in ~/.iart-local/.env and restart iart-local. Never use macOS `say` or another voice. ") +
  (images ? "Pictures are made with `iart-image` (section 3). "
    : "Generated pictures are off: no Gemini key is set. Draw in code or use the user's files; if the user asks for a " +
      "generated picture, tell them to put GEMINI_API_KEY=… in ~/.iart-local/.env and restart iart-local. ") +
  "Reply in the user's language, briefly." +
  (context ? ` The user's own material (plans, notes, data) is in ${context}: read it for facts, numbers and wording, ` +
    "but never write, move or delete anything there." : "");

let running = null;
const record = (ev) => { state.events.push(ev); return ev; };

async function chat(req, res) {
  if (running) { res.writeHead(409); return res.end("busy"); }
  let body = "";
  for await (const chunk of req) body += chunk;
  const { prompt } = JSON.parse(body);
  record({ kind: "user", text: prompt });

  const cliArgs = ["-p", prompt, "--output-format", "stream-json", "--verbose", "--model", model,
    "--permission-mode", "auto", "--allowedTools", ...ALLOWED, "--disallowedTools", "Bash(say:*)", "--strict-mcp-config",
    "--append-system-prompt", SYSTEM + "\n\n" + CRAFT, "--add-dir", join(root, "context/references"), "--settings", HOOKS];
  if (context) cliArgs.push("--add-dir", context);
  if (state.sessionId) cliArgs.push("--resume", state.sessionId);
  const child = spawn("claude", cliArgs, { cwd: project, env, stdio: ["ignore", "pipe", "pipe"], shell: process.platform === "win32" });
  running = child;

  res.writeHead(200, { "Content-Type": "application/x-ndjson", "Cache-Control": "no-cache" });
  const send = (ev) => res.write(JSON.stringify(ev) + "\n");
  let buf = "", err = "";
  child.stdout.on("data", (d) => {
    buf += d;
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line) continue;
      let ev;
      try { ev = JSON.parse(line); } catch { continue; }
      if (ev.session_id) state.sessionId = ev.session_id;
      for (const out of simplify(ev)) send(record(out));
    }
  });
  child.stderr.on("data", (d) => { err += d; });
  child.on("close", (code, signal) => {
    running = null;
    if (signal) send(record({ kind: "error", text: "Stopped" }));
    else if (code && err) send(record({ kind: "error", text: err.slice(-600) }));
    saveState();
    res.end(JSON.stringify({ kind: "end" }) + "\n");
  });
}

// Claude Code's stream-json events → what the chat shows.
function simplify(ev) {
  const out = [];
  if (ev.type === "assistant") {
    for (const c of ev.message?.content ?? []) {
      if (c.type === "text" && c.text.trim()) out.push({ kind: "text", text: c.text });
      if (c.type === "tool_use") out.push({ kind: "tool", id: c.id, label: toolLabel(c.name, c.input), step: stepName(c.name, c.input) });
    }
  } else if (ev.type === "user") {
    for (const c of ev.message?.content ?? []) {
      if (c.type !== "tool_result") continue;
      const text = Array.isArray(c.content) ? c.content.map((x) => x.text ?? "").join("") : String(c.content ?? "");
      out.push({ kind: "toolResult", id: c.tool_use_id, error: !!c.is_error });
      const saved = text.match(/^saved (v\d+)/m);
      if (saved && !c.is_error) out.push({ kind: "version", v: saved[1] });
    }
  } else if (ev.type === "result") {
    const denied = (ev.permission_denials ?? []).map((d) => toolLabel(d.tool_name, d.tool_input));
    if (denied.length) out.push({ kind: "error", text: "Blocked by the safety check:\n" + [...new Set(denied)].join("\n") });
    // A resumed session reports its running total; show this turn's share.
    const total = ev.total_cost_usd ?? 0;
    const cost = total >= (state.costSoFar ?? 0) ? total - (state.costSoFar ?? 0) : total;
    state.costSoFar = total;
    out.push({ kind: "done", cost, seconds: Math.round((ev.duration_ms ?? 0) / 1000) });
  }
  return out;
}

// What a step is doing, in a few words, for the collapsed row.
function stepName(name, input = {}) {
  const cmd = input.command ?? "";
  if (name === "Bash") {
    if (/iart-save/.test(cmd)) return "Saving the version";
    if (/remotion render|npm run render/.test(cmd)) return "Rendering";
    if (/remotion still|ffmpeg/.test(cmd)) return "Grabbing frames";
    if (/npm install/.test(cmd)) return "Installing packages";
    if (/iart-tts/.test(cmd)) return "Recording the voice";
    if (/iart-image/.test(cmd)) return "Making an image";
    return "Running a command";
  }
  if (name === "Read" && /\.(png|jpe?g)$/.test(input.file_path ?? "")) return "Looking at a frame";
  if (name === "Edit" || name === "Write") return `Editing ${basename(input.file_path ?? "")}`;
  return "Reading the project";
}

function toolLabel(name, input = {}) {
  if (name === "Bash") return input.command?.split("\n")[0].slice(0, 140) ?? "Bash";
  if (input.file_path) return `${name} ${input.file_path.replace(project + "/", "")}`;
  return name;
}

// ---------- files the user drops into the chat → assets/imported/ ----------
async function upload(req, res) {
  const raw = new URL(req.url, "http://x").searchParams.get("name") ?? "file";
  const dot = raw.lastIndexOf(".");
  const stem = (dot > 0 ? raw.slice(0, dot) : raw).replace(/[^\p{L}\p{N}_-]+/gu, "-").replace(/^-+|-+$/g, "") || "file";
  const ext = dot > 0 ? raw.slice(dot).toLowerCase().replace(/[^.a-z0-9]/g, "") : "";
  const dir = join(project, "assets/imported");
  mkdirSync(dir, { recursive: true });
  let name = stem + ext;
  for (let i = 2; existsSync(join(dir, name)); i++) name = `${stem}-${i}${ext}`;
  await pipeline(req, createWriteStream(join(dir, name)));
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ path: `assets/imported/${name}` }));
}

// ---------- HTTP ----------
const server = createServer(async (req, res) => {
  const path = req.url.split("?")[0];
  if (req.method === "GET" && path === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(readFileSync(join(root, "web/index.html")));
  }
  if (req.method === "GET" && path === "/state") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ title: title(), model, busy: !!running, events: state.events, key, voice, images }));
  }
  if (req.method === "GET" && path === "/api/versions") {
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(JSON.stringify({ versions: versions() }));
  }
  const m = path.match(/^\/(video|poster)\/(v\d+)$/);
  if (req.method === "GET" && m) {
    const store = join(project, ".iart-local/versions");
    return m[1] === "video" ? media(req, res, join(store, `${m[2]}.mp4`), "video/mp4") : media(req, res, join(store, `${m[2]}.jpg`), "image/jpeg");
  }
  if (req.method === "POST" && path === "/chat") return chat(req, res);
  if (req.method === "POST" && path === "/stop") { running?.kill("SIGTERM"); return res.end("ok"); }
  if (req.method === "POST" && path === "/new") {
    if (!running) { state = { project, sessionId: null, events: [] }; saveState(); }
    return res.end("ok");
  }
  if (req.method === "POST" && path === "/upload") return upload(req, res);
  res.writeHead(404);
  res.end();
});

const quit = () => { running?.kill("SIGTERM"); process.exit(0); };
process.on("SIGINT", quit);
process.on("SIGTERM", quit);

function openBrowser(url) {
  const [cmd, cmdArgs] = process.platform === "darwin" ? ["open", [url]]
    : process.platform === "win32" ? ["cmd", ["/c", "start", "", url]] : ["xdg-open", [url]];
  spawn(cmd, cmdArgs, { stdio: "ignore", detached: true }).on("error", () => {}).unref();
}

let port = Number(opt("--port") ?? 5170);
server.on("error", (e) => {
  if (e.code !== "EADDRINUSE") throw e;
  server.listen(++port, "127.0.0.1");
});
server.once("listening", () => {
  const url = `http://127.0.0.1:${port}/`;
  console.log(`\n${title()} — ${url}  (model ${model}, Ctrl-C to stop)`);
  if (!voice || !images) console.log(`No ${[!voice && "ElevenLabs", !images && "Gemini"].filter(Boolean).join(" or ")} key: ` +
    `${[!voice && "narration", !images && "generated pictures"].filter(Boolean).join(" and ")} off. See iart-local --help.`);
  if (!args.includes("--no-open")) openBrowser(url);
});
server.listen(port, "127.0.0.1");
