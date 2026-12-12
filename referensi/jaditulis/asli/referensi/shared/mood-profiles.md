# Mood profiles: read when the topic has a mood that isn't the default

The **default mood is playful-dramatic** (Style 1 `visual.md` → Tone): bright palettes, the cute SFX kit, backsound from the first second. A profile below replaces parts of that **only when the topic itself carries the mood**. Decide once, when the topic is fixed, and write it in the package front matter as `mood: horror` (or nothing for default). A light topic never gets a profile just because one worked well. A topic that only *mentions* something scary ("kenapa kucing takut timun") stays default.

Each profile lists what changes in the script, the picture, the SFX and the music. Everything not listed follows the normal rules.

## horror: the topic is tied to ghosts, the dark, night terrors or a fear people have
Examples: ketindihan, déjà vu at night, "suara langkah di plafon", bayangan di sudut mata, mimpi jatuh, hantu di foto. Learned from JadiTulis's #64 ketindihan (approved: the SFX were called right for horror).

**Shape: two acts with a hard border.**
1. **Horror act (≈ first 25–30 %)**: a simulation the viewer lives as "kamu" (3 a.m., dark room, can't move, something in the corner, it walks, it sits on your chest). Slow, quiet, building. No explanation, no numbers, no jokes.
2. **The cut out of it**: a sucking `swell` into a slow rewind / hard cut, then the relief: palette switches, light comes on, the term is named ("Selamat, kamu lagi ketindihan!").
3. **Explanation act**: normal Style 1 (warm/lab palette, characters, chips, the cute kit is allowed again). The ghost becomes "the suspect" that the science clears ("tersangkanya… hantu? BUKAN").
4. **Loop back**: the last line and the last scene return to the dark bedroom at frame 0, with the horror beds back on, so the replay drops straight into the fear again.

**Script**
- Horror but **factual**: the scare is the experience itself, never a claim that ghosts exist. Local belief (hantu, "ditindih") is named respectfully as what people *call* it, and set next to other cultures' names with a date and a source (Belanda 1664, Fuseli 1781, Hmong *dab tsog*), so the twist reads "every culture saw the same shape = the brain makes it".
- The gong is the reveal that the figure is **made by your own brain** ("dikarang otakmu sendiri"); the closing stamp is the answer to the title ("BUKAN HANTU · OTAKMU SENDIRI").
- Energy stays high (no `<whispers>`, ever): the horror act is tense and slow, not quiet-whispery.
- A short safety note goes in the caption, not the voice ("kalau sering banget, ngobrol ke dokter").

**Picture**
- `setPal('night')` for the horror act, `warm`/`lab` after the cut. At most 3 palettes still.
- The figure is a **faceless shadow** (dark silhouette, no eyes, no gore, no jump-scare face). It sits in the corner at the reveal, approaches in steps keyed to the step words, sits with a camera shake on the contact word.
- The viewer is the sleeper (in bed: head on the pillow, blanket over the body, never a rotated body; eyes open, sweat); close-ups go hand (can't move) → face (eyes darting) → the corner.
- After the cut the same figure shows up as a cartoon suspect (lineup, stamp, cross-out): the drop from scary to silly is the relief.

**SFX (the part JadiTulis praised)**
- Horror act uses only the horror kit: beds `drone` (f ≈ 46) + `wind` + `tocks` (an old wall clock) + `heartbeat` (64 bpm, then 88 when it approaches) + `breath` (your own 1.0, the figure's 0.45, panic 1.2); one-shots `creak` (door, floorboard, bed frame), `woodstep` (one per step, pan with the walker), `stinger` (eyes open, the reveal, the contact word), `dread` (the build), `thud` with `drop` on the contact word.
- **Banned in the horror act** (JadiTulis, #64: "kayak tweet", "trut-trut", too happy): `riser`, `rewind`, `beep`, `chime`, `pop`, `crinkle`, `question`, any cartoon sound. Use `dread` for a riser and `swell` for a rewind.
- Silence is a tool: stop `tocks` on the word where the viewer looks at the corner; end every bed together right before the cut so the relief lands.
- After the cut the normal kit is back (pop, chime, tick, hit for stamps). For the loop, bring `drone` + slow `heartbeat` + `tocks` back under the last scene.

**Music**
- **No built-in backsound** (removed 2026-11-16 at the customer's request). The horror mood is carried by the SFX beds above (`drone`, `heartbeat`, `tocks`, `dread`) and by silence. If the customer hands over their own music: keep it out of the horror act and bring it in after the cut (`finish.py <slug> --bgm <file> --bgm-start <first word after the cut> --bgm-end <start of the loop scene>`, `--bgm-gain` for a quiet file).

**Poster**: the horror moment (the figure at the bed, the clock at 03:00), but **in colour** (night blues, not grayscale), with the question as the title and a sticker that offers both sides ("Hantu atau otakmu?").
