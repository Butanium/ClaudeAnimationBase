# Lessons

Read ANIMATION_GUIDE.md first. This file collects what we learned using the kit, general lessons first, then per
film. Add to it when a film ends, or as soon as something costs you an hour.

## General

### Looking at your work
- A thumbnail sheet hides small marks. Confirm anything that "isn't there" with a full-resolution crop
  (`--crop=x,y,w,h`): twice a mark turned out to be drawn but invisible (see pigment, below).
- Viewers notice what code-side checks don't: a looping walk whose splashes don't line up with feet, a small
  reframing at a cut, a scene that doesn't connect. Get a first audience early (render the whole film with sound).

### Rendering
- **Stale GPU memory (fixed in core.js, 2026-09-25).** On the RunPod NVIDIA pods, fully transparent 8×8 tiles of a
  texture (and never-drawn canvas areas) can read back as other surfaces' data after many frames in ONE page: salmon
  stair-step blocks (the glow texture's corners holding p5.brush's red mask memory, drawn additively), once a black
  square. Only long sheets / --frames workers showed it; a frame rendered alone was clean. core.js now keeps no
  fully transparent texel in sampled textures (alpha 1/255), uploads paper and glow once, and reseeds p5.brush per
  boil frame (brush.seed / brush.noiseSeed), which also makes every frame a true function of t. If a one-off
  artefact appears, re-render it alone before debugging the scene.
- **One pod's GPU serializes parallel renders:** 1, 4 or 8 render.mjs processes on one A4000 all gave ~630 ms/frame
  effective. To go faster, split the film across pods (one slice each; the MDS film's tools/final_render.sh --part).
- **Big watercolour fills are the cost:** one France-sized fill was ~600 ms/frame; a wash + ink outline reads the
  same at medium size.
- **Crews sharing a machine share one pod by default:** another crew's `stop` deleted a film's pod twice mid-work.
  `stop` now refuses while another checkout rendered in the last 30 min (`users` shows who; `--force` overrides), and
  CLAWD_POD_NAME / CLAWD_STATE_DIR give a crew its own pod. For a multi-agent build, start the pod with
  IDLE_MINUTES=90: agents read and code for long stretches without rendering.

- **CPU renders (`--soft-gl`) slow down inside one page:** a fresh page draws a frame in ~0.2 s, then after ~5 frames
  the same page takes 5–30 s per frame, whatever the content (Catapulte, 2026-10-11: the same frames were fast again in
  a new page). `render.mjs --frames --recycle=N` reopens each worker's page every N frames, but on this 8-core box
  page setup plus several workers fighting over SwiftShader made it slower overall: prefer a GPU, and keep CPU sheets
  short (≤ 6 frames per command) when one isn't available.
- **RunPod template pods that never start (2026-10-11):** four `clawd-render` template pods in a row never got a runtime
  ("no public ssh port after 10 min"), while a plain `runpod/base:1.0.2-ubuntu2404` pod with `env.PUBLIC_KEY` = this
  box's `~/.ssh/id_*.pub` and `NVIDIA_DRIVER_CAPABILITIES=all` was up in < 2 min. Workaround: create the plain pod
  (REST POST /pods, `name` = `$RP_POD_NAME`), write its id to `$POD_STATE`, then `remote/runpod_session.sh start`
  adopts it and runs the setup. It has no idle watchdog (that lives in the template's start command): stop it yourself.
  Root cause not found. Later the same night template pods started normally again (ready in 37 s), so it was most
  likely transient on RunPod's side: retry later before debugging the template.
- **Long `--clip` pages can render garbage on a pod** (Catapulte v3, 2026-10-11): `GL_INVALID_FRAMEBUFFER_OPERATION:
  glBlitFramebuffer: Framebuffer is incomplete` in the page log, and from early in the film the frames lost their washes
  (only ink, glows and paper left). It happened in one-page `--clip` renders on an RTX 3090 (driver 580) and an RTX 4000
  Ada, while 4-frame sheets on the same pod were clean, and v1/v2 of the same film (lighter frames) rendered fine
  with `--clip` on an A4500 (driver 595). What worked: `--frames --workers=2 --recycle=30` (fresh pages; 0 errors, 0.44
  s/frame on an A4000), then `--encode --audio=…` on the pod (it keeps out/ between calls; FRAMES=1 is needed to bring
  frames home). GPU vs page age is not separated: grep a render log for FRAMEBUFFER before trusting it.

- **`CLAWD_STATE_DIR` must be a short path** (manifold-films, 2026-10-22): the ssh ControlPath socket (`cm-<40 hex>.<random>`)
  lives in it and Unix socket paths stop at 108 chars. With `~/.cache/clawd-render-mf-look-paint` every ssh failed, so a
  healthy pod "never accepted ssh" and `ensure` deleted it after 15 min; only `ssh -v` shows the real error
  (`unix_listener: path ... too long for Unix domain socket`). `~/.cache/crp-<x>` works.
- **The CPU page slowdown, measured on a light scene** (manifold-films style test, line work + ~30 washes per frame, box
  load average 20-70 from other crews): one `--soft-gl` page drew 14 frames at 50-350 ms each, then one frame took
  94 s and the rest 1-16 s (24 frames in 6.8 min). The same frames on an RTX A4000 pod: 70-130 ms in a sheet.

- **rest.runpod.io stopped resolving (2026-12-22, NXDOMAIN on public resolvers too):** `runpod_env.sh` now checks and, when the host is
  missing, sends the same calls through GraphQL (`rp_gql`), which still worked. Template edits still need REST.
- **`--frames` is resumable, so it skips old frames:** after a rough at another fps (or any scene change) delete
  `out/frames` in this checkout's folder ON THE POD first, or the final film keeps rough frames.

### p5.brush traps
- **inkLine silently draws nothing** for 2 points with curvature > 0 and for a NaN point (core's lerp() on arrays
  gives NaN). Both are guarded in core.js now (straight 2-point lines, a console warning); paint() throws on NaN.
- **glow() barely shows on cream paper:** to light a point on paper, paint a warm wash spot and a thin ink ring under
  it; glow on top.
- **Light over dark can vanish.** p5.brush mixes colour like pigment, so depending on the colours a pale ink line
  over darker paint disappears (see the zoom bullet below for the colours tested). Paint light marks (ripples, foam,
  highlights on dark ground) as thin **washes**, e.g. `paint(ribbon(points, w0, w1), { wash: col, ink: null })`;
  use `glow()` for real light.
- **Big watercolour `fill`s bleed across the frame** (a fill over a very large rectangle smeared into the sky).
  Use `wash` for large areas; keep `fill` for small textured shapes.
- A translucent wash (`washOp` < 255) mixes like pigment too: a "water patch" painted over a character never
  matches the water around it. To hide what's under water (or behind anything), don't draw it: clip it.
- **Strokes far from the origin vanish under a zoomed camera** (p5.brush 2.2.3). From zoom ~2, a `paint()` outline
  or an `inkLine()` at world x ≈ 2300 left only a dot at its first vertex; drawn after `translate()` to its own
  centre, the same shape kept its outline at every zoom. `paint()` and `inkLine()` in core.js now draw every shape
  around its own centre (`centred()`). Shapes much bigger than the canvas still lose their outline: draw such edges
  as `inkLine`s no bigger than the canvas. This bug is what made marks show only their two ends as dots, and closed
  spline outlines only their endpoints (tested: fine at zoom 1–1.5 even far from the origin, a dot at 2.2 unless
  centred). Pigment mixing is a separate effect: a cream line over a navy bar vanished at zoom 1.6 with outlines
  fine, while pale #EEF7F3 over dark teal survived.
- **A NaN coordinate in a polygon throws** "Failed to construct 'OffscreenCanvas': Value is not of type 'unsigned
  long'", with a stack that points at the shot, not the NaN (Plink's came from `Math.acos` of a ratio > 1).
- **Outline weight scales with the camera's zoom.** A fine outline at zoom 1.3 makes a small drop a dark speck at
  zoom 3: keep the on-screen weight (`sw × min(1, 1.6/zoom)`), and give shapes a few px wide a paler outline.
- Every `paint` call costs; hundreds per frame are fine. Cap particle counts (e.g. sort by importance).
- **A `curv` shape taller than ~1500 px vanishes entirely** (1200 px renders, 1600 px and up is gone); the same points
  without `curv` render at 3200 px. Big wipes and blots: many points, no `curv`.
- **`curv` also erases the notches between puffs.** For clouds, bushes and tree lines, build the outline as the upper
  envelope of several circles, sampled densely, and paint it as a straight-edged polygon.
- **Clipping works:** p5 2.x `beginClip()`/`endClip()` inside `push()`/`pop()` clips washes, fills, strokes and `glow()`
  (tested at zoom 1 and 2). Call `flushBrush()` before the clip and again before `pop()`. Windows, screens, framed
  pictures, a full-frame sky inside a window (lib/rooms/room.js `ROOM.clip`).
- **A NaN colour dies far from its cause:** `seg(t, Infinity, Infinity)` is NaN, `mixCol` turns it into `'#aN'`, and the
  page throws "Invalid color string" with a stack that stops at the loop, not the asset.
- **`-(x) ** 2` is a SyntaxError that kills the whole file**; the page logs "Unary operator used immediately before
  exponentiation" and the render then fails with "X is not defined", pointing at the demo. Write `-((x) ** 2)`.
- **A hole in a `wash` needs the inner loop wound the other way:** p5.brush fills nonzero, so one polygon made of an
  outer box, a bridge and an inner loop cuts a hole only if the loop runs opposite to the box (lib/camera/shaped_iris.js).
- **Outline weight doesn't follow `scale()`:** a small character needs line weights from its own size, not Clawd's `u`
  (the bug's legs became black blobs), and a body squashed flat keeps its full outline (a solid black bar): thin it as
  it flattens (`sw × (1 − .55·flat)`) and drop the small inner shapes.
- **The ink brush tapers along a stroke** (`pressure [1.15, .75]`), so one long outline around a symmetric object fades on
  one side: draw symmetric outlines as two mirrored strokes.
- **Pale over dark as a full wash works:** pale 255-opacity washes read cleanly over a night sky (rain streaks at night).
- **Imported code keeps light ink over dark** even when its author knew the trap: check every light line in an import.

- **Tiny shapes with an outline become black specks** (water drops a few px wide): the ink brush has a minimum width, so
  below ~10 px on screen paint a flat wash with `ink: null`.
- **Loop order when shapes nest** (tunnel arches): paint the biggest first; the other way round the nearest one covers all.

### Patterns
- **Grading a whole drawing:** `graded(c => mixCol(c, night, .6), () => draw())` (core.js) passes every colour painted inside through a function:
  night, a blush, a rim of light (the same drawing twice, pale and shifted, behind the dark one). With a constant function and
  `NOFILL = true` any character becomes its own exact silhouette: draw cast shadows with the character, not with a new shape.
- **Metal without gradients:** 5-7 flat ribbons along a tube, each narrower and pushed toward the light, plus a thin cool one on the dark
  side (`SOLO.brass`). Scale the ribbon widths by k(i) per point and the shine opens along the tube as k grows.
- **Folding a flat character:** split every shape at the crease line and squeeze, shear or mirror the far side (`FOLDS`, `pieces`). A mirrored
  piece goes on top in the back's colour. Unfolding is the same numbers going back to 0.
- **A shadow must be read upright:** shadows lying sideways on a floor didn't read (a bee became a chicken); on a wall they did at once.
- **Narrated films: the voice sets the clock.** Write the script with `{beat}` markers and `[pauses]`, voice it
  (edge-tts gives word boundaries), and derive shots, beats and every word's time from the voice. Time every read
  from a beat or, better, from the exact word ("tosses") so the action starts as the word starts; a re-voice then
  moves everything with nothing to fix. Words: match the TTS's tokens ("In 1954" is one token) and pick the n-th
  occurrence. Pipeline and tools: the MDS film (~/claude-playgrounds/mds-explainer: pipeline/narrate.py, tools/tl.mjs).
- **Explainers: check every claim against the data before voicing it.** Narration written from expectation said
  things the computed results didn't do ("the ring evens out"); a builder measuring caught it.
- **Real data as motion:** play real iterates with a monotone cubic (Fritsch–Carlson) time map through
  [time, iterate] keys pinned to words, Catmull-Rom between iterates, log interpolation for a stress gauge; assert the
  math at load (e.g. an update equals the next iterate; a majorizer stays above the curve).
- **Reads the narrator names need a push-in** (a table at 20% of the frame reads as texture). Reactions without losing
  the data: a crash zoom onto the character (~.17 s in, ~.6 s hold, ~.8 s out), timed so the next read starts as it
  pulls out. A list named quickly: toss each card past the lens (big, ~.5 s), then down to its slot.
- **Held and thrown props:** `armTip(x, y, u, o, 'L'|'R')` (clawd.js) is the arm tip in world space. Pop a prop into
  the hand during the wind-up and launch it from the tip; a prop that appears mid-air doesn't read as thrown. A string
  held between both tips: line drawn BEFORE clawd() (behind the body), beads after, and mouth: null (a string across
  the face reads as a mouth). Clawd's 2.2u arm nubs can't sell an overhead wind-up: lean the body, squash, stretch,
  smear. Launch a thrown handful together (≤ .02 s stagger), vary the flight times.
- **emotions() at a cut:** feed it film time with the previous shot's mood as a key before the shot, or the first
  emote re-pops and the idle's phase jumps. A key with new overrides but the same emotion still fires a take: steer
  eyes with lookX/lookY on the pose. 'happy' eyes are closed arcs (lookX does nothing).
- **Many lines on screen (60–90 springs or chords) become a scribble:** fade the ones near rest as the layout settles
  and treat the bundle as one read.
- **Subtitles in post:** keep what matters above y ≈ 930 (a burnt-in band below). With Clawd on the desk, its eyes stay
  above screen y 900 at zoom z only if cy ≥ HOME.y − 6u − 360/z.
- **Don't zoom out past what the set paints** (≲ .75 showed bare paper at the frame edge in the MDS film).
- **A thing at the frame edge by a sliver reads as a framing error:** fully in or fully out.
- **One outline around a group of overlapping shapes** (a dust cloud, a bush): paint every shape's outline first, then
  all the washes over them. The washes cover the inner outlines and only the silhouette stays inked.
- **Parallax inside one camera:** per layer of depth d, `translate(c); scale(zd/zoom); translate(-(c·d + ref·(1−d)))`
  with `zd = 1+(zoom−1)·d`; fill the layer's visible rectangle with hash-indexed tiles so it is endless and nothing
  pops in. Sample long edges (ridges, band edges) at fixed world x, or they crawl while the camera pans (lib/sky/).
- **Blends across a cut:** never paint the RGB average of two scenes' colours (sky blue + violet = grey mud); give each
  streak one scene's colour and alternate them (lib/camera/whip_pan.js). Covers built from tapered shapes: push the tails
  off-screen at full cover and check the overlap numerically, not by eye.
- **Check loops without rendering:** `node lib/debug/check_loop.mjs --use=… --loop=… --sheet=…` runs a loop in node
  (p5/p5.brush stubbed) in about a second and exits 1 on invalid colours, NaN points, exceptions, unbalanced push/pop or
  camBegin, `Math.random()`, or a frame that differs when drawn twice, with a stack into the asset; it also counts paints,
  fills and glows. `lib/debug/paint_count.js` logs paints per frame in a real render.
- **Every `glow()` and clip flushes the brush** (a one-pixel watercolour fill): a glow per small window costs more than it
  shows. Glow the few big lights (shops, lamps, neon), and paint only the lit windows of a window grid: a city of windows
  stays cheap and the flicker still reads (lib/rooms/street.js).
- **Water in perspective:** give each row of water a parallax depth running linearly from the far edge's depth to 1 at
  the waterline, build band edges in their own layer and map them into the world (`Parallax.map`), so one flat surface
  slides right under pans and zooms (lib/sky/sea.js).
- **Don't overshoot a size interpolated in log space:** a `backOut` 12% overshoot on a ×20 log-scale iris became a 30%
  dip. Overshoot in linear size near the target.
- **Slow particles and intensity ramps:** snow takes 7–13 s to cross the frame and intensity only applies to newly
  spawned flakes, so a ramp from zero leaves the frame empty for seconds; start it before t = 0.
- **A prop in a hook inherits the body's squash and rotation:** a balloon went flat on a landing. Undo them inside the
  hook (`scale(1/|sx|, 1/sy)`, `rotate(flip ? rot : -rot)`) for anything that hangs in world space. For rain to splash
  on a held prop, keep the prop's geometry in one function shared by the drawing and a world-space helper
  (`held.canopy` → rain.js `surfaces`), or the splashes drift off it.
- **Secondary characters on `emotions()`:** for 0.5 s after each key it returns `col`/`dk`/`lt` = Clawd's clay and
  `tint: null`, so a character reading `col` flashes terracotta: name its colours differently and cross-fade its own
  tint. Its body motion is beat-locked too, so a second character on the same emotion bounces in unison with Clawd:
  evaluate its motion half a beat later (lib/cast/bird.js, cat.js `act`).
- **`eye()` draws the catch-light only when u > 9:** for small characters draw at `U = max(ue, 9.5)` inside
  `scale(ue/U)` (divide `sw` by the scale), only when `ue·zoom > 9`, so close-ups get the highlight.
- **A container around a character goes in two layers:** a back tint before it, glints and the outline after it with
  the mouth edge left open (else the closed outline cuts across its feet); keep glints off the face (lib/cast/bug.js jar).
- **One-outline creatures from a tube:** a 3-point spine with a width per point and rounded ends gives bodies, legs and
  tails as one outline; poses morph by interpolating ~20 numbers, so in-betweens come free. Draw the face after any
  limb or wing that can cover it.
- **Poses that wrap, not spread:** `pose(t, o, opts)` returning `o` changed can add to `dy`/`sq`/`rot`, which a spread
  can't, and poses nest: `typing(t, sit(t, feel('happy', t)))` (lib/actions/, like plink's `withLegs`).
- **Pivot a seated body at the seat:** `dy = 2·sy·cos(rot) − h`, `dx −= 2·sy·sin(rot)` (sy = vertical squash) keeps the
  underside on the seat through takes and wobbles.
- **The back view hides raised arms** (both are drawn behind the body): cap the arm angle (~1.1 rad) for gestures seen
  from behind. And the `draw` hook paints over the body: right for legs pointing at the camera, wrong for legs behind
  something, which must be skipped.
- **Accessories drawn in the `draw` hook get the pose for free** (squash, rotation, flip): a snow cap, a hat, a bandage.
- **Point-of-view eyelids:** lashes read when they hang from the rim into the view; drawn up over the lid they look like
  stitches.
- **Marks that drift and fade in cycles** drift only during their visible life and reset while invisible; unbounded
  drift carries a mark out of its tile and it pops at the frame edge.
- **A shaded underside without clipping:** walk the outline points below a wavy cut line and close them along that line.
- **Rendering on a GPU (mats/RunPod) doesn't copy `out/`:** a `--use` script kept there is silently skipped (one
  ERR_FILE_NOT_FOUND line, then "no loop named"). Keep scratch loops in a synced folder.
- **Sync by construction.** When the soundtrack is generated (e.g. synthesized from events), export the events'
  timing and geometry to a data file the scene reads, and paint each event from that data. No hand-syncing.
- **One timeline, two readers.** Keep shot starts and named beats in a JSON file read by both the sound generator
  and the scene (`beat('C.land')`), so moving a beat moves the picture and the sound together.
- **Legs (or any part) through the `draw` hook.** `noLegs: true` + drawing the legs yourself in `draw()` lets a foot
  reach, dip, dangle, and lets legs be cut at a line (a waterline). Reproduce the kit's side-view walk formula to
  phase-lock steps to footfall times (a leg pair touches down at walk = 0.25 + k/2).
- **Continuous camera over small reframes.** A cut that changes the framing only a little reads as a glitch. Keep
  the camera continuous, or make the cut a clearly different shot.
- **A foot's splash only reads if the foot is planted in world space.** The kit's walk slides the legs with the
  body; solve each leg for a fixed world point instead (Plink's `reachFor`/`legSole` in lib/plink/legs.js). In side
  view a lifted foot needs clear water or air under it: step a far leg together with its near partner.
- **A tiny event needs a close-up of its cause** (a 12 px drop at a medium framing is invisible).
- **Hold the look before the move:** a character "remembering" something needs ~0.4 s of looking while the thing
  glints; 0.15 s didn't read.
- **Time every shot from its own start (`lt`, `dur`) or from named beats, never absolute seconds**, so retiming the
  film is a timeline edit.
- **Ink only the edges seen against the air.** Closed outlines on water turned a splash's lip into a pot. Paint drops
  first and the water sheet over them, so they appear as they fly clear; put footfall splashes in front of the
  character (behind, its body hides them). A column rising straight behind a head reads as an antenna.
- **Parallel agents on one film:** split the scene into files with one owner each, share constants through one
  namespace object, let people request cross-cutting things (e.g. sounds) through the shared timeline file. A
  supervisor merges in a fixed order and regenerates generated files after each merge (take either side of their
  conflicts). Teammates merge the main branch in whenever something lands, so they check against the real thing.
  A take handed between two owners' shots: the earlier shot exports its camera and pose functions, the later
  one blends the camera over ~1 s.
- **Math explainers in 3D without a 3D engine** (manifold-films style test, 2026-10-22): project with a tiny orbit
  camera (`P(p) -> [sx, sy, depth, px per unit]`), then paint depth in layers: the object's shaded body, everything on
  the far side (paler: mix toward the body colour, smaller, thinner), a translucent glaze of the body colour
  (`washOp` ~110), then the near side in full ink. A point on a unit sphere faces the camera iff `p . dir > 1/D`; a
  polyhedron edge is near iff one of its faces faces the camera. Keep glazes in the body's hue family: pale ochre faces
  over a blue sphere went green. Labels and captions: `letter()` with a CSS `font` string and `ink: false`; its halo
  width is .12 x the size argument, which the font string overrides for the glyphs, so a big size + small font = a wide
  halo. Code: ~/claude-playgrounds/manifold-films/engine/styletest/paint/kit/src/scenes/mf_*.js.

- **Band shots on a shelf:** compute the camera's y from the zoom (`shelfY - 275/zoom`), so the board always sits at the same height in the
  frame; hand-picked y values left half the frame empty.
- **A sound list as the animator:** helpers over the sorted onsets (`since`, `until`, `held`, `glide`) give every player a pose that is caused
  by its own notes, and `until` gives the wind-up BEFORE the hit (a hammer, a falling drop that lands when it's heard).
- **Count the beat from the ticks, not from bpm:** with a short bar and an accelerando, a phase interpolated between the
  recorded ticks stays right everywhere (`AC.ph`).
- **Inserting a pause late in a film:** shots after it run on the old clock through a wrapper (`t => shot(t - SH)`), with SH read from the
  timeline; nothing inside them changes.

## Films

### Plink (2026-09-23) — ~/claude-playgrounds/water-step/animation
Clawd crosses a stream; the soundtrack is synthesized from bubble physics (../synth) and every droplet, bubble
and ring is painted from the same events. First audience notes on v1: the paw touch had no sound of its own; the
trot read as a looping walk with splashes at arbitrary moments (cause → effect must read: the foot visibly comes
down into its splash); a small camera change between two shots looked like a glitch; only water made sounds while
lots else happened on screen; the last scene felt disconnected from the story.
Round 2 (five Claude instances: sound, trot, splash, story, and a supervisor) fixed all five: v2 is 27.2 s with a
tuned-bubble melody and cartoon sounds, all synthesized. Reusable code: `lib/plink/`. The film's own lessons, in
detail: its `animation/LESSONS.md` (public copy: https://github.com/Butanium/plink).

### Asset library round (2026-09-25) — lib/sky, rooms, weather, cast, actions, camera, imported
Six painter instances and a harvester, each in its own worktree, grew `lib/` from one film's snapshot into loadable
assets (one global per file, a demo loop and a render sheet each; `render.mjs --use=` loads them; `lib/gallery.mjs`
shows them all). A studio-lead reviewed every sheet once before merging. What it taught:
- **Rich backdrops are expensive:** the room kit is ~200 paints + 120 ink lines + 10 glows, 0.8–1 s/frame on an RTX
  A4000; on this CPU box that's tens of seconds. Draft mode (`--draft`, fills as flat washes) exists for previews.
- **The kit's Chrome renders only on physical GPU 0** (EGL ignores CUDA_VISIBLE_DEVICES): a mats hold that lands on
  another GPU can't render, so check which GPU the hold got before relying on mats.
- **Harvesting forks:** 36 forks, all forked after the MIT licence landed, all on an unchanged `clawd.js`, so imports
  drop in; the work is untangling a film's namespace. Four forks independently built a draft mode and three made the frame
  size configurable (9:16): signals of what people rendering without a GPU, and for phones, need.
- **Draft mode, measured** (kit demo, 3 frames at 480 px): on the GPU pod ~3–4× faster; on this CPU box a typical frame
  only 1.5–2× faster, but every normal CPU run had one frame stall for 41–94 s (not tied to one time; cause unknown, maybe
  the page's first big watercolour fill) and draft never stalled. Use `--draft` for CPU previews.
- **Imported characters often seed the boil once for the whole body** with moving parts drawn first, so everything after
  re-boils every frame: give each moving part its own `boilSeed`.
- **A prop that repaints Clawd's arms depends on `clawd()` internals** (the boil key format, the arm pivot, the jitter
  amount): say so in its header (lib/imported/bianbianzhu/ukulele.js).
- **Parallel painters in one repo:** one worktree and one category folder each, README rows under pre-made headings
  (merges then conflict rarely), render slots shared machine-wide (`render_shared.sh`), lessons sent to the lead instead
  of edited into this file by six people.

### Strings (2026-09-25) — ~/claude-playgrounds/mds-explainer (an 8.6-min narrated explainer of multidimensional scaling)
Clawd rebuilds a map of France from a bag of strings cut to road distances, then the film goes through springs and
stress, SMACOF and majorization, the rotation/reflection symmetry, classical MDS (double centring, eigenvectors),
Ekman's colour data folding into the colour wheel, nonmetric MDS (Shepard staircase) and choosing dimensions. Every
result on screen is real (pipeline/mds_data.py). A narrated film: script with beats → edge-tts voice with word timings
→ timeline; subtitles in post (soft track + a burnt-in version). Five builders (two shots each, own worktree), a sound
teammate (synthesized bed + sfx, ducked, −16 LUFS) and a director; ~5 h of building. What the crew learned is in the
general sections above (Rendering, the new traps and Patterns); per-builder notes: the film's story/LESSONS_FILM.md.
The hardest bug: the long-page stale-GPU-memory artefact (Rendering), root-caused by builder-b with GL instrumentation.

### Catapulte (2026-10-10) — ~/claude-playgrounds/catapulte
A 54 s match d'impro: Clément (a human rig, new: `lib/cast/human.js`) and Clawd in hockey jerseys; every mimed object the
partner accepts becomes real (an orange, a catapult), the orange goes through the roof, the referee is buried in the
audience's slippers, the orange comes back. Soundtrack synthesized by a teammate from the same story.json beats.
- **A human next to Clawd:** IK on two-bone tubes with hand targets (body space or world) was enough for every pose
  (cupping, slapping, hauling a rope, an arm up holding a prop); knees bend outward in a front view and toward the
  facing side once turned, or the legs read knock-kneed. Head ~12% bigger than real proportions reads better.
- **A mimed (imaginary) object:** dashed outline as short wash ribbons WITH a thin ink outline, plus a faint glow
  behind it. Without the ink the dashes vanished over a white jersey and the grey floor. Hold the mime away from the
  body, against a dark or mid background, at arm's length.
- **"It becomes real":** clip the real drawing to a circle growing from the touching hand (`beginClip`), ghost outside,
  a pop of light when it completes. Reads at a glance.
- **Someone mimes a big object:** draw the ghost's parts one by one while the character darts around the shape
  (`sketch` 0..1 on the catapult); a ghost that just fades in next to a gesturing character didn't read.
- **Things thrown onto someone:** a mound polygon growing with the number landed, under the thrown props, turns a
  scatter into a heap that buries them.
- **A shared stage drawn by one `stage()` function** (set, crowd, camera, optional whip pan) kept nine shots
  consistent; ease each shot's camera from the previous shot's end, or the small reframe at the cut reads as a glitch.

### Save Before Flight (2026-11-08) — ~/claude-playgrounds/save-before-flight/animation (rough cut only)
A 22 s film of a swarm.art stage (a floppy disk on a meadow, a runway out of its shutter): Clawd pushes the shutter open
and runs up the runway to the horizon.
- **Perspective without 3D:** on a flat ground seen from above, size is linear in distance below the horizon:
  `u = u0 · (y − horizon) / (y0 − horizon)`. Running away = y toward the horizon and u with it; a `back` view with `walk`
  and a small bounce reads as running even at u ≈ 3. Hide the character below u ≈ 0.6.
- **Porting a still:** a p5.brush `layer(P)` module written for a 600-unit square maps into the kit's world by one scale
  and one offset (here ×3.2, horizon at y 115); keep its geometry as data so the stage and the motion share it.
- Flat washes for big areas kept a wash-heavy 22 s film at 220 ms/frame `--clip` on an A5000 with no FRAMEBUFFER
  errors; a 4-frame `--soft-gl --draft` CPU sheet ran at ~90 ms/frame for the same scene.

### Accordion, Not Cello (2026-12-22) — ~/claude-playgrounds/accordion-film/animation
A 104 s musical cartoon for a polka: seven instruments that are two things at once (a cello whose belly is bellows, a bee in a
tuba) play while a cake bakes. Every squeeze, drop and hammer blow is drawn from the soundtrack's note list. Code: `lib/accordion/`.
- **Cast sheet first, rest and playing side by side:** the jokes that carried the film came from looking at it (reels can't shut, so
  the cassette is the one that sweats).
- **Ask what a character can't do.** Screws turn instead of looking; the timer never looks at all. Each limit became a gag.
- **A cause for every end position:** the horn stands on the timer because nobody thinks about the timer, so the bell throws it.
- **From huge to small in one move:** two lights in a tunnel match-cut onto goggles at zoom 30, then one log-eased pull-back.
- **A long look needs a reverse shot:** the face between dark silhouettes, seen from the shelf, then the row, then the face.
- Side view: the near arm covers a happy eye and the mouth and leaves stray marks; use normal eyes, no mouth, arm down.
- **Re-rendering part of a film:** delete that range on the pod and let `--frames` fill it (the film's `redo.sh "a b"`). A shot whose
  start moved has a new `dur`, so ALL its frames change: redo it to its end, or a jump appears where old and new frames meet.
- **Find jumps by numbers:** mean difference between consecutive frames at 160x90 lists every cut; any time that isn't a cut is a fault.

### Horn Concerto (Unfinished, Not His Fault) (2026-12-25) — ~/claude-playgrounds/horn-film/animation
A 186 s film: a cardboard horn is interrupted by a real orchestra until, during one held note, he gets round. Code: `lib/concerto/`.
- **One sheet decides:** the hero flat, folded and round on one page came before any set; if that hadn't worked nothing else would.
- **Set-up and pay-off in the walk:** he enters edge on, a line, and nobody remarks on it; he leaves the same way with a side.
- **Continuity is an idea generator:** the director noticed that the curtain was closed three shots before the ending ignored it. The fix (use it
  as a screen for the shadows) is the best picture in the film.
- An orchestra of 16 instruments with faces costs ~0.3 s a frame on an RTX 2000 Ada, because everything is flat washes: no fills.
- **One-frame twitches come from envelopes:** an attack that restarts at .4 on a tied note dipped the whole body for one frame, four times in the
  key shot. Compare each frame with both its neighbours (they agree, it doesn't) on the finished film; the eye misses it in stills.
- **What a thing is made of needs its own read, early and held** (first viewer, 2026-12-26). The horn was only cardboard, but the viewer took
  him for a real horn behind a cardboard front and kept looking for what was behind it. The two shots that could have said so went by too fast:
  he walks on edge on for 2 s, small, among other things to look at, and his printed back is never shown in the film at all. Next time: stop
  on the edge or the back for a full second, alone in the picture, before the story starts. The transformation itself was seen at once.
  Done in the second version: he turns the wrong way first and tunes with his bare cardboard back to the hall. An explanation the viewer needs
  can be a joke about the character.
- **Changing a few seconds of a finished film:** render only those frames (`FRAMES=1 … --frames --range=a:b`), set them into the old video with one
  ffmpeg `trim`/`concat`, and compare every frame outside the stretch with the old film (the horn film's `splice.sh`). Pod time: under 5 minutes.
