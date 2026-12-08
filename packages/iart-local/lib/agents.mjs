// The coding agents iart-local can drive, each turned into the same small set of chat events:
//   { kind: "text", text } · { kind: "tool", id, label, step } · { kind: "toolResult", id, error }
//   { kind: "version", v } · { kind: "error", text } · { kind: "done", seconds, cost? }
import { basename } from "node:path";

// Pre-approved for Claude Code: the everyday video commands, so its auto mode only checks the unusual ones.
const CLAUDE_ALLOWED = ["Read", "Edit", "Write", "Glob", "Grep", "Bash(npx remotion:*)", "Bash(npm run:*)", "Bash(npm install:*)",
  "Bash(iart-save:*)", "Bash(iart-render:*)", "Bash(iart-tts:*)", "Bash(iart-image:*)", "Bash(git log:*)", "Bash(git restore:*)", "Bash(git checkout:*)", "Bash(git diff:*)",
  "Bash(git show:*)", "Bash(ffmpeg:*)", "Bash(ffprobe:*)", "Bash(ls:*)", "Bash(mkdir:*)", "Bash(cp:*)", "Bash(mv:*)",
  "Bash(cat:*)", "Bash(head:*)", "Bash(tail:*)", "Bash(python3:*)"];

const savedVersion = (text) => text.match(/^saved (v\d+)/m)?.[1];

/** What a shell step is doing, in a few words, for the collapsed row. */
export function commandStep(cmd = "") {
  // Only a command that is run counts (`cat x | grep iart-save` isn't a save). Codex wraps commands in `zsh -lc "…"`.
  const parts = cmd.replace(/^\/bin\/(?:ba|z)?sh -lc\s+/, "").split(/&&|\|\||[;|\n]/)
    .map((p) => p.trim().replace(/^["'(]+/, "").replace(/^npx\s+/, ""));
  const runs = (re) => parts.some((p) => re.test(p));
  if (runs(/^iart-save\b/)) return "Saving the version";
  if (runs(/^(iart-render still|remotion still|ffmpeg)\b/)) return "Grabbing frames";
  if (runs(/^(iart-render|remotion render|npm run render)\b/)) return "Rendering";
  if (runs(/^npm install\b/)) return "Installing packages";
  if (runs(/^iart-tts\b/)) return "Recording the voice";
  if (runs(/^iart-image\b/)) return "Making an image";
  return "Running a command";
}

function claude({ project, model, system, hooks, readDirs }) {
  const label = (name, input = {}) => {
    if (name === "Bash") return input.command?.split("\n")[0].slice(0, 140) ?? "Bash";
    if (input.file_path) return `${name} ${input.file_path.replace(project + "/", "")}`;
    return name;
  };
  const step = (name, input = {}) => {
    if (name === "Bash") return commandStep(input.command);
    if (name === "Read" && /\.(png|jpe?g|webp)$/i.test(input.file_path ?? "")) return "Looking at a frame";
    if (name === "Edit" || name === "Write") return `Editing ${basename(input.file_path ?? "")}`;
    return "Reading the project";
  };
  return {
    name: "Claude Code",
    command: "claude",
    install: "Install Claude Code (https://docs.claude.com/en/docs/claude-code/setup) and run `claude` once to sign in.",
    args(prompt, session) {
      const a = ["-p", prompt, "--output-format", "stream-json", "--verbose", "--permission-mode", "auto",
        "--allowedTools", ...CLAUDE_ALLOWED, "--disallowedTools", "Bash(say:*)",
        // The folders it reads outside the project stay read-only (Edit rules cover Write too; "//" = absolute path).
        ...readDirs.map((d) => `Edit(/${d}/**)`),
        // Only iart-local's craft guide: no MCP servers, and none of the user's own skills or commands.
        "--strict-mcp-config", "--disable-slash-commands",
        "--append-system-prompt", system, "--settings", hooks];
      if (model) a.push("--model", model);
      for (const d of readDirs) a.push("--add-dir", d);
      if (session) a.push("--resume", session);
      return a;
    },
    // Claude Code's stream-json events → chat events.
    parse(ev, turn) {
      const out = [];
      if (ev.session_id) turn.session = ev.session_id;
      // Auto mode needs a model and plan that have it; without, Claude Code quietly runs in default mode.
      if (ev.type === "system" && ev.permissionMode) turn.mode = ev.permissionMode;
      if (ev.type === "assistant") {
        for (const c of ev.message?.content ?? []) {
          if (c.type === "text" && c.text.trim()) out.push({ kind: "text", text: c.text });
          if (c.type === "tool_use") out.push({ kind: "tool", id: c.id, label: label(c.name, c.input), step: step(c.name, c.input) });
        }
      } else if (ev.type === "user") {
        for (const c of ev.message?.content ?? []) {
          if (c.type !== "tool_result") continue;
          const text = Array.isArray(c.content) ? c.content.map((x) => x.text ?? "").join("") : String(c.content ?? "");
          out.push({ kind: "toolResult", id: c.tool_use_id, error: !!c.is_error });
          const v = !c.is_error && savedVersion(text);
          if (v) out.push({ kind: "version", v });
        }
      } else if (ev.type === "result") {
        const denied = (ev.permission_denials ?? []).map((d) => label(d.tool_name, d.tool_input));
        if (denied.length) out.push({ kind: "error", text: "Blocked by the safety check:\n" + [...new Set(denied)].join("\n") +
          (turn.mode && turn.mode !== "auto" ? "\n\nClaude Code's auto mode isn't available for this model or plan, so only the " +
            "everyday video commands run. Restart with --model sonnet or opus, or run that step yourself." : "") });
        // total_cost_usd is this call's cost (a resumed session starts again from zero).
        out.push({ kind: "done", cost: ev.total_cost_usd ?? 0, seconds: Math.round((ev.duration_ms ?? 0) / 1000) });
        turn.finished = true;
      }
      return out;
    },
  };
}

// No --add-dir: Codex's workspace-write sandbox already reads every folder, and --add-dir would make a folder
// writable (the --context folder must stay read-only). Writes stay inside the project.
function codex({ project, model, system }) {
  const shell = (cmd = "") => cmd.replace(/^\/bin\/(?:ba|z)?sh -lc ["']?/, "").replace(/["']$/, "").replace(/\\"/g, '"');
  return {
    name: "Codex",
    command: "codex",
    install: "Install Codex (npm install -g @openai/codex) and run `codex` once to sign in.",
    args(prompt, session) {
      const a = ["exec", "--json", "--skip-git-repo-check", "--sandbox", "workspace-write",
        "-c", "approval_policy=\"never\"", "-c", "sandbox_workspace_write.network_access=true",
        // Only iart-local's craft guide, none of the user's own skills (another film workflow would take over).
        "-c", "skills.include_instructions=false",
        "-c", `developer_instructions=${JSON.stringify(system)}`];
      if (model) a.push("-m", model);
      if (session) a.push("resume", session);
      a.push(prompt);
      return a;
    },
    // `codex exec --json` events → chat events.
    parse(ev, turn) {
      const out = [];
      const item = ev.item ?? {};
      if (ev.type === "thread.started") turn.session = ev.thread_id;
      else if (ev.type === "item.started" && item.type === "command_execution") {
        out.push({ kind: "tool", id: item.id, label: shell(item.command).split("\n")[0].slice(0, 140), step: commandStep(item.command) });
      } else if (ev.type === "item.completed") {
        if (item.type === "agent_message" && item.text?.trim()) out.push({ kind: "text", text: item.text });
        if (item.type === "command_execution") {
          const error = item.exit_code !== 0;
          out.push({ kind: "toolResult", id: item.id, error });
          const v = !error && savedVersion(item.aggregated_output ?? "");
          if (v) out.push({ kind: "version", v });
        }
        if (item.type === "file_change") {
          for (const [i, c] of (item.changes ?? []).entries()) {
            const id = `${item.id}-${i}`;
            out.push({ kind: "tool", id, label: `Edit ${String(c.path).replace(project + "/", "")}`, step: `Editing ${basename(String(c.path))}` });
            out.push({ kind: "toolResult", id, error: item.status === "failed" });
          }
        }
        if (item.type === "mcp_tool_call" || item.type === "web_search") {
          out.push({ kind: "tool", id: item.id, label: item.query ?? item.tool ?? item.type, step: "Looking something up" });
          out.push({ kind: "toolResult", id: item.id, error: item.status === "failed" });
        }
      } else if (ev.type === "turn.completed") {
        out.push({ kind: "done", seconds: Math.round((Date.now() - turn.started) / 1000) });
        turn.finished = true;
      } else if (ev.type === "turn.failed" || ev.type === "error") {
        out.push({ kind: "error", text: ev.error?.message ?? ev.message ?? "Codex stopped with an error." });
        if (ev.type === "turn.failed") { out.push({ kind: "done", seconds: Math.round((Date.now() - turn.started) / 1000) }); turn.finished = true; }
      }
      return out;
    },
  };
}

export const AGENTS = { claude, codex };
