// The iart-* commands run inside the agent's shell, which may be sandboxed (Codex: no Chromium, read-only .git, no
// API keys). When iart-local started the agent, each command hands its work to the iart-local server, which runs the
// same command in the project outside the sandbox, with the keys, and streams the output back.
import { request } from "node:http";

const EXIT = "\n\u0000iart-exit ";

export async function viaServer(tool) {
  const url = process.env.IART_LOCAL_URL;
  if (!url || process.env.IART_LOCAL_DIRECT) return; // run here
  const body = JSON.stringify({ tool, args: process.argv.slice(2), cwd: process.cwd() });
  const code = await new Promise((resolve) => {
    const req = request(`${url}/tool`, { method: "POST", headers: { "content-type": "application/json", "x-iart-token": process.env.IART_LOCAL_TOKEN ?? "" } }, (res) => {
      if (res.statusCode !== 200) {
        let msg = "";
        res.on("data", (d) => (msg += d));
        res.on("end", () => { console.error(msg || `iart-local refused ${tool} (${res.statusCode}).`); resolve(1); });
        return;
      }
      let tail = "";
      res.setEncoding("utf8");
      res.on("data", (d) => {
        tail += d;
        const i = tail.indexOf(EXIT);
        if (i >= 0) return; // the exit line arrives last; print it never
        // Keep the last few bytes back in case the exit marker is split across chunks.
        const keep = EXIT.length + 8;
        if (tail.length > keep) { process.stdout.write(tail.slice(0, -keep)); tail = tail.slice(-keep); }
      });
      res.on("end", () => {
        const i = tail.indexOf(EXIT);
        process.stdout.write(i >= 0 ? tail.slice(0, i) : tail);
        resolve(i >= 0 ? Number(tail.slice(i + EXIT.length).trim()) || 0 : 1);
      });
    });
    req.on("error", (e) => { console.error(`Couldn't reach iart-local (${e.message}). Is it still running?`); resolve(1); });
    req.end(body);
  });
  process.exit(code);
}

export { EXIT };
