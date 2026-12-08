#!/usr/bin/env node
// PreToolUse hook: refuse `iart-save` until the agent has looked at frames rendered after its last change to src/.
// Claude Code passes { tool_name, tool_input, transcript_path } on stdin; exit 2 blocks the call and shows stderr to the agent.
import { readFileSync } from "node:fs";

const input = JSON.parse(readFileSync(0, "utf8"));
if (input.tool_name !== "Bash" || !/\biart-save\b/.test(input.tool_input?.command ?? "")) process.exit(0);

// The session's tool calls, in order.
const calls = [];
for (const line of readFileSync(input.transcript_path, "utf8").split("\n")) {
  if (!line) continue;
  let ev;
  try { ev = JSON.parse(line); } catch { continue; }
  if (ev.type !== "assistant") continue;
  for (const c of ev.message?.content ?? []) if (c.type === "tool_use") calls.push(c);
}

const changesSrc = (c) => {
  const path = c.input?.file_path ?? "";
  if ((c.name === "Edit" || c.name === "Write") && /\/src\//.test(path)) return true;
  // Shell writes into src/ (cat > src/…, sed -i … src/…, cp/mv into src/).
  return c.name === "Bash" && /(>\s*|sed -i\S*\s.*|cp\s.*|mv\s.*)\bsrc\//.test(c.input?.command ?? "");
};
const looksAtFrame = (c) => c.name === "Read" && /\.(png|jpe?g|webp)$/i.test(c.input?.file_path ?? "");

const lastChange = calls.findLastIndex(changesSrc);
if (lastChange === -1) process.exit(0); // nothing in src/ changed this session
if (calls.slice(lastChange + 1).some(looksAtFrame)) process.exit(0);

console.error(
  "Not saved: you have not looked at the picture since your last change to src/. " +
  "Render 3–4 stills at the moments that matter, e.g. " +
  "`npx remotion still src/index.ts Main assets/scratch/check-90.png --frame=90`, " +
  "Read each PNG, repair any defect, then run iart-save again.");
process.exit(2);
