# Lessons: how the skill learns from each video

The customer should never have to give the same feedback twice. So after every approved video, what they said about *this* video becomes a rule for *every* similar video, written where the next session will read it. This is the same logic JadiTulis uses for its own videos.

## When
- After the customer approves the video (`workflow/deliver.md` §4, after cover and captions), every video. Also whenever they say something like "simpan feedback-nya", "biar skill-nya makin pintar".
- Quick, no questions unless a lesson's scope is truly unclear. Never narrate the reading of files.

## How
1. **Collect** from this chat: every correction ("terlalu cepat", "kurang detail", "nggak cocok"), every praise ("aku suka bagian ini"), every choice the customer made, and every bug that cost a re-render.
2. **Decide the scope** of each one, honestly:
   - **All videos** → the step file it belongs to (`workflow/build.md`, `script/common.md`, `shared/sfx-kit.md`, `style1/visual.md`, `reference/library.md`…), worded as a rule with the reason.
   - **Videos of one kind** (a mood, a kind of topic) → that section only (`shared/mood-profiles.md`, the topic line in `script/style1-flat-cartoon.md`). Never spread a horror rule to light topics.
   - **This video only** → the package's §7 (`script-detail.md` of that video), nowhere else.
   - **A code bug or a missing drawing** → fix the scene/helper; a drawing worth reusing goes into the scene file and a line in `reference/library.md` ("buatan pelanggan").
3. **Write it** into that file: short, the rule first, then the evidence ("pelanggan, <video>: …"). Update an existing rule rather than adding a near-duplicate; delete a rule the customer has now overturned.
4. **Log it** with one line in the table below, last column `pelanggan`.
5. **Back it up** (a new skill version replaces these files): append the same lesson to `%USERPROFILE%\.jaditulis\lessons-pelanggan.md` (macOS: `~/.jaditulis/lessons-pelanggan.md`) as a block: `## <date> · <video>` · `file: <reference path>` · `rule:` the exact text you wrote. Create the file if missing. `PASANG.md` re-applies these blocks after an update.
6. **Tell the customer** in two or three plain lines what was learned and where it went ("Oke, aku catat: …, jadi video berikutnya otomatis begitu.").

A praise is a lesson too: write down *what* worked (the moves, the sounds, the timing), so it can be reused on purpose, never copied word for word.
- "lihat pelajaran" → show the rows marked `pelanggan` in plain words. "lupakan pelajaran X" → remove that rule from its file, its log row and its block in the backup file.

## Log
Rows marked `JadiTulis` came with the skill (lessons from JadiTulis's own videos); rows marked `pelanggan` were learned on this PC.

> Rows before 2026-11-16 that point at `style1/visual.md`, `library.md`, `actor4`, the V4 world or the cat are history from the Harinesia skill: those files and the rig were removed from JadiTulis on 2026-11-16. Their lesson still holds only where it is about scripts, voice, timing or checking.

| Date | Video | Lesson | Written to | Source |
|---|---|---|---|---|
| 2026-11-15 | kopi-segar-langsing | storyboard (15–20 bingkai berlabel) dikirim dan disetujui sebelum render penuh | `workflow/build.md` §5 | pelanggan |
| 2026-11-14 | smartwatch-jantung-dan-tidur | suara Autonoe + arahan Speko "Jakarta netral, tanpa logat Jawa, sangat ceria" di setiap generate | `workflow/audio.md` (Speko route) | pelanggan |
| 2026-11-14 | smartwatch-jantung-dan-tidur | naskah tidak diakhiri kata sambung menggantung; loop lewat gambar saja | `script/common.md` §3 Loop ending | pelanggan |
| 2026-11-14 | smartwatch-jantung-dan-tidur | tokoh utama "kamu" = perempuan imut kulit putih (bob, pita pink) | `style1/visual.md` (v4 characters) | pelanggan |
| 2026-11-14 | smartwatch-jantung-dan-tidur | versi akhir dipercepat 1,15x (resep ffmpeg + bgm ulang); macOS render 1,5x pakai `--disable-gpu` (frame hitam) | `workflow/build.md` §5, `scripts/mv.py` | pelanggan |
| 2026-11-15 | lapar-dan-prasmanan | "prasmanan" = warung ambil lauk sendiri + bayar di kasir (nasi ampera/warteg), bukan meja kondangan; sudutnya impulse buying (uang) | `script/common.md` §3 | pelanggan |
| 2026-11-15 | trik-psikologi-yang-terbukti | tokoh pria = `cast:'cowok'` dari SVG pelanggan (rambut diganti ke belah samping `sidepart` atas pilihan kita; asalnya pompadour, kacamata tebal, flanel merah lengan panjang, jeans) | `style1/visual.md` (v4 characters), `scripts/rig4/rig4-source.js` → `gen_kit.py` (CAST4.cowok, HAIR.pompadour, glassesThick, plaidFill, longSleeve, buttons) | pelanggan |
| 2026-11-15 | trik-psikologi-yang-terbukti | pilihan setelah suara = `Lanjut ke Story Board` / `Bikin ulang suara`; storyboard (gambar diam per adegan) disetujui dulu sebelum video penuh | `workflow/audio.md` §3, `SKILL.md` flow 3–3b | pelanggan |
| 2026-11-15 | — | main character "kamu" = cute young woman after the customer's SVG: bun + flower clip, side-swept fringe, yellow belle dress (lace yoke, buttons, waistband + big bow, pleats, flower prints, lace underskirt, lace cuffs), ruffled socks, brown Mary Janes; friend defaults to `adult` | `style1/visual.md` (v4 characters), `scripts/rig4/rig4-source.js` → `gen_kit.py` (CAST4.kamu, HAIR.bun/shaggy, skirtGeom/laceParts/belle, socks, strap, flower), `demo/scenes-a.js` | pelanggan |
| 2026-11-11 | ayam-kaya-miskin-makin-jauh | v1 review (7 fixes): label over a face, board label crossed by a line, zap-vanish → fly-up bits, fingered giant hand → round ball hand, container back rim over torsos, hand-to-mouth hidden by the head → hand below chin + bitten food, one person two chickens → one-to-one ownership, uneven column spacing | `style1/visual.md` (Lessons from ayam-kaya), `workflow/build.md` §3 | JadiTulis |
| 2026-11-11 | sisa-pertemuan-angka-di-atas-kepala | v1 review: chair pieces drawn over the sitter (legs behind chair), hug with stretched arms + floating hand, bare hand stirring a head-high pot, broken album, board title past the board → whole chair first, side-hug recipe, tool held at chest height, recognisable props, `fitTitle`; plus a 4-point crop check before every render | `style1/visual.md` (v4 characters, board text), `workflow/build.md` §3 | JadiTulis |
| 2026-11-09 | selalu-beruntung | never rotate actor4 to lie down (hammock 1:24 "ga make sense") → seated lounging pose | `style1/visual.md` (v4 characters) | JadiTulis |
| 2026-11-09 | selalu-beruntung | whole-scene `ctx.filter` blur = 49 s/frame; profile with a raster flush | `shared/kit-api.md` (Drawing lessons) | JadiTulis |
| 2026-11-09 | kenapa-kita-punya-pusar | approved first render: one house across the years, porthole in the bump as the zoom into the womb, the cord as an ageing character; held baby needs `handBall` not `armOver4`; `trans4` overshoot pops a held gesture weight | `style1/visual.md` (Lessons from pusar), `shared/kit-api.md` (V4) | JadiTulis |
| 2026-11-09 | kehujanan-lari-atau-jalan | lane-panel simulation world, rain look, fixed colour per compared thing; kicker with empty big word is unreadable | `style1/visual.md` | JadiTulis |
| 2026-11-09 | kehujanan-lari-atau-jalan | read a study's % in its own direction (40 % more ≠ 40 % less) | `script/common.md` §1 | JadiTulis |
| 2026-10-27 | — | no `<whispers>`, no end card, every video loops to frame 0 | `script/common.md` §4.2, `workflow/build.md` | JadiTulis |
| 2026-10-29 | ketindihan | horror mood: two acts, horror SFX kit only in the scary act, music only after it, faceless shadow figure, loop back to the dark | `shared/mood-profiles.md`, `shared/sfx-kit.md` | JadiTulis |
| 2026-10-29 | ketindihan | the picture shows what the voice says now; no flash scenes; a rewind < 0.6 s reads as a glitch | `workflow/build.md` §1 | JadiTulis |
| 2026-10-29 | ketindihan | a quiet music file needs a gain check; `--bgm-start/--bgm-end/--bgm-gain` | `workflow/build.md` §5 | JadiTulis |
| 2026-10-31 | kerokan | body/object drawings never too basic: real pose + anatomy + labels, "you are here" card on every cutaway, ECU pulls back to the body | `style1/visual.md` | JadiTulis |
| 2026-10-31 | kerokan | answer how it *feels* with concrete mechanisms; quiz options literally true ("terlalu keras") | `script/common.md` §3 | JadiTulis |
| 2026-10-31 | kerokan | a take that speaks a tag is rejected; alignment-fail recovery; 429 spend cap | `workflow/audio.md` Lessons | JadiTulis |
| 2026-10-31 | kerokan | poster `*keyword*` is one word only | `shared/kit-api.md` PO | JadiTulis |
| 2026-10-30 | asam-urat | the subject being explained looks real (vessel, joint, crystals, front-view foot, thermal body), not plain flat 2D | `style1/visual.md` (Look) | JadiTulis |
| 2026-10-30 | asam-urat | a run of identical word times = aligner lost it; fix from the loudness envelope | `workflow/build.md` §1 | JadiTulis |
| 2026-10-30 | bagi-rata | collapsed word times: whisper word-timestamps on the cut clip (how to run it) | `workflow/build.md` §1 | JadiTulis |
| 2026-10-30 | minyak-air | compared things keep one identity (colour + place + shape) across real shot and zoom world; textured world backdrops; numbers as meters | `style1/visual.md` (Look) | JadiTulis |
| 2026-10-30 | minyak-air | `--cover` uses the built anim.html: rebuild after editing poster() | `style1/visual.md` (Poster) | JadiTulis |
| 2026-11-01 | DOMS | answer told clearly (not a strict beat); lines connect; no jargon myths (asam laktat); analogies that match (memar, not obat nyamuk) | `script/common.md` §3 | JadiTulis |
| 2026-11-01 | DOMS | count the hands: own-drawn arms + an actor pose = a 3rd arm; move one of your arms into the gesture | `style1/visual.md` (Characters) | JadiTulis |
| 2026-11-01 | DOMS | pills keep ≥ 40 px from a card's edges; poster gestures land on the labelled part | `style1/visual.md` | JadiTulis |
| 2026-11-02 | hp-di-spbu | approved on first render: one world helper with state options reused across scenes + myth-topic pattern; a blast/burst frame is not a poster | `style1/visual.md` | JadiTulis |
| 2026-11-02 | permen karet | icon + text = separate badge + pill, never spaces in a pill with an icon drawn over it | `style1/visual.md` (Look) | JadiTulis |
| 2026-11-02 | sampah-slamet | road/ground never scrolls with t; only the truck moves (wheels, bob, smear) | `style1/visual.md` (Look) | JadiTulis |
| 2026-11-03 | stevia | approved first render: analogy drawn as one recurring character through every act; caveat + advice as pictures/cards; hats never cover eyes | `style1/visual.md` | JadiTulis |
| 2026-11-03 | stevia | aligner can put a single word late (not collapsed): check stressed words vs the envelope | `workflow/build.md` §1 | JadiTulis |
| 2026-11-03 | wc-jongkok-leher-angsa | approved first render: one cut-away world with options + camera keys; problem→fix chain on screen; meter/padlock/inset/swan/finger-ruler as interactive states; recap = camera pushes | `style1/visual.md` (Lessons from #67) | JadiTulis |
| 2026-11-03 | bekam | approved first render: sequel reuses the earlier video's world; one object keeps one identity across views; poster fixed by moving the camera | `style1/visual.md` | JadiTulis |
| 2026-11-03 | bekam | `semFocus` fills open paths; stroke an open curve yourself | `shared/kit-api.md` (S) | JadiTulis |
| 2026-11-04 | bekam v2 | a number's unit (per sesi / total) must be visible in the picture, or viewers multiply it into a counter-argument | `workflow/build.md` §1 | JadiTulis |
| 2026-11-04 | backsound (no video) | Sound 2 at 112 BPM "bikin ngantuk"; replaced by the same bed at 124 BPM; tempo, not layers, makes a bed lively | `workflow/audio.md` (Backsound question) | JadiTulis |
| 2026-11-04 | v4 | board text: set the text state in every draw, big type, the camera holds the board; legs: bent knees only in 3/4, close feet, toe-on front shoes | `style1/visual.md`, `shared/kit-api.md`, `workflow/build.md` §3 | JadiTulis |
| 2026-11-05 | v4 | "kaki di depan sepatu": each shoe drawn over its own shin (rig draw order); crop both feet incl. frame 0 | rig (`rig4-source.js`), `style1/visual.md`, `shared/kit-api.md`, `workflow/build.md` §3 | JadiTulis |
| 2026-11-05 | v4 poster | pain face = `painK` (new in the rig), not shock + open mouth (reads as a grin); v4 poster recipe: scene fn with `{cam,poster,ar,ad}`, finger must touch, leader from the camera maths, side file `anim-poster.html` | rig, `shared/kit-api.md`, `style1/visual.md` (Poster) | JadiTulis |
| 2026-11-05 | v4 poster | "bentuk tangan aneh": palm forced upright on a level forearm; rig wrist limit by hand shape (flat ±26°, curled ±63°); startle = elbows down (`bend = s`), forearms up; crop hands in the check | rig (`rig4-source.js`), `style1/visual.md`, `shared/kit-api.md`, `workflow/build.md` §3 | JadiTulis |
| 2026-11-05 | macet hantu | screen-space HUD uses `setTransform(1,0,0,1,0,0)` | `shared/kit-api.md` | JadiTulis |
| 2026-11-05 | tidur-10-jam | an abstract cycle/graph = a world with depth and a traveller whose trail draws the graph; wheel from a room object; numbered steps; same world returns for the problem | `style1/visual.md` (Lessons from #71) | JadiTulis |
| 2026-11-05 | tidur-10-jam | "baru tidur 10 menit tapi terlihat fine": face check against the words at CU; wrecked/annoyed recipe; `tiredMarks4`, `lowBatt4` in the kit | `workflow/build.md` §3, `shared/kit-api.md`, `scripts/kit.js` | JadiTulis |
| 2026-11-05 | tidur-10-jam | poster face must match the title (same acting values, big face) | `style1/visual.md` (Poster) | JadiTulis |
| 2026-11-05 | tidur-10-jam | check sources marked unverified before the caption; word claims as the source does, analogies are not sourced facts | `workflow/deliver.md` §2 | JadiTulis |
| 2026-11-05 | induced demand | rupiah only on screen (script/common.md §1 + mv.py WARN); marks follow a turned face, arm never through a prop (workflow/build.md §3, kit-api, `faceOff4` `kumis4` `armOver4`, `tiredMarks4` fixed) | JadiTulis |
| 2026-11-05 | kucing natap | approved first render: costume joke on the subject, look through the eye, empty BUKTI folder, written notebook, table cloth over seated legs | `style1/visual.md` (Lessons from #73) | JadiTulis |
| 2026-11-05 | kucing natap | `aim4` points, it does not place a hand; far-arm props go over the face after `actor4`; clear the seated wrist angle before gestures | `shared/kit-api.md` (V4) | JadiTulis |
| 2026-11-06 | kucing nangis | approved first render: cut-open house world, water-drop villain through every act, evidence board, pot helmet; loop-safe sky, tail and last pose | `style1/visual.md` (Lessons from #74) | JadiTulis |
| 2026-11-06 | kucing nangis | hand from hip to head spins the elbow through the shoulder: stop out to the side first | `shared/kit-api.md` (V4) | JadiTulis |
| 2026-11-05 | dapur-mcdonalds | top-down people route around stations with real turns, several move at once; icons get their own column, lines stop before pills; no raised single digit on ball hands; approved moves: a gag per beat, bulb → ball match cut, true route meter, `s1(t-DUR)` loop | `style1/visual.md` (Lessons from #72) | JadiTulis |
| 2026-11-07 | crane | approved first render: rewind through the world's own state, machine with a face, size chain by camera zoom, gong with the door still open; low far plane behind a mechanism | `style1/visual.md` (Lessons from #79) | JadiTulis |
| 2026-11-07 | crane | wrong or empty caption tokens: merge in `words.json`, keep stored numbers | `workflow/build.md` §1 | JadiTulis |
| 2026-11-07 | tirai-udara | front-view walk-in: walk4 crossed the hands in front of the body; use walkFront4 (arms by the hips, feet in their own lane); also: a TTS tag sound (<phew>/<sigh>) can steal the next word's timing, check words after tags against the envelope | `style1/visual.md` (v4 characters) | JadiTulis |
| 2026-11-15 | asal-mula-dracula | julukan tokoh: kata sehari-hari ("si Penombak", bukan "si Penyula") | `script/common.md` §3 | pelanggan |
| 2026-11-15 | nikah-sebulan-hamil-6-minggu | safe zone Instagram: captions at y 1360, all text, pills and faces between y 250–1250 and x 60–960 | `style1/visual.md` (Safe zone Instagram), `scripts/template.html` CAP_Y | pelanggan |
| 2026-11-15 | cicak-nempel-di-plafon | render tail is 0.8 s (finish.py): loop-back ramps keyed to DUR, check with hold 0.8 | `workflow/build.md` §1 Loop frame | pelanggan |
| 2026-11-15 | cicak / telur asin / semut | topic ideas framed as the series "Gimana sih caranya …?"; several picked = made one after another | `script/common.md` §0 | pelanggan |
| 2026-11-16 | — (skill JadiTulis dibuat) | tampilan channel kedua: Coretan Tangan, chibi, warna Merah-Kuning Cabai, latar selalu buku tulis | `reference/coretan/visual.md`, `scripts/Jatul-coretan.js`, `SKILL.md` | pelanggan |
| 2026-11-16 | suasana-komplek-perumahan | outdoors = whole bodies with shoes on a pen ground line, filling the safe zone (title ~250 to feet ~1220); a body is cut only by a table, a fence or cart in front, or a CU/ECU | `coretan/visual.md` (Whole body unless…), `scripts/Jatul-coretan.js` (shoes) | pelanggan |
| 2026-11-16 | suasana-komplek-perumahan (rev 2) | drawing placed low: feet/ground at y ~1400–1430, sky drawn above, road or lawn drawn down to the page bottom; faces and text still inside 250–1250 | `coretan/visual.md` (Fill the safe zone, and place the drawing low) | pelanggan |
| 2026-11-16 | suasana-komplek-perumahan (disetujui) | storyboard approved ("nah ini okeeee, update di style kamu"): saved as the reference example (`coretan/Jatul-contoh-komplek.jpg`, `demo/contoh-komplek/`); its places, props, ground, sky and 4 neighbours moved into `Jatul-coretan.js` → OUTDOOR KIT | `coretan/visual.md`, `scripts/Jatul-coretan.js` | pelanggan |
| 2026-11-16 | (penyesuaian skill) | no sample video at install: setup = tools, key, voice and ends at the voice; no built-in backsound (the Harinesia sound files are deleted), music only from a file the customer gives | `setup.md`, `PASANG.md`, `SKILL.md`, `scripts/jt.py`, `scripts/finish.py`, `scripts/jt_config.py`, `shared/mood-profiles.md`, `workflow/build.md`, `workflow/deliver.md` | pelanggan |
| 2026-11-16 | (penyesuaian skill) | removed: the coffee ring and pen stars on the page; the old Harinesia cartoon kit (people/actor/actor4/cat/HUD/kinetic type/style-1 poster, library.js, rig4, style1/visual.md, library.md); the voice samples (setup sets Autonoe directly). Reduced: at most one label per scene, few soft SFX (~1 per 5 s) | `scripts/Jatul-coretan.js`, `scripts/kit.js`, `scripts/mv.py`, `scripts/prep.py`, `scripts/jt.py`, `setup.md`, `coretan/visual.md`, `shared/sfx-kit.md`, `shared/kit-api.md`, `SKILL.md` | pelanggan |
| 2026-11-16 | (cek keamanan) | install notes failed a safety check: they told Claude to install without consent, to re-apply lessons silently and to hide tool names. Rewritten: one consent click before any download/install, tools/sizes/official sources listed, re-applied lessons announced, real names given when asked, admin prompt approved by the user | `PASANG.md`, `setup.md` (Rules, step 1), `SKILL.md`, `scripts/install.ps1` comment | pelanggan |
