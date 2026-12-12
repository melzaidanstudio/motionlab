# Gaya Coretan Tangan — the JadiTulis look (read at the script's beat sheet and at every build)

Chosen by the customer on 2026-11-16 for their second Instagram channel, in three rounds:
- **Style:** Gaya F "Coretan Tangan", picked out of ten looks.
- **Characters:** the chibi version, picked over slim, realistic and fable versions.
- **Colours:** "Merah-Kuning Cabai", picked out of six colour sets. The customer said twice: "background tetap buku tulis, warna karakternya aja".

The point of the look: followers of the first channel must not recognise it. Never mix in the old cartoon look: no `actor4()` people, no yellow-dress kamu, no `ENV4` street or room sets, no outlined Poppins titles.

Everything below lives in `scripts/Jatul-coretan.js`. `mv.py build` loads that file after `kit.js` and before your `scenes*.js`; `prep.py` copies it into every video folder. The engine, timing helpers, camera, transitions, `talkAt`, `blinkAt`, `wt`/`Wd` and the safe zone still come from `template.html` and `kit.js` (`shared/kit-api.md`).

## The approved example (look at it before any outdoor scene)
- The customer approved the storyboard "Suasana Komplek Perumahan" on 2026-11-16, after two revisions. Their words: "nah ini okeeee, update di style kamu".
- The sheet: `reference/coretan/Jatul-contoh-komplek.jpg`. Its code: `demo/contoh-komplek/scenes-a.js`, 8 panels with 6 people.
- It sets the standard for every outdoor scene:
  - whole bodies with shoes;
  - the drawing placed low (feet at y ~1400–1430);
  - sky drawn above, road or lawn drawn down to the page bottom;
  - faces and text inside y 250–1250.
- Copy its pattern, and its helpers from the OUTDOOR KIT in `Jatul-coretan.js`.
- Build a storyboard-only request ("gambar storyboard saja", no script or voice) the same way:
  - A dummy `words.json` with one word per panel, 3 s each.
  - `mv.py check` at the middle of each panel.
  - One sheet of panels, each with its number, its shot size in Indonesian (Sangat jauh / Jauh / Sedang / Dekat / Sangat dekat) and a one-line description.

## The page (hard rules)
- **The background is always the notebook page.**
  - Cream paper `JT.paper`, with blue rules every 56 px from y 230 and a red margin at x 110.
  - Three binder holes on the left, a faint coffee ring, two pen stars.
  - Call `notebook(t)` first in every scene. It draws in screen space, so the paper never zooms or pans: only what is drawn on it moves.
  - Never paint a coloured sky, a gradient or a photo behind the page. A "place" (warung, kamar, laut, sekolah) is drawn on the paper in pen: a few lines, a sign, a window, a wave.
- **Ink:**
  - Every outline is ballpoint blue `JT.pen`.
  - Red `JT.red` is for the key word, the circle around it and warnings.
  - Highlighter yellow `JT.hl` sits behind titles and tags. Green `JT.green` means "safe/ok".
  - A shape is filled pale (its colour mixed 30 % toward white) with diagonal pen hatching on it: `jtFill(path, col, {cx, cy, r})`.
- **Type:** handwriting only, in the font `Kalam` (Google Fonts, loaded by the template; `JT_HAND` has fallbacks).
  - Titles: `jtTitle(small, big, t, t0, t1)`. A small pen line sits above a big red word on a yellow highlighter swipe, with a red underline drawn on.
  - Labels: `jtTag(str, x, y, t, t0, {alt, lx, ly, t1})`, a handwritten word on a highlighter dash, optionally with a pen arrow to `(lx, ly)`.
  - **Few labels (customer, 2026-11-16: "dikurangi"):**
    - At most **one** `jtTag` per scene, and none in most scenes.
    - A label only adds what the picture and the caption don't already say: a name, a number, a term.
    - Never a label that repeats the spoken word or describes what the drawing plainly shows ("nyiram bunga" under someone watering flowers).
    - A title (`jtTitle`) counts as that scene's label.
  - Captions are automatic: `drawCaption(t)` writes the spoken chunk by hand on a yellow sticky note at `CAP_Y` 1360 (safe zone) and circles the word being spoken in red.
- **Safe zone Instagram** still applies: text, faces and tags between y 250 and 1250 and between x 60 and 960. Captions own 1250–1500.

## The characters: the chibi pair
`chibi(x, groundY, H, o)` draws one character in pen and returns `{hx, hy, r, hands}`. Every field is a number, so everything blends smoothly.
- **The two regulars:**
  - `JT_CEWEK` = **kamu**, the main character: bob in auburn `#8A2A1A`, red top `#FF2D2D`, yellow bottoms `#FFC400`, a pink bow.
  - `JT_COWOK` = her friend: black spiky hair, round glasses, yellow top `#FFC400`, red bottoms `#E01E1E`.
  - **Ready-made neighbours** (OUTDOOR KIT): each takes the same `(x, groundY, H, o)` as `chibi()`.
    - `jtIbu`: Bu Rini, hair in a bun, teal top, purple bottoms.
    - `jtBapak`: Pak Darto, grey hair, moustache, blue shirt.
    - `jtTukang`: Mang Ujang, a bamboo caping and a towel on the neck, green shirt.
    - `jtAnak`: Dimas, a kid, orange shirt. Draw him with a smaller `H`.
  - Extra people use the same `chibi()` with their own `ch:{fem, skin, hair, shirt, pants, bow, glasses, shoes}`. Keep them in the same family: bright, flat, one accent each, never a copy of the pair's colours.
  - Every chibi has shoes, so a whole body always ends cleanly on the ground line.
- **Proportions:**
  - The head is ~47 % of the height (`r = H*.235`); body short.
  - Big glossy eyes with a blue iris and a white catchlight, rosy cheeks, no nose.
  - `H` 520–600 for a two-shot behind a table; `H` 800–1000 for a close-up (the face then sits around y 700–900).
- **Acting** (all 0..1 numbers, blend them with `ramp()`/`bell()` on word times):
  - Expressions:
    - `happy`: ^ ^ eyes and a bigger smile.
    - `shock`: round eyes, small pupils, an O mouth.
    - `sad`: worried brows and a frown.
    - `blink` comes from `jtIdle`.
    - `mouth`: talking, from `talkAt(t, lines)`.
  - `look:[lx, ly]` moves the eyes.
  - Head and body: `tilt`, `bob`, `lean`.
  - Body marks: `sweat`, `steam` (pass `t`).
  - Every character gets `jtIdle(t, seed)` (bob, blink, tilt), each with its own seed.
- **Arms:**
  - `arms:[{a, b}, {a, b}]`: arm 0 is screen-left, arm 1 is screen-right.
  - `a` = how far the upper arm swings out from hanging down (0 rest … 2.8 straight up).
  - `b` = elbow bend; the forearm folds upward.
  - Presets in `JT_ARM`: `rest hip chest chin wave cheer point present up fan shrug`.
  - Blend with `jtArmMix(A, B, k)`, never switch a pose in one frame.
- **Holding something:**
  - Hold a prop with `hold:(i, x, y) => jtChili(x, y - 40, .8, -.4)`. It is drawn before the hand ball, so the hand covers the handle.
  - Hold with the arm on the side the prop is on, and keep the hand beside the head or below the chin, never over the face.
- **Whole body unless something real hides it (customer, suasana-komplek-perumahan, 2026-11-16):**
  - Their words: "ini berada di komplek, outdoor. ga ada meja makan. harusnya gambar bisa lebih full, tapi masih dalam safe zone instagram".
  - Outdoors (a yard, the street, a garage, a market), draw every character whole: legs and shoes standing on a pen ground line (`grass`, a street line or a kerb) drawn before them. Never use `jtTable` there.
  - Cut a body only when the place gives a reason:
    - a table (eating, working);
    - a fence, a cart or a counter drawn solid in front of them;
    - a CU or ECU framing.
  - **Fill the safe zone, and place the drawing low:**
    - Customer, same day, revision 2: "masih terlalu atas, turunkan ke bawah, dan penuhi".
    - Faces and text stay inside y 250–1250.
    - The ground and the feet sit low, at y ~1400–1430: shift the whole drawing down with `ctx.translate(0, 150–200)`. The title stays where it is.
    - Fill the gap under the title with sky drawn in pen: clouds, birds, a power line with birds on it, a kite.
    - Fill everything below the feet down to the page bottom with ground in pen:
      - a road with centre dashes, a manhole, a kerb and paving bricks;
      - or a lawn with tufts, stepping stones and small flowers.
    - The paper stays visible through all of it. No empty half page.
  - A full-body two-shot uses `H` 600–650 with the feet at y ~1225; a single big figure uses `H` ~860; a group of six uses two rows (back row `H` ~440 with its feet at ~960, front row `H` ~500 at ~1230).
- **Behind a table:**
  - Draw the characters first, then `jtTable(y)`. Its paper hides the legs.
  - Then draw the props on the table: `jtPlate`, your own pen drawings.
- **A thought or speech bubble:** `jtCloud(x, y, r, k)`.
- **Never** put a tag, a title or a bubble over a face. Crop every face at ss=1.5 before the render.

## Objects (never a placeholder)
Every main object is drawn in pen and must have:
- at least three named parts;
- a `jtFill` pale fill with hatching;
- if it is alive, a face (two dot eyes + a smile in `JT.pen`) and a small motion.
- **Where to start:** ready-made in the kit are `jtChili`, `jtPlate`, `jtSweat`, `jtSteam`, `jtStar`, `jtArrow` (draw-on), `jtCircle` (draw-on), `jtHighlight`.
- **OUTDOOR KIT** (approved 2026-11-16, in `Jatul-coretan.js`):
  - Places and props: `jtHouse(x, gy, w, h, wall, roof, {no, lamp})`, `jtFence`, `jtTree`, `jtSun`, `jtLampPost`, `jtGate(x, gy, w, h, label)`, `jtMotor`, `jtBike`, `jtCart(x, gy, w, {handle})`, `jtWateringCan`, `jtDrops`, `jtFlowerPot`, `jtBroom(x, y, rot, scale)`, `jtSponge`, `jtBubbles`, `jtBall`, `jtSpeed`, `jtDust`.
  - Ground, drawn before the people: `jtStreet(y)`, `jtGrass(y)`, `jtKerb(y)`. Fill down to the page bottom with `jtRoadFill(y)` or `jtLawnFill(y)`.
  - Sky: `jtSkyCloud`, `jtBirds`, `jtPowerLine(y, poleBottom, t)`, `jtKite`. `jtCloud` stays the speech/thought bubble.
  - Placement: `jtShift(dy, () => { … })` lowers the whole drawing. Draw the title and the sky outside it.
- **New objects:** build them with `Path2D` + `jtFill`. (The old Harinesia drawing library and the actor4 rig were removed from the skill on 2026-11-16.)
- **Diagrams and mechanisms** are drawn like notes in a school book:
  - a cut-away sketched in pen;
  - arrows drawn on with `jtArrow(.., k)` on the word;
  - numbers written by hand;
  - circles around the key part with `jtCircle`;
  - a margin note (`jtText` small, rotated) for the detail.
- **Information sits on the page, not on cards.** No white card over the page, no HUD pills: a tag, a circled word or a hand-drawn chart.

## Motion and editing
- **The camera:**
  - The page stays still. Zoom and pan only the drawing, with `ctx.translate/scale` around the content or with `cam()`/`camApply()`.
  - Push in on the key word; pull back for the gong.
- **Entrances:**
  - Things are drawn on (`jtPen(.., k)`, `jtArrow(.., k)`, `jtCircle(.., k)`, `jtHighlight(.., k)`) or pop in with `back()`.
  - Things leave by being scribbled out (a few fast pen strokes over them, then a fade) or by fading.
  - Nothing appears in one frame.
- **Transitions between acts:**
  - A page flip: the old page slides up with a curl shadow and the new one is under it.
  - A pen scribble wipe.
  - A zoom into a drawn hole or circle.
  - `xfade` ≥ 0.3 s.
  - Avoid `whip` (it reads as the old look).
- **Every video loops:** the last frame equals frame 0, so the end scene runs the hook scene with `t - DUR` (`workflow/build.md` → Loop frame). The render's tail is 0.8 s, so key the return to `DUR`.
- **Dead seconds:** `mv.py dead` must end `dead: none`.
- **Smoothness:** `mv.py smooth` only traces `actor4`, so it reports nobody here. Check the chibi poses by eye in check frames around every gesture instead (`mv.py check … ss=1.5`).

## Beat sheet rules (unchanged from the old skill)
- Every row names a **shot size** (XLS ≤ .15H · LS .30H · MS .50H · CU .75H · ECU > 1H). Two neighbouring scenes never share one, and every video has one ECU and one XLS.
- **One idea per beat**; the picture shows what the voice says now.
- **The gong:** the biggest drawing, a red circle and the impact SFX with a `drop`.
- **SFX: few (customer, 2026-11-16: "dikurangi").** Sound only on the moments that matter:
  - the hook's first beat;
  - each act change (page flip = low `whoosh`);
  - the gong (impact + `drop`);
  - at most one comic beat that really needs it.
  - No pop on labels, titles or captions, no sound under every movement, no beds running the whole video.
  - Rough ceiling: one cue per ~5 s of video (a 60 s video ≈ 8–12 cues). Silence under the voice is fine: there is no backsound, so keep the cues soft (gain −14 to −20 dB) except the gong.
  - Pen-like where possible: pen scratch = `crinkle`.

## The cover (poster)
- **The frame:**
  - A real frame of the video on the notebook page, with no overlay.
  - The chibi pair (or kamu alone) big and acting the title's feeling, with the subject drawn beside them.
  - Calm ruled paper behind the title area (y 240–700).
- **The header:** `posterHeader(title, sticker, {eyebrow})` (Jatul-coretan.js) draws the cover's top in the JadiTulis look.
  - The title is handwritten on highlighter swipes.
  - The one `*keyword*` is red and circled.
  - An optional navy eyebrow pill.
  - A yellow sticky-note sticker bottom-right.
- **In the scene file:** add `poster(t, title, sub)` to the last scene file. It draws the scene with `{poster:true}`, which skips tags and pop words, then calls `posterHeader`.
- **The search grid:** the cream page reads calmer than full-colour feeds. Make the chibi characters **big** on frame 0 and on the cover; small figures disappear in the grid.

## Captions, script and voice
These are unchanged from the copied skill: `script/common.md` (facts, never flat, loop line), `workflow/audio.md` (Speko voice with the customer's instructions), `workflow/deliver.md`, the 1.15x final version (`workflow/build.md` §5).
