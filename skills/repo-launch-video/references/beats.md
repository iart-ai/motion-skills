# Beat patterns

Frame numbers assume 30 fps. Each pattern keeps elements on one stage and moves them, rather than cutting to a new layout.

## Hook: name + what it does (0–2.5 s)

- 0–8: the project name (or logo) arrives: scale 0.92→1 and opacity 0→1 with a soft ease-out, no bounce.
- 8–24: the tagline types or masks in under it, one line, the README's own words.
- 24–75: hold. This is one of only two long holds in the film.
- Transition out: the name shrinks and slides to a corner, where it stays as a small label for the rest of the film. Do not fade it away and bring in a new title.

## Before → after collapse (2.5–8 s)

For a library or tool that replaces something tedious.

- The "before" code (the raw API, the manual steps) types in quickly, or arrives in one move if it is long: 10–15 lines in an editor frame, the noise highlighted.
- Hold about 0.8 s so the length registers.
- The block collapses: lines that disappear fade and slide up while the frame's height animates down to fit the "after" code, the project's own one- or two-line version, which types in at the same position.
- A small caption names the change in at most 6 words ("same request, one line"). Only say "faster", "smaller" or similar if the README says so.

Do not show the two blocks side by side with a "vs" between them; that is a slide.

## Typed code

- Type 18–25 characters per second; pause 6–10 frames at each line end.
- Syntax colours from one theme; the caret blinks only while typing pauses.
- Highlight the token being talked about with a soft background sweep (left to right, about 8 frames), never with a box that pops on.

## Streamed terminal output

- The command types in, then a 6-frame pause, then output lines arrive one by one, 2–4 frames apart, the way a real terminal prints.
- Use the tool's real output from `--help` or a safe quickstart. If you had to mock it, keep it exactly in the format the README documents and mark it as a mock in `facts.md`.
- If the output is long, let the frame scroll instead of shrinking the font.

## Call → result

- The call (a line of code or a request) sits on the left or top; the result (a JSON object, a rendered component, an image) builds on the right or bottom.
- An arrow or connector draws from the call to the result as the result arrives, about 10 frames.
- Next feature: keep the result frame and change its content, so the stage stays one composition.

## Feature as an action (about 2.5 s each)

Each feature is something happening, not a line of text:

| Feature in the README | Show it as |
|---|---|
| Retries | a request fails (red status), a retry counter ticks, then 200 |
| Timeouts | a progress bar running out, then the error line |
| Hooks / middleware | a request travels along a path and passes through a node that edits it |
| Types / validation | a bad value gets underlined and the error appears inline |
| Plugins | small tiles snap into a slot next to the core |
| CLI flags | the same command re-run with the flag, output changing in place |

## Release diff (what's new)

- The version number counts from the old to the new version (`2.3.1 → 3.0.0`) in the corner label.
- Each change is a 2–3 s action as above; breaking changes are shown as the old call being struck through and the new call typing in.
- End on the upgrade command exactly as the release notes give it.

## End card (last 3–4 s)

- The corner label returns to the centre and grows back to full size.
- The install command types in under it in a terminal pill; the repo URL fades in last.
- Hold at least 1.5 s with nothing moving except, at most, the caret.
