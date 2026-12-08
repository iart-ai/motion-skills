# Motion Catalog

Names for moves, grouped by what the beat does. Vocabulary, not styling: pick by purpose, build it with GSAP your way, in this film's look. Any move works at any scale, from a whole shot to one word. A `trap` is the mistake the move invites.

Every move must render the same frame on every seek: no `Math.random()`, `RoughEase` or `filter: blur()` for speed or glow; derive scatter from the index, hand-write shakes and wobbles as decaying keyframes or use `CustomWiggle`/`CustomBounce`.

## Reveal
- **line-mask-reveal**: a line rises from behind a hard edge.
- **split-text-stagger**: a headline assembles by character or word (`SplitText`).
- **clip-wipe**: a directional edge uncovers it (`clipPath: inset/polygon`).
- **iris-reveal**: opens through a growing circle from a focal point.
- **scale-pop**: punches in, overshoots, settles.
- **gravity-drop**: falls in, lands with weight; pair with **impact-squash**.
- **stagger-array-in**: a grid or row fills from center, edges or origin.
- **draw-on**: a stroke draws itself (`DrawSVG`).
- **lockup-assembly**: a logo's parts fly in and snap into place.
- **typewriter**: characters appear one by one with a caret. trap: `SplitText` + timeline, not timers or CSS steps.
- **kinetic-word-flash**: words replace each other in a fast, even rhythm. trap: no fades; hold each word long enough to read; one burst, not the whole film.
- **flip-in**: turns face-up around one axis. trap: for a card or a screen keep to one axis, ≤90°, with `transformPerspective`; type may turn on any axis, see **rotate-3d**.
- **ui-mock-reveal**: a rebuilt screen floats in and holds still. trap: rebuild the UI in DOM; a raw screenshot is proof, not the demo.

## Lyrics and kinetic type
Moves for words that perform the song. Each one starts from the sung time in `src/data/voice`; the movement is free, not tied to the beat.
- **per-glyph-flight**: every character is its own element (`SplitText` chars, or one span per character for Japanese) with its own start direction, depth, turn and delay, all derived from its index and its sung time. trap: the same ease, delay and path on every glyph reads as one block moving; vary them, and let a glyph that appeared keep moving while the next arrives.
- **rotate-3d**: type turns horizontally (`rotationY`), vertically (`rotationX`) or diagonally (`rotationX` and `rotationY` together, with a little `rotationZ`), under one `transformPerspective` on the parent (600-1200). trap: past ±90° the back of a glyph shows mirrored; where the word must be read, settle it upright, and turn it past 90° only while it is entering or leaving.
- **kanji-split-reassemble**: a kanji comes apart into its parts, they travel on their own and join again. Method: render the character once per part with the same font, size and position, and give each copy a `clipPath: polygon()` that covers one component (radical, left side, top), the polygons sharing edges so the parts tile the glyph exactly; animate each copy; at the end every copy returns to the identity transform and the real character is whole again. trap: gaps or overlaps between the polygons show a seam; test the joined state with `thumbnail_check`.
- **lyric-crossfade-flow**: the next line enters from a different direction as the last leaves, overlapping 0.4-0.8 s; vary vertical, horizontal, diagonal and depth line to line. trap: the same direction on every line.
- **cinematic-scale-push**: a large word comes toward the camera (scale and `z` under perspective) and passes it or fades out. Type may leave the frame on purpose while it travels; type that is meant to be read stays whole in the frame while it holds.
- **per-word-meaning-motion**: a word moves as it means (sway, roll, drift, press in), while neighbouring words move differently. trap: one motion for the whole lyric.

## Emphasize
- **highlight-sweep**: a marker bar sweeps behind a visible word.
- **color-scale-pulse**: the key word changes color and swells once.
- **counter-rollup**: a number counts up (`textContent` + `snap`).
- **scramble-decode**: glyphs resolve into the word (`ScrambleText`).
- **callout / annotation**: a leader line draws to a spot and a label names it.
- **impact-shake**: the picture jolts and settles on a hit, ≤0.4 s.
- **before-after-wipe**: a divider sweeps the after over the before.
- **word-carousel**: one slot in a headline rolls through words.
- **freeze frame**: the action stops on the moment that matters.

## Connect
- **connector-draw**: a line draws between two things.
- **node-graph-build**: nodes pop in and edges snap between them.
- **shape-morph**: one form becomes another (`MorphSVG`).
- **orbit-system**: satellites circle a core. trap: counter-rotate their labels.
- **cursor-path-click**: a pointer glides (`MotionPath`), presses, the control reacts. trap: the ripple stays inside the control.

## Transition (between shots)
- **hard cut**, **cut on action**, **smash cut**, **jump cut**, **J-cut / L-cut** (sound leads or trails the picture).
- **match cut / graphic match**: one element survives the cut. trap: same position, size and motion on both sides; drive both shots from one function of time, or it reads as a mistake.
- **wipe**, **push**, **slide**, **iris**, **mask reveal**, **matte**: the next shot comes through the frame.
- **color-block wipe**: a slab crosses and the next shot is under it.
- **foreground wipe**: an object in the picture passes the lens and uncovers the next shot.
- **zoom-through**: push into one element until it becomes the next shot.
- **whip pan**: a fast lateral move between shots. trap: stretch and offset echoes, never blur.
- **split screen**: two shots side by side to compare.
- **fade to black**: last beat only; between ideas it reads as undesigned.

## Camera
- **push-in / pull-back**, **pan**, **drift**: one direction per shot.
- **Ken Burns**: slow move on a still. trap: under ~10% travel, `ease: "none"` or `sine`.
- **parallax (2.5D)**: layers move at different speeds.
- **map zoom**: from the wide map down to the place.
- **rack focus**: attention shifts between a near and a far layer.
- **camera rush**: fast travel with cues whipping past in parallax, landing on a shake.

## Ambient
- **film grain**, **paper texture**: a static overlay.
- **gradient drift**, **blob drift**, **idle float**: slow life while holding.
- **light sweep**: a sheen across a surface. trap: material only, not emphasis.
- **logo marquee**: an endless strip. trap: two identical copies, `xPercent: -50`.
- **glow-pulse**, **concentric rings**: rare, dark technical looks only, never as emphasis.

## Exit
- **clip-wipe-out**: a closing edge sweeps it off. trap: give `clipPath` an explicit start; tweening from `none` snaps.
- **edges-collapse**, **flip-out**, **scale-fade-exit**.
