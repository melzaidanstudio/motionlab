> **JadiTulis:** the look comes from `scripts/Jatul-coretan.js` (`reference/coretan/visual.md`). From this file use the engine, timing, camera, transitions, text-free helpers and checks. Ignore the people (`actor4`, CAST4), the sets (`ENV4`), `PAL` sky palettes and the Style 1 type: they are the old look.

# Kit API, shared core (Build step): read before writing scenes*.js

**Removed on 2026-11-16** (customer: drop the Harinesia leftovers): `person()`, `actor()`, `actor4()` and the V4 world sets, the cat, HUD cards, kinetic type, the style-1 poster, the phone/profile-head/props/space/seat helpers and `library.js`. Any mention of them below is history; people are `chibi()` and the look is `coretan/visual.md`.

`mv.py build` makes `anim.html` = `scripts/template.html` (ENGINE + Style 1 kit) + `scripts/kit.js` + the video's `scenes*.js` (sorted: `scenes-a.js`, `scenes-b.js`, …). The scene files hold only that video's choreography: a `T` word-time map, one function per scene, scene-only props, and `render(t)`. Don't open `template.html` or `kit.js` unless you need to change them; don't redefine any name below (build prints `WARN … redefines …`; a repeated `const` blanks the page). A helper the video needs goes in its own scene file; never edit `kit.js`.

## Detail Floor (v2) — what every new element has to pass
Written so it can be checked without taste: read the code and answer yes/no. Anything that fails doesn't go into a render.

**A · every new drawn shape**
1. **Has a light direction.** At least a shade band on the side away from `LIGHT`, coloured by `shade()` — never a darker hex typed into the scene file. Flat UI (chips, captions, headlines) is exempt.
2. **Has a contact shadow** if it rests on anything (`groundShadow`). If it's in the air it still has one — wider and fainter; that's how the viewer reads the height.
3. **Takes its line weight from the table**: hero 11 · prop 7 · background 0 (silhouette, no outline, contrast pulled down), chosen by which plane it's in — not a default 9 for everything. Max 3 line weights in a frame. **v4 (JadiTulis's pick, thin colour line):** characters draw with `LOOK4.line='self'` (a thin line in a dark shade of each shape's own colour); props and objects follow it — about 5–6 px in `shade(fill,.6)`, or no line when they sit in a `layer4` set; the sets (`envBack4`) are lineless, shaded. Navy `#10233F` lines stay for UI, type, callout pills, arrows and diagrams.
4. **Takes its colours from the scene palette** through `PAL.cur` / `shade()` / `tint()` / `haze()`. A colour that is genuinely the object's own (a red bus) is fine, but its shadow still goes through `shade()`.
5. **Has at least one secondary detail** if it's over 40% of frame height (a seam, a screw, a leaf vein, a texture line). Under 15% of frame height the opposite applies: silhouette only, no outline.
6. **Its smallest text is ≥ 44 px** on the 1080 frame. Below that, delete it rather than shrink it — it's mush on a phone.
7. **Drawn in local coordinates** with one `translate/scale`, with `lineWidth` and `setLineDash` divided by the camera scale, so the same element works in an ECU and in an XLS.
8. **Deterministic**: `rand(i)` only. No `Math.random()`, no wall clock.
9. **If it has eyes, it obeys the five style bans** below — including an object that "becomes a character" (a pen cap, a sink hole, a butterfly).
10. **Used a second time → it moves into `kit.js`** plus one line in this file. Never copy-pasted between videos.

**The five style bans (characters), v4 wording.** `actor4()` obeys all five; they matter when you build an object-character or extend the rig. The big head, the round eyes and the symmetric face are the channel's appeal; these five break it:
1. **No nose that breaks the silhouette.** A small mark inside the face (face C's nose curve, face B's shadow dot) is fine; a nose that sticks out of the outline is not.
2. **No asymmetric face.** Turning the head slides the whole face group (`turn` does it); both eyes stay identical. Never squash the far eye.
3. **No visible elbow or knee joint.** v4 limbs have two bones (that is what lets knees and elbows bend), but they are drawn as one tapered tube with a soft bend and a merged outline — never two sticks with a dot or a crease at the joint. Hands have real fingers (v4), drawn small and chunky; no thin spidery fingers.
4. **Head never shrinks relative to the body.** Big head as before (JadiTulis's pick, about 43% of the height); `P.headScale` stays 1.
5. **Shapes always overlap, and a group is one silhouette.** Far arm and far leg behind the body, near ones in front; a group's outline is drawn behind its fills, so hip and thigh, arm and hand join without a seam.

**B · every frame**
- No two consecutive scenes share a shot size. Every video has at least one ECU and at least one XLS. Sizes by subject height: XLS ≤0.15H · LS 0.30H · MS 0.50H · CU 0.75H · ECU >1.0H (cropped).
- The subject is not dead-centre two scenes in a row; use the thirds, x = 360 or 720.
- Three planes are filled — far / mid / near. An empty near plane is a decision, not an oversight. **v4:** a set from `envBack4`/`envFront4` fills all of them (blurred far, back wall, mid, blurred near) with parallax; a custom set is built the same way with `layer4` + `camZ4` (section V4 WORLD).
- Max 3 line weights, max 5 hues + 2 neutrals.
- Yellow (`#FFD23F`) appears in at most 3 places. The active caption word already spends one.
- Safe area (Instagram Reels, pelanggan 2026-11-15): content between y≈250 and y≈1250, captions at `CAP_Y` 1360 (ending above y 1500), nothing important in the right 120 px or the left 60 px (`style1/visual.md` → Safe zone Instagram).

**C · every movement**
- No frame is truly frozen: there is always a breath, a drift or a blink, even in a "still" scene.
- **v4: nothing changes in one frame** (JadiTulis, 2026-11-04). Characters blend between poses (`gesture4`/`blendPose4`), and `python mv.py smooth anim.html` must print `smooth: no jumps, nobody frozen` before the render.
- Pop 0.18–0.32 s. Nothing instant, nothing over 0.5 s.
- A big move gets 0.07–0.13 s of anticipation in the opposite direction first.
- A group of ≥3 elements is always staggered 0.04–0.08 s per item. They never arrive together.
- The camera does not move and change subject at once: one move either reveals or follows, not both.
- Hold 0.4 s on the last frame of a gag before cutting — that's the viewer's reading time.

**D · every video**
- **Max 3 palettes**, one per act, switching only on an act boundary — never mid-explanation.
- **Meaning colours come from `SEM`, and mean the same thing in every video (v3):** red `heat` = panas/listrik/arus · green `safe` = aman/normal · blue `magnet` = magnet/gaya tarik · yellow `focus` = "bagian ini, sekarang" · orange `hot` = lebih panas dari seharusnya · cyan `cold` = dingin. Only the part being talked about gets one; the rest of the object stays in the palette. Never use a SEM colour for decoration (a red that isn't heat, a blue that isn't a magnet), and never two meanings with one colour in the same video. `focus` counts toward the 3-yellows rule.
- **No dead stretch (v3):** `mv.py dead anim.html` finds every stretch of ≥ 2.5 s with only ambient motion (captions off). Each one gets a camera move, a pop-in or a reaction keyed to a word inside it.
- **No end card.** Every video loops: its last frame is frame 0 (`workflow/build.md` → Loop frame). `endCard` is legacy (old scene files only); `mv.py build` warns on it.
- **People go through `actor4()` in v4** (section V4 below); `actor()` only for old scene files, never a bare `torso()` + `person()` (build warns). That call is the v1 look — small eyes, flat skin, frozen — and is why the v2 character upgrade never showed in practice.
- The beat sheet has a **shot size** column and a **palette** column, filled in before anything is drawn.

## Drawing lessons (still true in v2)
- **Layout with a top-band HUD** (`calHUD`, `eyebrow`/`hudTitle`/`progressDots` sets): the HUD owns y 150..520, so kinetic type (`kicker`, `statChip`, labels) goes at y ≈ 620–700, not the default 300–370. Every HUD element is centred on x = 540 inside 140..940 (the right 140 px is TikTok/Reels UI); a strip anchored at x0 = 80 looked off-centre to JadiTulis. When a title has to sit on busy art (a clock face, a crowd), use `blockTitle` — its colour block keeps it readable — instead of an outlined `kicker`.
- `ctx.save()/restore()` do not save the current path: stroke a shape before you `clip()` and hatch it; stroking after the restore hits the last hatch line (a stray diagonal at the screen edge).
- Emoji fonts are unreliable: draw icons. Poppins Bold comes from the template's Google Fonts link; `mv.py` waits for it.
- Captions are ENGINE code: chunks ≤3 words / ≤17 chars, break on punctuation and on pauses >0.35 s, active word yellow from its start to the next word's start; every chunk's `t0` is computed before any `t1` (else all captions vanish, NaN). Only touch it if JadiTulis asks for a caption change.
- **Never wrap a whole scene in `ctx.filter` blur** (selalu-beruntung s16: the city drawn under `blur()` cost **49 s per frame**, because every fillRect of the sky/ground was blurred on its own, and stalled `mv.py smooth` for 30 min). Blur a cached `layer4` (blurred once) or push the scene back with a flat veil (`globalAlpha` .3 sky colour over it). Time a scene with `getImageData(0,0,1,1)` after `render(t)`: a plain `performance.now()` around `render` misses the raster cost.
- `ctx.filter` works in this pipeline (headless Chromium) and is how soft shadows, glows and depth of field get done — but it is applied in **device** pixels, so multiply any blur radius by `SS` and by the camera scale. `groundShadow` already does.

## ENGINE (template)
- `W=1080, H=1920, WORDS, DUR, cv, ctx, PI, TAU`
- `clamp(x,a=0,b=1)`, `lerp(a,b,k)`, `p(t,a,b)` = progress of t in [a,b] (0..1), easings `eo` (out), `eio` (in-out), `back` (pop overshoot), `elastic`; `bell(x)` = sin(clamp(x)·π); `rand(i)` deterministic 0..1 (never `Math.random()`)
- `wt(li,wi)` → word start (from prep's `li wi:word@t0` listing); `Wd('banjir',n=0)` → n-th occurrence (throws if missing)
- `camAt([[t,cx,cy,scale],…],t)` → `[cx,cy,s]` eased; use as `ctx.translate(ax,ay);ctx.scale(s,s);ctx.translate(-cx,-cy)`
- `drawCaption(t)`: always last in `render(t)`

## kit.js
- `SK` = mouth tongue purple purpleL hairY shirtY; `OFF`/`octx` snapshot canvas (used by xfade/iris)
- `bgGrad(c1,c2)` vertical gradient; `dotsBG(t,col)` drifting soft dots
- `talkAt(t,[lines])` → mouth 0..1 while a word of those lines is spoken
- `shake(t,t0,d=0.3,amp=18)` → [dx,dy]; `flash(t,T0,d=0.18)` white flash around a hard cut
- transitions (A, B = draw callbacks, both get the same t): `swipe(t,a,b,A,B)` (+ speed streaks; each side clipped to its part of the screen, so a scene that fills beyond the screen is fine), `xfade(t,a,b,A,B)` (match cut), `iris(t,a,b,A,B,cx,cy)` (B revealed in a growing circle); `clearAll()` resets the canvas (start `render` with it)
- `torso(x,y,r,col)` then `person(x,y,r,o)` — **v1 building blocks: scenes use `actor()` (CORE-2 · C2)**, which wraps them. person(): head radius r at x,y (body reaches y+2.05r). o: `mood` smile talk sly confused shock cringe hum bite sheepish happy frown stern · `eyes` open sly shock squint closed happy (default per mood) · `lx,ly` look −1..1 · `talk` 0..1 · `skin hair hs`(0..3 hair style) · `wild` (wild hair colour) · `red` flush · `blush sweat steam` 0..1 · `earGlow earCol` · `browW browCol` · `rot` · `t`
- `crowd(t,o)`: five people (`CROWD` = [x,y,skin,hair,hs,shirt], heads y≈600–770). o: `people checks[5] lookX ly mood eyes nod dark q`
- `shudder(r,t,a)`: cringe lines beside a head (call inside the person's translate)
- `phone(cx,cy,s,t,o)`: 540×960 phone with a group chat; o: `rot title sub vn`(voice-note bubble 0..1) `prog playing len`. `phonePt(cx,cy,s,rot,x,y)` → screen point; `VNX,VNY` = bubble origin (play button at VNX+56,VNY+60)
- `squeakRings(x,y,t,t0,a0,a1,a)`: spiky yellow sound rings in the angle range a0..a1
- `waveCard(cx,cy,a,label,col,{amp,freq,lw,speed,mix,h,fg},t)`: 800-wide card with a moving waveform
- `subwoofer(x,y,s,pulse)`, `eqPanel(x,y,a,boost,t)`, `meter(x,y,lvl,a)` (VOLUME), `micStand(x,y,s,glow)`
- `profile(t,o)`: side head facing right, head-local coords (head ≈ x −300..335, y −340..470, shirt to 650; ear −45,30; mouth 276,163). Caller: `translate(HX,HY);scale(s,s)`. o: `s talk xray air airA bone boneW vib coch earGlow rings hair shirt`. Paths `P_AIR` (mouth → ear, outside) and `P_BONE` (throat → cochlea); `arrowHead(x,y,a,k,col)`, `cochlea(x,y,g,k)`, `boneZig(x1,y1,x2,y2,t,k,amp)` (vibrating cyan line)
- space: `starField(t,n=70,seed=0,a=1)` twinkling stars over the wide world area; `earthBall(x,y,r,lw=7)` cartoon Earth (lit, continents, polar cap) → its Path2D
- props: `palm(x,y,dir,rot,skin)`, `kettlebell(x,y,s,sq,label='BERAT')`, `note(x,y,s,rot,col)`, `padlock(x,y,s)`, `calendar(x,y,s,t,t0,flips=13,rate=0.11)` (days flipping), `speech(x,y,txt,s,tx,ty)` (bubble, tail to tx,ty)
- `locatorCard(t,a,label,mini,{x,y,ring:[x,y,r]})`: the "you are here" card every cutaway carries (white card bottom-left, x 50–340 · y 1040–1390): `mini(t)` draws the whole object centred on 0,0 within ±130×±120, the ring pulses yellow on the spot we are inside (#59, #61). Plan the cutaway so nothing important sits in that corner, or fade the card when a chip needs the corner.
- `seatedLegs(x,hipY,kneeY,floorY,r,{pants,shoe,spread})`: the lap + knees + shins + shoes that join a sitting `actor()` (head r) to the floor; call after the actor and after the seat cushion, `hipY` ≈ body bottom − 0.2r, `kneeY` at the seat's front edge (#61: sofa at r 100 → 1092 / 1172 / floor 1336).
- `kicker()`'s small line now sits `ss*0.45` higher (#61: the small line was hidden behind big words at sizeS ≈48).

## CORE-2 (v2) — light · palette · brand · timing · staging · grade · characters · entrances · camera · transitions · HUD · type · audio · morph
Added in v2, at the end of `kit.js`. Nothing here replaces a Style 1 helper, so a video that calls none of them renders exactly as it did before. `SS` (supersample factor, from `?ss=`) is a global from the template.

**P — palette.** `PAL` = day dusk night lab danger warm, each `{sky:[c1,c2], far, shadowHue, rim, accent}`; `PAL.cur` is the live one.
- `setPal(name, paint=true)` → paints that sky gradient and makes it the palette `shade()`/`rimLight()`/`haze()` read. `paint=false` switches it without drawing. Throws on an unknown name.
- A video uses at most 3 palettes, one per act. Choosing the palette is what removes raw hex from `scenes*.js`.

**S — semantic colours (v3).** `SEM` = heat (C.red) · safe (C.green) · magnet (C.blue) · focus (C.yellow) · hot (#FF8A1F) · cold (C.cyan). PAL is the mood; SEM is what a colour means (Detail Floor D).
- `semGlow(kind, x, y, r, a=0.45)` → a SEM-coloured pool of light on the part being named (`glowPool` underneath): the heating plate glowing `heat`, the magnet `magnet`.
- `semFocus(t, t0, path, {kind='focus', lw=10})` → a breathing outline around a `Path2D` you already drew, arriving with overshoot at t0 (key it to the word that names the part). The "bagian INI" marker. **It also fills the path**: an open path (a surface curve) gets closed and filled yellow (#68: the lifted skin dome turned into a yellow cap that read as fat). For an open curve stroke it yourself in `SEM.focus` instead.

**L — light and form.** `LIGHT = {x,y}`, one direction for the whole channel (upper-left).
- `shade(col, k=0.16, hueTo=null)` → the shadow colour: blends toward a deep muted ambient built from `PAL.cur.shadowHue`. Use it for every shadow; never type a darker hex.
- `tint(col, k=0.14, hueTo=46)` → the lit side, washed out toward the warm key.
- `haze(col, k=0.35)` → pushed into the far plane, toward the sky (atmospheric perspective).
- `formFill(path, col, {cx, cy, r, k, d, hi, hueTo})` — base fill + shade crescent away from `LIGHT` + soft highlight. `path` is a `Path2D` (so the same shape gets filled, shaded and stroked without rebuilding); `cx,cy` the shape's centre, `r` its rough radius. Stroke it yourself afterwards with a weight from the hero/prop/bg table.
- `rimLight(path, {col, w=9, a=.8, d})` — back light on the edge away from `LIGHT`; bigger `d` = shorter arc. Use it when the background is dark.
- `groundShadow(x, y, rx, lift=0, {a, blur, sq, col, s})` — contact shadow. `lift` 0 = on the surface (tight + dark) … 1 = max height (wide + faint), so one call also reads out how high a jump is. `s` = the camera scale it's drawn inside. **Mandatory for anything resting on anything.**
- `softForm(path, col, {cx, cy, r, k=.55, hi=.35})` — the same volume as `formFill` but with a radial falloff instead of a hard crescent. **Use it for faces, skin and cloth**: `formFill`'s crescent edge on a face reads as a crease along the jaw (it did on every `actor()` until this). `formFill` stays right for hard objects (metal, plastic, cards).
- `glowPool(x, y, r, col, a=.5)` — a pool of light added on top (lamp, phone screen, window at night).

**T — timing.** `TIME` = `{antic:[.07,.13], pop:[.18,.32], settle:[.25,.45], stagger:[.04,.08], hold:.4, blink:[2.5,4.5]}` — the Detail Floor's numbers, in code, so rules and helpers can't drift apart.
- `antic(x, amt=.17, part=.26)` — the whole move: pulls **back** below 0, crosses the target, settles with real decay. This is the one that reads as animated by a person rather than eased. Use it for anything that enters with intent.
- `spring(x, freq=2.35, damp=4.4)` — settle without the pull-back. Replaces `elastic()` where the wobble should look physical instead of canned.
- `stagger(i, t, t0, {step=.06, dur=.26, ease})` → item `i`'s own 0..1. **Any group of 3+ uses it** — 5 chips cost 0.24 s in total and stop reading as one object.
- `squash(v, k=.3)` → `[sx, sy]`, volume preserving. `v>0` stretches (falling), `v<0` squashes (the frame it lands). Drive `v` from velocity, not from time.
- `breathe(t, seed)` → a scale multiplier around 1. Every character gets one with a different seed; this is what satisfies "no frame is ever frozen".
- `blinkAt(t, seed)` → lid 0..1 for `drawEyes`' `lid`. Pseudo-random intervals inside `TIME.blink`, offset per seed, so two characters never blink on the same frame.

**S — staging.** `SHOTS` = `{XLS:.15, LS:.30, MS:.50, CU:.75, ECU:1.25}` (subject height / frame height).
- `shotScale(name, objH)` → the camera scale that makes a world object `objH` tall fill that shot size. Feed it into a `camAt` keyframe so the beat sheet's shot column and the camera agree.
- `plane('far'|'mid'|'near', draw, o)` — runs a draw callback with that plane's treatment. **far**: contrast pulled down, then an `atmo()` veil (draw it *without* outlines). **mid**: untouched. **near**: `ctx.filter` blur (take its colours through `nearCol()`).
- `atmo(a=.3)` — one flat veil of the sky colour over everything drawn so far: distance reads as lost contrast, not as smaller shapes.
- `nearCol(col, k=.62)` — the near plane's colour (dark, desaturated). `haze()` is its far-plane counterpart.
- `nearFrame('bl'|'br'|'tl'|'tr', col, o)` — a ready-made out-of-focus blob cropping one corner, for when the near plane has nothing of its own.
- `focus(draw, px, s=1)` — draw something out of focus; `rackFocus(t, a, b, from, to)` → the px to feed it, so focus can pull from one plane to another on a word.

**G — grade.** Split in two, by what it costs. The passes that apply to the **whole video** are done by ffmpeg in `mv.py`, because a full-frame effect on the canvas costs 4.6 M device pixels x every frame while ffmpeg does it on the downscaled output inside an encode it was running anyway. Measured on one 158-frame clip, encoded from identical frames:

| pass | on the canvas | in ffmpeg | verdict |
|---|---|---|---|
| vignette | +7.5 s render | +0.6 s | **ffmpeg** — ~12x cheaper, same look. On by default (`vig=0.62`). |
| grain | +39 s render (3.4x), +43% bytes | +0.6 s, but +97–244% bytes | **neither** — off by default. At `alls=1` it is +15% bytes for +3% high-frequency texture, i.e. invisible. |

- `grade(t, {wash, washA, bloom, bloomPx, vig, grain})` — the **per-scene** grade, at the end of `render(t)` and **before** `drawCaption(t)` (captions are UI; they stay crisp on top of it). With no options it only resets the drawing state; everything is opt-in.
- `wash(col, a=.12)` — one colour over a whole act, so a babak hangs together across its cuts. Cheap (+11% render).
- `bloom(a=.18, px=26)` — real bloom: the frame itself, blurred and added back, ~21 ms/frame. Only means anything where the scene **has** a light source, so keep it per scene.
- `grain(a=.035)` / `vignette(a)` — available for one scene that wants more than the global pass. Read the table before switching grain on for a whole video.

**C — appeal layer (characters).** `person()`'s construction *is* the appeal; these add acting on top and never touch the silhouette. Read **the five style bans** above before posing anything.
- `arm(sx, sy, hx, hy, {w, bow, skin, sleeve, sleeveTo, line, lw})` — ONE curve from shoulder to hand, no elbow, no visible joint. `bow`'s sign is which way it bends, and that curve *is* the pose. Draw it **before** the body so the root tucks behind; the mitten goes on after, in front. **Draw an arm only when the pose needs it** — an idle second arm is what makes a body read as a mannequin.
- `mitten(x, y, s, {rot, flip, thumb, point})` — the hand. A mitten, never fingers. `point` extends one finger for "look at this". `s ≈ headRadius / 44`.
- `eyeSet(cx, cy, r, t, {seed, lx, ly, happy, lid, big, pitch, y})` — the eye pair, blink wired to `blinkAt`, both eyes always identical. `big` multiplies **person()'s own** eye size and defaults to 1.3; the scale is derived (`sc = r/443` reproduces `person()` exactly), so don't guess a new one.
- `faceShift(dx, dy, draw)` — turn a head by sliding the whole face group. At r=44, 4–9 px reads as a clear turn; squashing the far eye instead reads as a defect.
- `lean(deg, px, py, draw)` — the line of action, pivoting at the hips. 3–6° is a pose, past ~10° it reads as falling. Wrap the **whole** character so head, body and arms lean as one piece.
- `smear(draw, dx, dy, {n, a, min})` — the 2–3 ghosts behind a fast entrance, drawn **before** the real thing. Below `min` px of travel it draws nothing, so it can live in a scene permanently and only appear on the frames that are genuinely fast. `vel(fn, t, dt)` → `[dx, dy]` gives it that travel from a position function, deterministically.

**C2 — `actor()`: the character, with every appeal rule built in.** The C layer only showed up when a scene remembered to stack it by hand, so in practice it almost never did. `actor()` is the one call for any person or creature:
- `actor(x, y, r, o)` — head centre + radius exactly like `person()` (body bottom at y + 2.05r). Out of the box: breathes and blinks (`seed`, different per character), 1.3× eyes with catchlight (1.55× on `shock`), lit head + lit shirt with a neckline, contact shadow, face slides and body leans toward `lx`, rim light when the palette is dark. o = everything `person()` takes (`mood eyes lx ly talk sweat steam blush red wild skin hair hs`) plus:
  - `t` (required) · `seed`
  - `cast` — `kid` `adult` `woman` `elder` `scientist` `worker` (`CAST`): skin, hair, shirt **and one secondary detail** (cap, collar, hair bow, glasses, lab coat, hard hat). Override any field (`cast:'adult', shirt:'#…'`). Vary the cast across a video — don't make everyone the blue-shirt adult.
  - `shirt` · `acc` (`cap` `helmet` `bow` `glasses` `collar` `tie` `labcoat`) · `accCol`
  - `pose` — `idle` `point` `wave` `hold` `think` `facepalm` `shrug` `cheer` (`POSE`): only the arms the pose needs, one curve each, mitten hands. `side` ±1 = which arm (default: the side it looks). `aim:[x,y]` points the `point` arm at a world spot. `hold:(hx,hy)=>…` draws the held prop at the hand, in actor-local space (head centre = 0,0), before the mitten goes over it. **Give every character a pose change on its key word** (idle → shrug on the bad news, point → facepalm) — that is the acting.
  - `lean` (deg, default `lx × 3`) · `ground` (world y of the floor, for the shadow) · `lift` · `s` (camera scale, for the shadow blur) · `shadow:false` (behind a counter, inside a crowd)
  - `rim` / `lit:false` to override the defaults.
- `crowd()` now draws its five people through `actor()` too (v3 look; in v4 place each person with its own `actor4()`, cast and seed, so the crowd acts one by one).

**A5 — entrance vocabulary.** *How* a thing arrives tells the viewer *what kind* of thing it is. When everything pops with `back()` that signal is wasted. `ENTER` holds the table; `ent(kind, t, t0)` gives the raw progress; `fadeOut(t, t1, dur)` is the matching exit — something that simply vanishes reads as a bug.

| kind | arrives | dur |
|---|---|---|
| `chip` | wipes in from its left edge, always as a staggered group | 0.22 |
| `label` | the dashed leader draws **first**, the pill lands on its end | 0.28 |
| `prop` | drops, squashes on the landing frame, settles | 0.32 |
| `draw` | strokes itself on (pair with `strokeSub`) | 0.90 |
| `num` | counts up and settles | 0.80 |
| `stamp` | slams with a shake, held to the cut (`drawStamp`) | 0.18 |
| `chara` | dips, rises, starts breathing | 0.30 |

- `enterChip(str, x, y, t, t0, i, o)` → 0..1 — the stagger is built in, so chips can never land together.
- `enterLabel(str, x, y, lx, ly, t, t0, o)` → 0..1 — sends the eye to the object before handing over the word. `tag()` pops both at once and wastes that.
- `enterProp(t, t0, draw, {from, base, sq, amt})` → 0..1 — `base` is the object's footprint in local coords, so the squash pivots on the ground instead of its middle.
- `enterNum(t, t0, to, {from, dur, int})` → the number to print; `numFmt(v)` → `1.300.000`. A big figure that just pops is a label; one that counts is a scale the viewer can feel.
- `enterChar(t, t0, draw, {from, amt})` → 0..1 — pair it with `breathe()` and `blinkAt()` so it is alive the moment it lands, not parked.

**A4 — a camera that breathes.** `camAt()` only moves where there is a keyframe; between them the camera is locked solid, and nothing in a film or an ad is locked solid.
- `cam(keys, t, {seed, drift, tense, ax, ay})` → a camera object. `drift` scales the idle movement (1 = about 1% of the frame over ~6 s, and never zero); `tense` is a handheld micro-tremor in px, re-rolled ~14x/s — that is a different thing from `shake()`, which is for impacts.
- `camApply(c, z, draw)` — runs `draw` under the camera for plane `z`. The far plane travels **45%** of the camera's pan and the near plane **160%** (`PARALLAX`), measured, not approximate. Once `plane()` is already splitting the scene into three, this is free, and it is the strongest depth cue a flat frame has.

**X1 — transitions 2.** The three originals (`swipe`, `xfade`, `iris`) all move the *frame*. These move the *eye*.
- `whip(t, a, b, A, B, {dir, n, span})` — a whip pan. Both scenes cross a full frame width and are smeared **along** the direction of travel by drawing `n` offset copies: canvas has no directional blur, and an isotropic one just looks out of focus. The smear peaks mid-move and is gone before B settles, which is what reads as a camera whipping round rather than a panel sliding. Costs `n` x two scene draws, but only on the ~15 frames of the move, and only while it is genuinely fast.
- `smearIn(t, t0, draw, {fx, fy, dur, n, a})` — an element flying in with its own smear. The path is known, so the travel per frame is known: no velocity bookkeeping in the scene file, and it goes quiet by itself as the easing slows down.
- `mblur(t, draw, {n, shutter})` — true motion blur for the handful of frames that need it: the same `draw(t')` at `n` sub-times across the shutter, composited at 1/n. An approximation (alpha accumulation, not a real average) that is invisible at these speeds. 60 fps already removes most judder, so keep it for the 0.2–0.3 s around a whip or a slam, never a whole scene.

**H — HUD chrome.** Lifted out of `tidak-tidur-seminggu`, where this was the strongest thing in the video and was stuck inside one scene file. It is a **readout language**: together these say *you are watching a measurement*, which is what makes a staged simulation feel rigorous instead of hand-wavy. Use the set, not one piece — a single chip on its own just looks like a chip. `HUD` holds the original's geometry (`top` 172 · `title` 272 · `counter` 382 · `bar` 440) and its threshold ramp (`ok`/`warn`/`bad`/`track`). **Keep HUD elements in the top band (y < 700)**: that is where the whole set was designed to sit, and anything below ~1400 collides with the caption lane.
- `eyebrow(str, {t, rec, x, y, size, fg, a})` — the small top-left label that frames everything under it as a readout. `rec` adds the dot blinking at 2 Hz; without the blink it reads as a sticker, not a live feed.
- `hudTitle(str, t, beats, {y, size, col, a})` — the big step heading ("HARI 5"). It **pulses on every beat** in `beats`, and that pulse is what sells each step as a new event instead of a label that changed.
- `counter(val, unit, {pad, x, y, size, bg, fg, border, a})` — the running number pill, "048 JAM MELEK". The zero padding is the whole point: a number that changes width makes the pill jump, and the moment it jumps it stops reading as an instrument.
- `progressDots(n, done, {y, w, h, gap, cols, track, a})` — the segmented bar. `done` is fractional so a segment fills smoothly, and `cols` is a threshold ramp read by index, so the bar turns orange then red **on its own** as the simulation gets worse: a whole beat of storytelling for no extra scene code.
- `statChip(str, {x, y, size, col, fg, s, a})` — the state readout that flips ("OTAK: OFF"). Pass `s` from a `back()` so the flip itself is the event.
- `meterBar(x, y, w, v, {label, col, h, track, size, a})` — one continuous meter, where `progressDots` would be too coarse.
- `labelCard(str, x, y, {sub, size, bg, fg, rot, s, lw, a})` — a bordered card naming a thing in the **world** (a street sign, a screen, a door). Rectangular on purpose: a pill is UI, a card is an object in the scene.

**A2 — kinetic type.** `headline()` makes exactly one shape: white/yellow Poppins, same y, same tilt, same pop. Across 25 videos that is one typography used 40 times on the biggest element in the frame. These five are picked by **what the line does**, not by taste. They each fade out over 0.3 s past their `t1`, so leave that much gap before the next one or they overlap.
- `kicker(small, big, t, t0, t1, {y, size, sizeS, col, colS})` — size contrast inside one title: a small letter-spaced line over a big word. The workhorse, because most hooks are "ternyata cuma X".
- `blockTitle(str, t, t0, t1, {y, size, bg, fg, bar, r})` — a colour block that **wipes in** carrying the word. For a term being defined: the block itself says "this is the name of the thing", which a floating word can't.
- `bigNum(to, unit, t, t0, {y, size, sizeU, col, colU, from, dur, suffix})` → the current value. A big figure that pops is a label; one that **counts** is a scale the viewer can feel.
- `slamWord(str, t, t0, {y, size, col, rot, from, amp})` → 0..1 — **the gong**, and the loudest thing in the kit: lands oversized, shakes, throws impact lines, holds. **Max one per video** — a second one spends the first one's impact and the video ends up with no peak at all.
- `revealWords(arr, t, t0, {y, size, step, col, colHi, hi})` — a sentence the narrator assembles piece by piece, each word wiping up from behind its own clip edge. Only where the line really is built in stages; on a plain statement it just delays the read.

**A1 — audio-reactive.** Audio and picture used to run in parallel and never touch: SFX were pinned to a word, visuals were animated on a word, but nothing ever reacted to how **loud** it was. `mv.py build` now computes a 60 Hz loudness envelope of the final mix and injects it as `ENV`; `punch(t)` reads it.
- `punch(t)` → 0..1 — fast attack, slow release (the shape a compressor's gain reduction has, and the one the eye reads as *that hit*). Normalised on the 99th percentile, so a stray click cannot flatten the video. Measured on a real take: the fastest rise is **+0.68/frame** against a fastest fall of **−0.06/frame**.
- `punchScale(t, amt=.03)` → a scale multiplier around 1. 0.03 on a headline is plenty; past ~0.08 it stops reading as energy and starts reading as a bug. Also good on: vignette strength, `rays` radius, a glow's alpha, a stamp's shake.
- The envelope comes from `audio-sfx.wav` when it exists, else `audio.wav`, else `ENV` is empty and `punch()` returns 0 — so a scene that uses it still renders during Step 3. **`finish.py` now mixes the SFX before it builds**, so a shipped render always has the full envelope; a hand build mid-work only has the voice. `build` prints `ENV <n> frames` so you can see which you got.

**A3 — shape morph and the match cut.** `swipe`/`xfade`/`iris`/`whip` move the frame; none of them move a **shape**. The viewer watches one object *change meaning* instead of two scenes being spliced, so attention carries across the cut with no gap — and the topics are full of round things that can become each other (sun, earth, ball, coin, clock, droplet, hole).
- `shapeCircle(cx,cy,r)` · `shapeRect(x,y,w,h)` · `shapePoly(cx,cy,r,n,rot)` · `shapeStar(cx,cy,R,r,n,rot)` → closed `buildPath` objects with matching winding.
- `morphPair(A, B, {n=96})` → a prepared pair. It does the two things a naive lerp gets wrong: matches the **windings** (opposite winding turns the morph inside out) and finds the rotational offset that costs the least travel (without it the shape twists on its way across). The search is O(n²) — **build the pair once outside `render()`** and reuse it every frame.
- `morph(pair, k, {ease})` → a `Path2D`. An ordinary path: fill it, run it through `formFill`, stroke it.
- `matchCut(t, a, b, A, B, pair, paint)` — the scenes crossfade underneath while the shape carries across. Best on an act boundary: *this is the thing* → *this is how it works*.
- `resample(P, n)` — n points spaced evenly along a path by **arc length**; even spacing is what stops a slow side of the shape dragging while a fast side races.

**PO — the poster** (format in `coretan/visual.md` → The cover). The `*keyword*` must be ONE word (`bukan *angin*`): `*bukan angin*` splits into two words and neither turns yellow (#59). `posterHeader(title, sticker, {eyebrow, y=300, size=96})` draws the cover's top on whatever scene is already on the canvas, **with no overlay** (the old white wash is removed: rejected on #50 as unnatural): navy eyebrow pill, Style 1 headline (UPPERCASE, `*keyword*` yellow and bigger, max 3 lines, fitted to 900 px), yellow sticker pill bottom-right. A scene file's `poster(t,title,sub)` (optional) draws the chosen frame and calls it; `mv.py` cover step uses it, else `render(T)` + `posterHeader`. `window.COVER` is true while the poster renders.

**TL — timelines** (from `sejarah-bumi-satu-tahun`). For any topic that walks through time.
- `keyAt(keys,t)` → value from `[[t,v,linear?],…]`, eased between keys (linear when the segment's first key has a 3rd entry). Key dates/clocks to the words that name them.
- `logKeyAt(keys,t)` → the same in log space, for a zoom or a scale (px per second 9 → 1300 reads as one steady push).
- `CAL_MON` `CAL_LEN` `CAL_CUM`; a calendar instant is `d` = day of the year as a float (0 = 1 Januari 00:00, 365 = new year). `calDate(d)` → `[month, date]`, `calClock(d)` → `"HH:MM:SS"`, `calSec(s)` → d for s seconds before midnight 31 Desember.
- `calHUD(t,d,a,{eyebrow,beats,clock})` — the full readout in the top band: eyebrow, the date as a `hudTitle` pulsing on `beats`, the clock pill, `calMonthStrip(d,a,{y})` (J F M A M J J A S O N D filling up, December red, marker on the current month). All centred on x = 540 within 140..940.
- `zoomRuler(x1,y,pps,lw,{col,minX})` — a time ruler ending at x1 ("0"), tick step chosen so ticks stay ≥ 70 px apart, labels `-1:20` `-36` `-0,5` (`rulerLabel(s)`). Feed `pps` from `logKeyAt` and place markers at `x1 - s*pps`: they slide off left as it zooms.

## scenes*.js skeleton
```js
/* ================= SCENES: <slug> ================= */
const T={hook:wt(0,0),boom:wt(3,2),/* … every word a visual hangs on */};
const END=WORDS[WORDS.length-1].t1;
function s1(t){ setPal('dusk');                       // v2: palette first, it paints the sky
  const [sx,sy]=shake(t,T.boom);ctx.save();ctx.translate(sx,sy); /* world */ ctx.restore();
  headline(t,0.05,T.boom-0.12,'JUDUL',300,{size:124}); }
function render(t){
  clearAll();
  if(t<3.55)s1(t); else if(t<3.85)swipe(t,3.55,3.85,()=>s1(t),()=>s2(t)); else s2(t);
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;flash(t,T.boom);
  grade(t);                      // v2: wash + vignette + static grain, ALWAYS before the caption
  drawCaption(t);
}
```
Split long videos over `scenes-a.js`, `scenes-b.js`, `scenes-c.js` (~3–4 scenes each) so each Write stays small; `render` goes in the last file.
