# iart-local

Make motion-graphics videos by chatting with Claude Code, in your browser, on your own computer.

```bash
npx iart-local ~/Videos/launch-video
```

A page opens with the chat on the right and the video on the left. Describe the video you want. Claude Code writes it in [Remotion](https://www.remotion.dev) + GSAP, renders it, looks at frames before saving, and saves each finished change as a new version (`v1`, `v2`, …). To ask for a change at one moment, pause the video there and type: the message is tied to that version and time.

## What you need

- Node.js 20 or later
- [Claude Code](https://docs.claude.com/en/docs/claude-code/setup), installed and signed in (run `claude` once)
- git

## Options

```bash
npx iart-local [folder] [--model sonnet] [--context <folder>] [--port 5170] [--no-open]
```

- `folder`: the video's folder. Use an empty or new folder for a new video; an existing Remotion project also works.
- `--model`: the model Claude Code runs (`sonnet` by default, or `opus`, `haiku`, a full id).
- `--context`: a folder the agent may read for material (a repo, notes, data) but never writes to. For example, a launch video for your project:
  `npx iart-local ~/Videos/my-launch --context ~/code/my-project`

## Voice and pictures (optional)

Films made only in code need no keys. For narration and generated pictures, add your own keys to `~/.iart-local/.env` (or the environment):

```bash
ELEVENLABS_API_KEY=...   # narration, any language, with word timings
GEMINI_API_KEY=...       # generated pictures
```

The file sits outside your project, so the agent never reads it and git never saves it.

## Versions

Each version is a git commit tagged `vN` in the video's folder. Its render and poster are kept in `.iart-local/versions/`. Ask the agent to go back to an earlier version, or run `git checkout v2 -- src assets` yourself. The chat history is stored in `~/.iart-local/`.

## How it works

`iart-local` runs `claude -p` in the video's folder with:

- a craft guide (`context/craft.md`) and technique examples: the same design rules iArt's online agent uses, such as no slide decks, a style frame first, motion on an event table, and transitions between shots;
- a hook that refuses to save until the agent has looked at frames rendered after its last change;
- three small commands on its `PATH`: `iart-save`, `iart-tts`, `iart-image`;
- no MCP servers, so your claude.ai connectors are not used without your asking.

Prefer to make videos in the browser with no setup? Use [iArt](https://app.iart.ai/?utm_source=github&utm_medium=readme&utm_campaign=motion-skills-v2&utm_content=iart-local).

## License

MIT
