# Motion Graphics Skills for AI Coding Agents

> **Open-source skills that teach your AI coding agent to make motion graphics, animation and video**: explainers, animated charts, b-roll for talking-head videos, launch videos, transparent lower thirds, Remotion video and code-drawn canvas animation.

![Five films made with iArt from one-line prompts: a motion showreel, a tap-to-pay explainer, a world-population chart, podcast lower thirds, and a how-the-web-works explainer](./media/hero.gif)

*Made with [iArt](https://www.iart.ai/?utm_source=github&utm_medium=readme&utm_campaign=motion-skills-v2&utm_content=hero-caption), each from a one-line prompt.*

## Three ways to use it

### 1. Make one online, no install

Open a prompt below in iArt, change the words to your topic, press send:

- **Animated chart**: [world population, 1 to 8 billion](https://app.iart.ai/draw?prompt=A+15-second+vertical+motion+graphic+about+world+population%3A+it+took+until+1804+to+reach+1+billion+people%2C+then+2B+in+1927%2C+3B+1960%2C+4B+1974%2C+5B+1987%2C+6B+1999%2C+7B+2011%2C+8B+2022.+Make+the+speed-up+feel+dramatic.&ratio=9%3A16&utm_source=github&utm_medium=readme&utm_campaign=motion-skills-v2&utm_content=hero-draw-data)
- **B-roll for a talking-head video**: [attach your recording](https://app.iart.ai/draw?prompt=This+is+my+recorded+talking-head+video.+Keep+me+on+screen+the+whole+time.+On+the+key+lines+add+only+a+short+keyword%2C+a+number+or+a+small+diagram+as+an+overlay%2C+kept+away+from+my+face%2C+and+let+each+one+leave+as+I+move+on.+Minimal+and+confident.&ratio=16%3A9&utm_source=github&utm_medium=readme&utm_campaign=motion-skills-v2&utm_content=hero-draw-broll)
- **Explainer**: [what happens after you press Enter](https://app.iart.ai/draw?prompt=What+happens+in+the+half+second+after+you+type+a+website+address+and+press+Enter%3F+A+30-second+explainer+for+our+developer+newsletter.&ratio=16%3A9&utm_source=github&utm_medium=readme&utm_campaign=motion-skills-v2&utm_content=hero-draw-explainer)
- **Launch video for your repo**: [attach your README](https://app.iart.ai/draw?prompt=Make+a+20-second+16%3A9+launch+video+for+my+open-source+project+from+the+README+I+attached.+Say+what+it+does+in+the+first+two+seconds%2C+show+three+real+features+by+their+real+names%2C+and+end+on+the+repo+URL.+No+invented+numbers.&ratio=16%3A9&utm_source=github&utm_medium=readme&utm_campaign=motion-skills-v2&utm_content=hero-draw-launch)

iArt runs these skills for you with Claude (Opus 5.5, Fable 5.2, Sonnet 5.5, Haiku 5.5), GPT-5.6, Gemini 4 Neon and Argon, DeepSeek 4.1, MiniMax M4 or GLM 5.3, and adds voiceover, images and AI video in the same project.

### 2. Install the skills in your agent

```bash
npx skills add iart-ai/motion-skills
```

Or in Claude Code:

```bash
/plugin marketplace add iart-ai/motion-skills
/plugin install motion-skills@motion-skills
```

Works with Claude Code, Codex, Cursor, Gemini CLI and 40+ other agents. Then ask for a video in your own words, or paste this into your agent from the root of any repo:

```text
Make a 15-second 16:9 video that shows what this project does, from its README, using the motion skills installed here. Render it to out/demo.mp4 and check a few frames before you finish.
```

### 3. Call iArt from your agent (MCP)

iArt also runs as a remote MCP server (beta): your coding agent hands a whole video to iArt and gets back an MP4 and a share link a few minutes later. Pass your logo or screenshots as files, revise it in plain words. Part of the Pro, Ultra and Max plans; create an API key in the app (account menu → API).

```bash
# Claude Code
claude mcp add --transport http iart https://app.iart.ai/api/mcp --header "Authorization: Bearer YOUR_API_KEY"

# Codex
export IART_API_KEY=YOUR_API_KEY
codex mcp add iart --url https://app.iart.ai/api/mcp --bearer-token-env-var IART_API_KEY
```

Or paste this into your agent and let it set itself up:

```text
Add the iArt MCP server to your config: URL https://app.iart.ai/api/mcp, HTTP transport, header "Authorization: Bearer <my key>". I'll paste my key from app.iart.ai (account menu → API). Then use it to make a 15-second video that explains what this repo does.
```

In the Claude app (claude.ai or desktop) and ChatGPT there is no key: add `https://app.iart.ai/api/mcp` as a custom connector (Claude) or a custom MCP server with OAuth (ChatGPT), sign in to iArt, then ask for a video in the chat. Step by step: **[Claude](https://www.iart.ai/help/use-iart-in-claude?utm_source=github&utm_medium=readme&utm_campaign=motion-skills-v2&utm_content=mcp-claude)** · **[ChatGPT](https://www.iart.ai/help/use-iart-in-chatgpt?utm_source=github&utm_medium=readme&utm_campaign=motion-skills-v2&utm_content=mcp-chatgpt)** · Cursor, VS Code and the REST API: **[iart.ai/docs/mcp](https://www.iart.ai/docs/mcp?utm_source=github&utm_medium=readme&utm_campaign=motion-skills-v2&utm_content=mcp-docs)**.

## The skills in this repo

| Skill | Use it for |
|---|---|
| [explainer-video](./skills/explainer-video) | Script, storyboard and render a narrated explainer |
| [chart-animation](./skills/chart-animation) | A CSV or numbers into a chart that moves, exact on every frame |
| [animated-infographic](./skills/animated-infographic) | Stat cards, counters and infographic sequences |
| [talking-head-b-roll](./skills/talking-head-b-roll) | B-roll graphics over a talking-head recording, timed to the words |
| [remotion-video](./skills/remotion-video) | Programmatic video in React, rendered to MP4 |
| [javascript-animation](./skills/javascript-animation) | Every frame drawn in JavaScript on a canvas, with code-made music |
| [lower-thirds](./skills/lower-thirds) | Transparent lower thirds and stream overlays (WebM alpha, ProRes 4444) |
| [motion-art-direction](./skills/motion-art-direction) | Motion language, pacing and consistency for a whole piece |
| [animation-principles](./skills/animation-principles) | Easing and timing so motion feels natural, not robotic |

Each skill is a folder with `SKILL.md`, `references/` and a small `scripts/` toolkit (freeze a frame, tile a contact sheet, probe the MP4), so the agent checks its own output before it hands it over. These folders are synced daily from the pack repos below, which stay the source of truth.

<details>
<summary><b>All 19 packs</b>: TikTok, YouTube, ads, e-commerce, maps, Manim, WebGL, kinetic type and more</summary>

Each pack is its own repo, aimed at one audience: `npx skills add iart-ai/<pack>`, or `/plugin install <pack>@motion-skills` after adding this marketplace.

| Pack | For | Skills |
|---|---|---|
| **[tiktok-video-skills](https://github.com/iart-ai/tiktok-video-skills)** | TikTok / Reels / Shorts creators | 4 |
| **[text-message-video-skills](https://github.com/iart-ai/text-message-video-skills)** | Text-message story creators | 1 |
| **[youtube-video-skills](https://github.com/iart-ai/youtube-video-skills)** | Podcasters & YouTubers | 2 |
| **[ecommerce-video-skills](https://github.com/iart-ai/ecommerce-video-skills)** | E-commerce sellers | 3 |
| **[ad-video-skills](https://github.com/iart-ai/ad-video-skills)** | Brand advertisers & marketers | 3 |
| **[data-animation-skills](https://github.com/iart-ai/data-animation-skills)** | Analysts & PMs | 3 |
| **[explainer-video-skills](https://github.com/iart-ai/explainer-video-skills)** | Educators & content creators | 5 |
| **[map-animation-skills](https://github.com/iart-ai/map-animation-skills)** | Vox-style editorial maps | 1 |
| **[web-animation-skills](https://github.com/iart-ai/web-animation-skills)** | Frontend developers | 9 |
| **[motion-design-skills](https://github.com/iart-ai/motion-design-skills)** | Motion designers | 9 |
| **[kinetic-typography-skills](https://github.com/iart-ai/kinetic-typography-skills)** | Kinetic type / text animation | 1 |
| **[freelance-motion-skills](https://github.com/iart-ai/freelance-motion-skills)** | Freelancers & studios | 5 |
| **[webgl-animation-skills](https://github.com/iart-ai/webgl-animation-skills)** | 3D / WebGL / technical | 3 |
| **[manim-skills](https://github.com/iart-ai/manim-skills)** | Math / educational animators | 1 |
| **[generative-illustration-skills](https://github.com/iart-ai/generative-illustration-skills)** | Generative illustration & creative coders | 1 |
| **[javascript-animation-skills](https://github.com/iart-ai/javascript-animation-skills)** | Zero-asset canvas films + code-made music | 2 |
| **[lower-thirds-skills](https://github.com/iart-ai/lower-thirds-skills)** | Streamers, podcasters & editors: transparent lower thirds for OBS, Premiere, Resolve | 1 |
| **[b-roll-skills](https://github.com/iart-ai/b-roll-skills)** | YouTubers, course creators & editors: b-roll for talking-head videos | 1 |
| **[talking-head-skills](https://github.com/iart-ai/talking-head-skills)** | Talking-head footage from photos and a voice, with narration and motion graphics | 1 |

Browse every pack and skill at **[iart.ai/skills](https://www.iart.ai/skills?utm_source=github&utm_medium=readme&utm_campaign=motion-skills-v2&utm_content=packs)**.

</details>

## License

MIT. Use them freely.

---

Built by **[iArt](https://www.iart.ai/?utm_source=github&utm_medium=readme&utm_campaign=motion-skills-v2&utm_content=footer)**, the AI motion agent.
