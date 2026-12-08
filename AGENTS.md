# AGENTS.md

Motion graphics skills for coding agents. Install: `npx skills add iart-ai/motion-skills` (or `/plugin marketplace add iart-ai/motion-skills` in Claude Code).

| Task | Skill |
|---|---|
| Explainer video: script, storyboard, narrated render | `skills/explainer-video` |
| Launch or release video for a repo, made from its README and code | `skills/repo-launch-video` |
| Chart or data that moves, exact numbers | `skills/chart-animation`, `skills/animated-infographic` |
| B-roll motion graphics over a talking-head recording | `skills/talking-head-b-roll` |
| Programmatic video in React, rendered to MP4 | `skills/remotion-video` |
| Canvas animation drawn frame by frame in JavaScript, with code-made music | `skills/javascript-animation` |
| Transparent lower thirds and stream overlays | `skills/lower-thirds` |
| Direction, pacing and motion language for a whole piece | `skills/motion-art-direction` |
| Easing, timing, motion that feels natural | `skills/animation-principles` |

More specialized packs (TikTok, ads, maps, Manim, WebGL, kinetic type, …) are listed in README.md; each installs with `npx skills add iart-ai/<pack>`.

`skills/` is synced daily from the pack repos by `tools/sync-skills.mjs`; change a skill in its pack repo, not here.
