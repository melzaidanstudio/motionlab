# SFX kit: read when writing sfx-cues.json

Every sound is synthesised by `sfx.py` (deterministic numpy, no downloads), placed on word times like the visuals and mixed in stereo under the voice. `finish.py` runs it; alone: `python sfx.py sfx-cues.json words.json audio.wav sfx.wav audio-sfx.wav [--verbose]` (~2 s).

**JadiTulis density (customer, 2026-11-16: "dikurangi"): few cues.** Use them only on the hook, the act changes, the gong and at most one comic beat. That is roughly one cue per ~5 s, soft (−14 to −20 dB) except the gong. No pop on labels or titles, and no bed under the whole video. Older rules below that ask for "a hit on every stage" or plentiful SFX are from the Harinesia skill: follow this paragraph instead.

## Cue format (sfx-cues.json = a JSON list)
```json
{"sfx": "whoosh", "at": "4:2", "offset": -0.2, "gain": -8, "pan": [-0.6, 0.8], "dur": 1.2, "note": "kelempar"}
{"sfx": "wind", "at": "5:1", "to": "5:8", "to_t1": true, "gain": -14, "duck": true}
```
- `at` / `to`: **`"li:wi"`** from prep's line listing (exact: use it for every word that occurs more than once, and preferably always), a word (case/punctuation ignored, first occurrence; `"n": k` / `"to_n"` = k-th), or seconds. `at_t1` / `to_t1`: use the word's end. `to` sets the length for beds (+ `tail` s); one-shots take `dur`.
- `gain` dB (each sound is peak-normalised first), `pan` −1..1 or `[from, to]` (−1 = left), `duck: true` dips beds ~9 dB under the voice (use on every bed), `note` = free text. Other keys go to the generator (`f`, `f0`, `f1`, `peak`, `bpm`, `crash`, `seed`, …).
- Output is quiet: only `WARN` lines (a cue louder than −6 dB vs the voice under speech; a repeated word referenced without `li:wi`/`n`) and one summary line. A missing word or unknown generator stops it before anything is written and lists every problem at once. `--verbose` prints each cue's level vs the voice.

## Sound design pass (automatic, v2.1)
`sfx.py` no longer just sums the cues. Measured on `alien-matiin-internet` before this pass: the SFX track sat ~10 dB under the voice, its 8 whooshes were one identical sample, and nothing had any space. The mixer now does this by itself:
- **Every repeat is a new take**: the k-th use of the same generator gets its own seed and a ±3–10 % varispeed. Opt out with `"vary": false` (a deliberate identical tick-tick-tick).
- **Hits are layered**: `impact explosion implode thud collapse shatter hit plunk tsunami` get a sub thump + snap under them. `"layer": false` to skip, `"layer": true` to add it to anything else.
- **One shared room**: every cue feeds a stereo reverb (≈1.5 s tail) — hits 0.35, whooshes 0.25, other one-shots 0.18, beds 0.05. `"rev": 0` = bone dry (UI clicks), up to ~0.6 for something huge.
- **Loud in the gaps, never over a word**: one-shots get +4 dB on top of their `gain` (beds +1), and any cue that would then sit closer than −7 dB to the voice under speech is trimmed back to −7 automatically. So the big moments must be placed in the script's gaps and pauses to be big.
- **The pre-hit silence**: `"drop": 0.5` on a cue (seconds, `true` = 0.5) pulls the beds, the reverb tail (and the backsound, when the customer supplied one) (via `bgm-drops.json` → `mv.py bgm`) nearly to silence for that long before it, so the hit lands out of quiet. Use it on the gong (0.5–0.7) and at most one other big hit (0.3). Never on more than 2 cues — constant drops are just a stutter.
- The backsound also ducks a few dB under voice + SFX (sidechain in `mv.py bgm`) and swells back in every gap, instead of running flat.

## Generators
| Generator | Use for | Typical gain (dB) |
|---|---|---|
| `whoosh` (`f0`, `f1`, `peak`, `pan`) | title pops, cuts, things flying (pan along the motion) | −9 to −17 |
| `bullet` | "secepat peluru", anything zipping past | −10 |
| `impact` | the one biggest hit of the video (stop, crash, stamp slam) | −5 |
| `slowmo` | time slows down or freezes right after the impact | −10 |
| `riser` | build-up into a countdown end or reveal (`to` = the reveal word) | −15 |
| `beep` (`f`), `tick`, `hit` | countdowns, timers, numbered steps ("Detik …", 1-2-3 chips) | −11 to −14 |
| `pop`, `question`, `chime` | labels/pins appearing, a confused "?", a mid-video "aman"/success (never an end sting: videos loop) | −14 to −16 |
| `heartbeat` (`bpm`) | tension bed under slow motion | −14 to −15 |
| `drone` (`f`) | space/ambience bed under intro and outro | −22 to −24 |
| `wind`, `arctic` | storm; a quiet cold place | −12; −24 |
| `tsunami` (`crash`), `collapse` | water surge; buildings falling, debris | −10 |
| `screech` | brakes | −15 |
| `rewind` | rewind transition back to the hook | −15 |
| `bath` | bathroom/water bed: soft slosh + the odd drip | −19 to −21 |
| `drip` (`f`) | a water drop "plip" (tap, drops landing) | −13 to −17 |
| `splash` (`size`) | water splash, tyre spray (`size` 0.6 small … 1.2 big) | −11 to −16 |
| `zap` | electric spark / a nerve or wire shorting out | −12 to −17 |
| `signal` (`f0`, `f1`) | a signal zipping along a nerve/wire (`to` = arrival word) | −16 |
| `shrink` (`f0`, `f1`) | something getting smaller, squeezing (cartoon glide down) | −14 to −18 |
| `deflate` | balloon going flat, "kempes" | −12 to −14 |
| `crinkle` | skin/paper folding, crumpling | −13 to −17 |
| `squeak` (`f`) | rubber grip "cit" | −12 to −15 |
| `ticks` (`rate`) | a clock racing (time flying by) | −16 |
| `airwrench` | pneumatic wrench "brrrt" (tyre change, repairs) | −14 |
| `rain` (`muffle`) | rain bed: hiss + drop patter; `muffle` 0.8 = heard from inside a car/house (+ roof drumming) | −15 to −19 |
| `steam` | fog/steam evaporating, a soft rising hiss | −14 |
| `hum` (`f`) | electric current humming in a wire or heater element | −20 |
| `birds` | outdoor/bush bed: sparse bird chirps (forest, outback, park) | −23 |
| `squish` | wet squeeze: a gut/sponge/mud being pressed (one per squeeze) | −15 to −17 |
| `thud` | a soft object landing on ground or rock, bounces (lower gain each bounce) | −11 to −21 |
| `plunk` (`f`) | something heavy dropping into water (stone, bolt, ice cube): thump + rising "bloop" | −8 to −13 |
| `bubbles` (`rate`) | stream of rising bubbles: something sinking, a glug | −15 to −19 |
| `clink` (`f`) | ice cubes knocking in a glass, a glass tap | −14 to −18 |
| `shatter` | glass breaking: crack + burst + tinkling shards (pair with `impact`, put it in a pause) | −6 |
| `freeze` | water turning to ice, frost spreading: crackle + rising crystalline shimmer | −12 to −17 |
| `crowd` | concert/stadium crowd murmur and cheers, a whistle or two (bed, duck it) | −19 |
| `bee` (`f`) | a bee buzzing past (pan along its flight) | −15 |
| `implode` (`swell`) | something sucked into a point and gone: rising, darkening swell, then a sub thump `swell` s later (put the thump in a pause) | −6 |
| `explosion` (`size`) | a big blast (supernova, something blowing up): crack + darkening burst + sub boom + rumble and debris tail (`size` 1.3 = longer tail); put it in a pause | −6 to −9 |
| `waves` (`period`) | sea/beach surf bed: slow swells of wash + foam hiss | −16 |
| `underwater` | muffled underwater bed: low rumble + little bubble clusters | −17 |
| `engine` (`rpm0`, `rpm1`) | car engine rumble: arriving (rpm down), revving off (rpm up); a bed, `duck` it | −15 to −23 |
| `honk` (`f`) | car horn "TIN!" (impatient queue, traffic) | −11 to −20 |
| `buzzer` | wrong-answer "eh-eh" (wrong side, a myth getting crossed out) | −14 to −22 |
| `fire` | burning roar bed: rumble + hiss + crackles (the Sun's surface, lava, flames); `duck` it | −19 to −20 |
| `crickets` (`f`, `rate`) | awkward silence "krik krik" right after "nothing happens" (put it in a gap) | −15 to −17 |
| `snore` | a character falling asleep / not noticing ("Zzz"), in a gap | −13 to −16 |
| `tinkle` (`rate`, `f`) | diamond rain, glitter, twinkling stars: sparse bright "ting"s; a bed (`to`), dense `rate` 30–40 for a gong | −12 to −20 |
| `yawn` (`f`) | a yawn "hhaaah": breathy inhale, voiced rise and fall (`f` 130–180 people, ~380 dog); the big gong yawn goes in a pause | −9 to −21 |
| `roar` (`f`) | dinosaur/monster roar "RAAWR": low rough voice with a growl rattle (`f` 60–120; lower = bigger animal); land it on the roar word or just after | −10 to −13 |
| `flatline` (`f`, `beeps`, `per`) | patient monitor: a few beeps, then the long flat tone (breathing/heart stops); let the flat tone run into a pause | −17 to −19 |
| `piano` (`f`, `notes`) | piano note or phrase: `notes` = `[[offset_s, Hz, len_s], ...]` (chord = same offset; G4 392, E♭4 311.1, C4 261.6); a famous motif like Beethoven's "ta-ta-ta-TAAA" | −12 to −15 |
| `sonar` (`f`) | underwater beacon / sonar "ping" with echoes (black box pinger, submarine, a signal from the deep) | −10 to −16 |
| `creak` (`f`, `dur`) | old door / floorboard / bed frame creak (`f` 35–55 = slower, deeper) | −11 to −14 |
| `woodstep` | a heavy foot on old wooden boards (knock + short creak); one per step, pan with the walker | −10 to −13 |
| `breath` (`rate`) | heavy breathing bed (0.45 = something slow in the dark, 1.0–1.2 = panicked) | −15 to −18 |
| `stinger` (`f`) | horror strings stab: dissonant cluster + low boom, the scare reveal (layered like a hit) | −8 to −14 |
| `dread` | dark build-up with no tune (horror's riser) | −14 to −16 |
| `swell` | reverse suck into a hard cut (horror's rewind) | −12 to −14 |
| `tocks` (`rate`) | old wall clock tick…tock in a dark room (bed; end it to make the silence land) | −16 to −18 |

**Scary topics (`mood: horror`):** `riser`, `rewind`, `beep`, `crinkle`, `chime`, `pop` sound too happy ("kayak tweet", "trut-trut") for a scary act: use `dread`, `swell`, `tocks`, `creak`, `woodstep`, `breath`, `stinger` there, and keep the cute kit for the light explanation acts.  The full recipe (which bed when, silence, the music window) is in `shared/mood-profiles.md`.

When a scene needs a sound the kit lacks, add a generator to `scripts/sfx.py` (mono, peak 1, deterministic seed; use `movavg`, never `np.convolve` with a long kernel: that took 5 minutes), add it to the `GEN` list there and a row here.

## Placement
- One-shots lead their word slightly (`offset` −0.05 to −0.3). Beds run `at` → `to` with `"duck": true`.
- Loud or high sounds (screech, rewind, chime, shatter) go in speech gaps, not on top of words; big hits land in the pauses the script left (`<short pause>` after the gong).
- Levels: write the table's typical `gain`; the mixer adds the makeup and trims anything too loud under speech by itself. Give every video a few cues that sit **in gaps** — that is where the SFX is actually heard. Prefer fewer, bigger sounds over a constant sprinkle: ~1 cue per 1.5 s is plenty.
- **Escalate**: the first act's hits are smaller (lower gain, `rev` 0.2) than the gong's; the gong is the biggest, widest, most reverberant sound in the video, with a `drop` before it and silence (or one tail) after it.
- **Every stage of a timeline gets its own hit** (JadiTulis, #60 v1: "SFX-nya kurang gong"): when the video walks through stages (HARI 1 → 60 TAHUN → 1 MILIAR …), put a `riser` into each stage word and a layered `hit` (`"layer": true`, `rev` 0.3 → 0.6 growing) on it, escalating towards the gong. Build the gong itself (heartbeat bed slowing, an `implode` whose thump lands exactly on it, then the hit with `drop`) instead of one lone cue. For a long video (> 90 s) ~1 cue per second is fine as long as the big ones sit in gaps. (Approved on #60 v2, 119 cues in 120 s.)
- Pan with the motion (left → right for "ke timur"). Ending all beds at once after a big hit (sudden silence) makes the next scene land.
- Every big visual event gets its sound on the same word.
- **A button click is a bright "ting-ting"**, not a dull click (JadiTulis, a promo video: the `tick` alone was "kurang tinggi nadanya"): `chime` with `"f": 1760`, `gain` −12, `rev` 0.2, plus a quiet `tick` (−17, `rev` 0, `vary:false`) on the same time for the press.
