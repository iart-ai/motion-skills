// The composition a project's film is: "Main" (the template's), else the first one in src/index.ts, the same one
// the live player shows. Run in the video's folder.
import spawn from "cross-spawn";
import { readFileSync } from "node:fs";

export function compositionId() {
  try {
    if (/\bid=["']Main["']/.test(readFileSync("src/Root.tsx", "utf8"))) return "Main";
  } catch { /* another layout: ask Remotion */ }
  const r = spawn.sync("npx", ["remotion", "compositions", "src/index.ts", "--quiet"], { encoding: "utf8" });
  const ids = (r.stdout ?? "").trim().split(/\s+/).filter(Boolean);
  return ids.includes("Main") ? "Main" : ids[0] ?? "Main";
}
