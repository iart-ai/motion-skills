# iart-local

A local studio for motion-graphics videos. You chat with a coding agent (Claude Code or Codex), and the film plays next to the chat as the agent writes it.

```bash
npx iart-local ~/Videos/launch-video
```

A page opens with the film on the left and the chat on the right. Describe the video you want:

- **Watch it being made.** While the agent works, the player shows the code as it is now (the *draft*), rebuilt the moment a file changes.
- **Every finished change is a version.** `v1`, `v2`, … sit under the player. Compare any two side by side, playing in sync.
- **Point at what you mean.** Pause on a frame, click a spot, and type. The agent gets the version, the time and a picture of that frame with your spot circled.
- **It looks before it saves.** The agent renders stills of the moments that matter and looks at them; saving is refused until it has.

Films are [Remotion](https://www.remotion.dev) + GSAP code, rendered on your computer. The craft guide the agent follows is the one iArt's online agent uses: a style frame first, motion on an event table, transitions between shots, and no slide decks.

## What you need

- Node.js 20 or later, and git
- [Claude Code](https://docs.claude.com/en/docs/claude-code/setup) or [Codex](https://github.com/openai/codex), installed and signed in (run `claude` or `codex` once)

Tested on macOS. Windows and Linux are meant to work but haven't been tested yet; please open an issue if something breaks.

## Options

```bash
npx iart-local [folder] [--agent claude|codex] [--model <model>] [--context <folder>] [--port 5170] [--no-open]
```

- `folder`: the video's folder. Use an empty or new folder for a new video; an existing Remotion project works too (entry `src/index.ts`; the film is the `Main` composition, else the first).
- `--agent`: `claude` (the default when Claude Code is installed) or `codex`.
- `--model`: the agent's model. For Claude Code: `sonnet` (default), `opus`, `haiku` or a full id. For Codex: any model your Codex setup accepts.
  Claude Code runs in auto mode where your model and plan have it; otherwise only the everyday video commands (edit, render, save) run without asking, and the chat says when something was blocked.
- `--context`: a folder the agent may read for material (a repo, notes, data) but never writes to. For example, a launch video for your project:
  `npx iart-local ~/Videos/my-launch --context ~/code/my-project`

## Keys

| Key | Does |
| --- | --- |
| Space | Play / pause |
| ← / → | One frame back / forward (Shift: one second) |
| [ / ] | Previous / next version |
| C | Compare two versions |
| M · F | Mute · full screen |
| Click the paused film | Mark a spot for your next message |
| / or Enter | Write a message |

## Voice and pictures (optional)

Films made only in code need no keys. For narration and generated pictures, add your own keys to `~/.iart-local/.env` (or the environment):

```bash
ELEVENLABS_API_KEY=...   # narration in any language, with word timings
GEMINI_API_KEY=...       # generated pictures
# optional: other models than eleven_v4 and gemini-3.1-flash-lite-image
IART_TTS_MODEL=...
IART_IMAGE_MODEL=...
```

The keys stay with iart-local. The agent never sees them: its `iart-tts` and `iart-image` commands ask iart-local to do the work.

## Versions

Each version is a git commit tagged `vN` in the video's folder, with its render and poster in `.iart-local/versions/`. Ask the agent to go back to an earlier version, or run `git restore --source=v2 -- .` yourself. The chat history is kept in `~/.iart-local/`.

## How it works

`iart-local` starts a small server on `127.0.0.1` and runs the agent (`claude -p` or `codex exec`) in the video's folder with:

- **A craft guide** (`context/craft.md`) and technique examples.
- **Four commands** on its `PATH`:
  - `iart-render`: stills to look at, or the whole film;
  - `iart-save`: the next version;
  - `iart-tts`: narration;
  - `iart-image`: generated pictures.

  They run inside iart-local, outside the agent's sandbox. This matters for Codex, whose sandbox blocks the browser Remotion renders with.
- **No MCP servers**, so your claude.ai connectors are not used without your asking.

The draft player bundles the project's `src/` with esbuild and plays it with `@remotion/player`. The server answers only this machine's own page, and the agent's commands carry a token, so a website you visit cannot drive the agent.

Prefer to make videos in the browser with no setup? Use [iArt](https://app.iart.ai/?utm_source=github&utm_medium=readme&utm_campaign=motion-skills-v2&utm_content=iart-local).

## License

MIT. Films are made with [Remotion](https://www.remotion.dev/license) and [GSAP](https://gsap.com/standard-license), which have their own licenses: Remotion is free for individuals and small companies, and larger companies need a company license.
