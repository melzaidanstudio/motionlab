# QA and judging

Run these in order. Report what passed, and name what you could not check.

## The bar

**A finished story scores a total of at least 8 on picture and at least 8 on animation, with no row below 6.** Picture is the rubric on this page. Animation is the rubric in `references/animation.md`. 8 is the bar for now, so do not treat 8 as the end.

The first test of this engine scored picture 6.44 and animation 6.65 (`references/known-gaps.md`), so nothing built on it can be assumed to reach the bar. A story that misses it is not finished. Report the scores, name the rows that miss, and let the creator decide whether to post it.

## Commands

| Step | Command | Result |
|---|---|---|
| Types | `npx tsc --noEmit` | Prints nothing |
| Camera, no render | `node scripts/check-shots.mjs` | Exits 1 on a failure. Explain each warning |
| Text on characters | `node scripts/check-text-clear.mjs` | Exits 0 clear, 1 touching, 2 could not check. Also notes, without failing, frames where a figure is within 24 px of the frame side: check no acting hand is cut there |
| Bright against dark | `node scripts/check-beats.mjs <shot id> <frame> <brighter rig> <darker rig> [--reach=wall,floor]` | Exits 1 when the story's brighter beat is not ahead on every zone the darker source cannot reach, or on the room's median. Per pair of beats in one set |
| Final picture and audio | `node scripts/render.mjs Starter out/final.mp4` | Masters the audio and proves the colour tags |
| Light speed and flashing | `node scripts/check-flicker.mjs out/final.mp4` | Exits 1 over 15 mean-luma levels per frame, or over 3 flashes a second across a quarter of the frame. An estimate, not a certified flash test |
| Stiffness, no render | `node scripts/check-motion.mjs` | Replays the acting tracks. Longest quiet runs, hand arcs, pops, torso lean, hip movement. A person with a `walk` is replayed standing, so ignore their quiet run in that shot. Always exits 0. Places to look at, see `references/animation.md` |
| Smoothness | `node scripts/check-smooth.mjs out/final.mp4 [--flicker=a-b,c-d]` | JSON of frozen, stutter and jump counts, with `stutterFrames` and `jumpFrames`. It looks above the caption, so a caption swap is not a jump. Frames in `--flicker` are reported apart, because a flickering light reads as stutters and jumps |
| Two patches of a still | `node scripts/patch-ratio.mjs out/f.png x,y,w,h x,y,w,h` | Median Y' of each and the ratio. For the foot patch, top against side, and a wall against a costume |
| Loudness | `ffmpeg -hide_banner -i out/final.mp4 -af ebur128=peak=true -f null -` | Read the summary at the end of its output, against `references/captions-and-audio.md` |
| Picture numbers | `node scripts/compare-look.mjs <A> <B> --samples=24 --json=out/look.json` | Below |
| Shot lengths from a file | `node scripts/analyze-motion.mjs out/final.mp4 out/motion.json` | Optional |

**`render.mjs`** picks concurrency from free memory (290 MB per canvas, two canvases per tab in a dissolve, 1200 MB kept back, at most 3 tabs). `--concurrency=N` replaces that choice, `--frames=a-b` renders a range, and other `--name=value` flags pass through to Remotion. It sets `gl`, `codec`, `crf`, `color-space` and `browser-executable` itself and refuses them. If the tags are not `yuv420p`, `tv`, `bt709` three times, it exits 2 and leaves `<out>.part.mp4` for inspection. A silent story prints a warning and is not an error.

Set `REEL_BROWSER` to a browser executable if Remotion cannot start its own.

## Stills

Pick frame 0, each key word, the first and last clear frame of each shot, every dissolve midpoint and the last frame.

```bash
npx remotion still src/index.ts Starter out/f0120.png --frame=120 --gl=angle --log=error
ffmpeg -y -i out/a.png -i out/b.png -i out/c.png -filter_complex "[0][1][2]hstack=3" out/sheet.png
ffmpeg -y -i out/a.png -vf "colorchannelmixer=rr=0.62:gg=0.62:bb=0.62,scale=360:-1" out/dim.png
```

The last line is a phone at low brightness, at phone width. Faces and captions must still read.

**Close-up crops.** Necks, hands and held props, full size with no `--scale`, then cropped round the part:

```bash
npx remotion still src/index.ts Starter out/f120.png --frame=120 --gl=angle --log=error
ffmpeg -v error -y -i out/f120.png -vf "crop=460:460:320:780" out/crop120.png
```

For motion, render consecutive PNGs around a moment, because single stills hide timing:

```bash
npx remotion render src/index.ts Starter out/seq --sequence --frames=120-135 --image-format=png --gl=angle --concurrency=2 --log=error
```

To pull accurate frames from an MP4, use `-vf "scale=flags=accurate_rnd+full_chroma_int+full_chroma_inp,format=rgb24"`. The default conversion reads about 1 level darker.

## Reading the numbers

Put full-size PNG stills in one folder per light situation. Never mix a lamp-lit shot with a day shot, because one average describes neither.

```bash
node scripts/compare-look.mjs out/stills/lamp out/stills/lamp --samples=24 --json=out/lamp.json
```

A is normally a reference and B our render. With the same folder on both sides you read the absolute numbers in the B column and compare them with `references/light-rigs.md`. To track change over time, use your own earlier approved frames as A. No reference frames ship with this skill, and none should be added.

`compare-look` has no caption mask. Captions inflate the Laplacian by 17-34%, so treat fine-detail numbers from captioned frames as high.

**Do not trust one metric.** `check-smooth` only measures y 320-1280. For every flag, it prints the frames: name the cause (a listed beat, or unknown), render the window as PNG to rule out the encoder, and look at consecutive frames.

## Gates

A failed gate fails the film whatever its scores are.

| Gate | Pass | How to check |
|---|---|---|
| Small camera moves | No orbit. In a hold, the view turns at most 0.6 degrees. A piece of the set passing 110 px/s is a warning, not a failure: `check-shots` names the shot, the frames and the surface, and you step through those frames. It is fine only if that surface is hidden or near black. Acting characters and particles do not count | `check-shots`, consecutive frames, stills for `shot.build` props |
| No hard cuts | Every picture change is a dissolve. Mean-luma steps at most 15 per frame | Step through every dissolve, `check-flicker` |
| Flashing | At most 3 flashes in any second over a quarter of the frame | `check-flicker` |
| Acting on the words | Pick three narrated action words. The named character does the action on the word | Consecutive frames |
| Text never covers a character | No word's box plus 16 px touches a character, in any frame | `check-text-clear` |
| Characters are never idle | Everyone on screen has a job, and a listener keeps changing something. Accents land on words. The engine's moving holds, frightened breath, cloth spring and wind are expected. No added sway or bounce with no cause in the moment | Consecutive frames, `references/animation.md` row A9 |
| Feet on the floor | Any figure with visible feet: the floor just under the shoe is 0.35-0.55 of the same row of lit floor, and no shoe sits on the corner of a near prop | `patch-ratio` on a full-size still, then first and last frame of the shot |
| One source lights one room | Under a single source, the surface behind a lit figure reaches at least 0.4 of its costume's Y', and a torch beat shows a beam or a pool on the word | `patch-ratio`, stills |
| Long props | The working end of a broom, a tool or a long pole shows on screen | Stills |
| Local hints stay subtle | At most one or two readable hints per shot | Stills |
| Nothing copied | No character, design or story element from another channel | Stills |
| Light fits the situation | Each beat's rig matches what is really lighting the place. Dark is dark, bright is bright. Two beats in one set differ surface by surface | Stills against the story, `check-beats` for each pair |
| Story rules hold | `rules()` passes, and any detail the story depends on still reads at phone size | `check-shots`, full-size stills |
| Readable on a phone | Captions always, and the faces the story needs | The dim still above |

## Scoring

There are two rubrics. Score both. Picture is below. Animation has its own rows, gates and frame-stepping recipe in `references/animation.md`.

Take at least 8 frames across the shots being judged, and the MP4 for motion. Give this to a fresh agent with no build notes if you can, because a judge should score what is in the frame and not what the plan says.

Score each row 1 to 10. Write one sentence per row naming the frame and what you saw. Mark a row N/A only if the sample cannot show it.

| Score | Means |
|---|---|
| 10 | Goes further than the goal, in a way worth copying |
| 8 | The goal is met, and it reads at phone size without excuses |
| 6 | Clearly on the way: visible but weaker, or on some shots only |
| 4 | Barely there |
| 2 | Absent |

Row 3's goal of top against side 2.4-3.1 is a lamp-lit number. Soft daylight on a box measures about 1.3-1.5 unless the box stands in a sun patch, so a daylight shot needs a real sun patch or a bright opening to reach it.

A row with a measured goal cannot score above 7 if the measure misses. **Total** is the sum of weight times score, divided by the sum of weights of the rows scored. It is a weighted total, not a plain average of the rows. **The bar is a total of at least 8 with no row below 6.** The goals were calibrated against a private set of professional reels, which does not ship.

| # | Row | Wt | Goal, an 8 | A 6 | A 10 | Measured by |
|---|---|---|---|---|---|---|
| 1 | Eye line and lens | 3 | Lens 76-88 indoors, 50-65 outdoors. Horizon 35-60% on at least 70% of frames | Horizon at 25-35%, or only some shots right | Every interior, vanishing point on the subject or a lit doorway | `check-shots` |
| 2 | Room shell | 2 | Ceiling 15-30% and floor 28-40% of the centre column on at least 60% of interior frames, with structure on the ceiling | Ceiling 5-15%, or floor over 45% | Every interior, each surface with its own light | `check-shots shots` |
| 3 | Form light | 3 | Top against side of one prop 2.4-3.1 in Y'. Key to fill 2.0-2.4 in lamp rigs | 1.6-2.0, shadows lifted | The same under every rig, faces still reading in shadow | Colour picker, 17 px median patches |
| 4 | Dark mass and range, low-key shots only | 2 | Near-black at least 0.04, p5 at most 21, RMS at least 46, range at least 150, line art visible in the darks. A true blackout of up to about 2 s has its own goal: eyes and caption read, near-black at least 0.85, line art optional | Near-black at least 0.01, p5 at most 28 | Near-black at least 0.06, p5 at most 18, two hue families in the darks | `compare-look` |
| 5 | Falloff and selection | 2 | Falloff at least 1.75 at night, at most 1.25 in bright rooms. Middle band against bottom at least 1.5, hero shots 2.1. Prop under the key at most 0.5x skin | Falloff at least 1.55, table competes with faces | A beam or pool leads the eye to the subject on the word | `compare-look`, colour picker |
| 6 | Rig range across a film | 1 | Warm share spread at least 0.25. One 75 point warm swing riding a dissolve. The same set under two light colours | Spread at least 0.20, one visible change | Every beat its own rig, every swing on a dissolve | `compare-look` on the whole film. N/A on one shot |
| 7 | Warm reach and shadow colour | 1 | Lamp-lit wides at warm share 0.60 or more, reaching shelf height. Shadows on three materials differ by at least 30 degrees of hue | 0.40-0.55, shadows one family | Warm and cold composed on purpose | `compare-look`, colour picker |
| 8 | Depth stack | 2 | At least 4 planes on 75% of frames. A near object on 65% of shots, covering 8-20% | 3 planes, near object on 40-50% | 5 planes, an opening revealing another lit space | By eye at 540x960 |
| 9 | Head ladder | 1 | Largest head 230-422 px on at least 60% of frames. Near to far at least 2.0 | 35-50% in band | At least 70% in band, a far figure in one shot of four | By eye, `check-shots frames` |
| 10 | Fine detail | 1 | At least 8 separate marks per 100x100 px of in-focus wood. At least one deliberately blank plane | Grain at one scale only | Detail survives a 3 Mbps re-encode | By eye at 100% |
| 11 | Detail placement | 1 | Top third has 4 or more nameable things, lit or dark. Bottom third edge density at most 3.5% and calm | 2-3 things, or a busy floor under the caption | Top details carry story, the floor points at the subject | By eye |
| 12 | Line tiers on the set | 1 | Three weights visible: props 4-5 px, near props 9-14 px, seams 2.6-3.4 px. Lines plum, not black or grey | Silhouettes inked, one weight | Lines thin toward the key | By eye at 200% |
| 13 | Figure grounding | 2 | Every figure with contact on a lit surface has a shape-true shadow, 0.35-0.55 of lit at contact | Contact smudges, shadow still a blob | Shadows sharp at contact, soft at the tip | `patch-ratio` |
| 14 | Figure light and ink | 1 | Ink Y' 12-26 at focus. Face halves within 8%. Hue split 25-60 degrees in mixed light. Edge rise at most 3 px. No rim on hair | Ink at most Y' 35, face halves 12-15% | Skin carries each light as hue, the rim follows the source | Colour picker, 400% zoom |
| 15 | Light in the air | 1 | One shaft or haze layer per location, +55 to +75 Y'. Flame halo half at 85-100 px, gone by 170-200 px. At least one emitter in frame | Shaft under +40, one bloom size | Shaft cut by real shadows, motes only inside it | Colour picker |
| 16 | Depth in motion and life | 1 | Flow centre at least 15 %W on 70% of holds, 24 on half. No rest over 2.0 s. A non-character mover in every rest over 1.1 s | 10 %W on half, a dead rest | Light moves while the camera rests | `check-shots shots`, step through 1 s |

Weights sum to 25. Report the 16 rows, the gates, the weighted total, the animation total from `references/animation.md`, and the three fixes that would raise each most. Fixes go into the style and the skill, never into a posted episode.

Mean luma is not a row. Row 4 applies only to low-key shots, and a bright rig is judged on row 5 and on detail surviving in its brightest window.

## Honesty

No agent has watched a film in motion or heard its audio. Stills, numbers and frame strips are all you have. `check-motion` reads the acting tracks and not the picture, so no tool judges animation as rendered and those rows are still by eye. Say so, and ask the creator to watch once on a phone.
