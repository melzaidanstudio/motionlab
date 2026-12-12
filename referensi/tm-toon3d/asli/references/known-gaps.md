# Known gaps

Read this before promising a result.

**This engine has not reached its bar.** The bar for a finished story is a total of at least 8 on picture and at least 8 on animation, with no row below 6. On the first test of this final engine, picture scored 6.44 and animation 6.65. Both miss. It is on the way and not finished.

## Since that test

This engine has now been used on real episodes: a full voiced episode of about 86 s in a moonlit garden, then a heavy visual and motion pass on it. That pass was approved in human review.

What came from it is in the engine and the template: a seamless body, human hands, cloth and hair that swing, curved hand paths, moving holds, knees that bend, a pendulum on a carried lamp, wind in leaves, moonlight presets and `src/template/Air.tsx`. See The stiffness pass in `references/animation.md` and Moonlit night in `references/light-rigs.md`.

The scores in the tables below are from the original test and have not been redone with the same rubric. Independent judges did score the later footage row by row on consecutive frames, by a stricter and differently worded rubric, and those numbers are below under Later footage. Still nobody has measured the character engine against the reference again. No agent has watched it in motion.

## Later footage

Four fresh judges stepped consecutive frames of a full-length test render of a real episode, one lens each, on a 1-10 scale where 8 means a viewer would not call it weaker than a professional 2D cartoon. This is a stricter rubric than the tables below, and it cannot be compared with them. The look was then approved in human review, so read these as where the next gains are.

| Lens | Mean | Rows |
|---|---|---|
| Body motion | 5.2 | arcs 5, weight 4, overlap 6, easing 6, holds 5, acting 5 |
| Cloth, hair and world | 5.7 | clothing 5, hair 5, trees and ferns 6.5, air 6, world alive 6 |
| Glitches | 5.5 | limb integrity 5, props 6, clothing integrity 5.5, continuity 5.5 |
| Light | 5.1 | moonlight 6, motivated light 5, exposure 5.5, foreground matches the world 4, skin and costume under light 5 |

What they could point at that is still true of the approved version:

- Legs stay almost straight through a dig, and a hoe strike moves no soil. The carried lamp's swing was the part they rated highest.
- A hand pulling someone along did not reach them.
- `cover_mouth` lands at the chin and throat, and the forearm disappears against the torso.
- A near bank looks like a separate object from the wide-shot ground: bald, with an inked top edge.
- Short sleeves and puff sleeves move as solid pieces.
- Face drawings change in one frame on strong beats.
- A warm world with no flame in frame reads as dusk, and skin changes too little between light colours.
- Mist has no curl and close-ups have no air.

## What that test was, and was not

- **It was tested once, on the shipped example only.** That is the Starter: 17.3 s, silent, one outdoor street beat and four indoor kitchen beats. One gate failed on the first render, a caption 3 px inside its margin. The camera moved 2 cm and it was rendered once more.
- **At that test, no new story had been built on this final engine.** Two test stories were built on older versions of it, and each one found things nobody expected. Expect the next story to do the same.
- **No final audit was run.** Nobody went through the skill end to end afterwards, and the checklist in `SKILL.md` had not been run on a real story.
- **At that test, nobody had watched it in motion.** Every check was on stills, stepped frames and numbers. No agent has seen a film play or heard its audio, and the Starter has no audio track. The creator's own viewing, on a phone, is the real test.
- **Each score is one judge's reading.** One fresh agent per rubric, by eye, with no animation tools. Treat the scores as estimates. The judges' own list of what they could not check is below.
- **The picture total is weighted.** Weighted as the rubric says, it is 6.44 (161 over 25). The same 16 scores as a plain average are 6.19. The animation total is weighted too: 6.65 (173 over 26). The bar uses the weighted totals.

## Picture scores

Rubric in `references/qa-and-judging.md`.

| # | Row | Wt | Score |
|---|---|---|---|
| 1 | Eye line and lens | 3 | 8 |
| 2 | Room shell | 2 | 7 |
| 3 | Form light | 3 | 7 |
| 4 | Dark mass and range | 2 | 6 |
| 5 | Falloff and selection | 2 | 6 |
| 6 | Rig range | 1 | 8 |
| 7 | Warm reach and shadow colour | 1 | 6 |
| 8 | Depth stack | 2 | 7 |
| 9 | Head ladder | 1 | 5 |
| 10 | Fine detail | 1 | 4 |
| 11 | Detail placement | 1 | 6 |
| 12 | Line tiers | 1 | 5 |
| 13 | Figure grounding | 2 | 6 |
| 14 | Figure light and ink | 1 | 6 |
| 15 | Light in the air | 1 | 6 |
| 16 | Depth in motion and life | 1 | 6 |

The day kitchen is the best part, with a convincing eye line, solid form light and good depth. The street is pleasant but soft and low in contrast, and its light does not pick out the character. The night beats honour the rule that a dark place is dark, and faces, eyes and captions read, but about 86% of the frame is near-black, so the room disappears. Indoor and outdoor differ most on rows 4, 5 and 10.

## Animation scores

Rubric in `references/animation.md`.

| ID | Row | Wt | Score |
|---|---|---|---|
| A1 | Narrated verbs read | 3 | 7 |
| A2 | Whole body and line of action | 3 | 6 |
| A3 | Arm sweeps: spacing, length, settle | 3 | 6 |
| A4 | Who leads and how moves start | 2 | 6 |
| A5 | Accents on stress | 2 | 7 |
| A6 | Faces | 3 | 8 |
| A7 | Two people | 2 | 6 |
| A8 | Silhouette and readable hands | 2 | 6 |
| A9 | Holds with a job | 2 | 7 |
| A10 | The world answers | 2 | 7 |
| A11 | Eyes and mouths | 1 | 7 |
| A12 | Walking | 1 | 7 |

The animation now reads as acted: verbs land on the word, faces change often, the walk cycle is right and the torch beat is a real cause and reaction. It is not level with the reference. Arms were read as mostly 3-6 frame pops, torsos stay rigid and rarely lean, characters are staged far apart, and the wave is a raise and hold rather than a wave.

## Gates on the test

| Gate | Result |
|---|---|
| `tsc` | Clean |
| `check-shots` | All checks pass. Two warnings: ceiling and floor framing right on 56% of interior frames against an aim of 60%, and the table 0.9 units from the lens reaching 238 px/s inside the night-torch hold. It looks near black in the stills, but those frames were not stepped |
| Render | Full Starter at concurrency 2, no crash, 520 frames, 1080x1920, 30 fps |
| `check-text-clear` | Clear on the final file. Figures within 24 px of the frame side on some frames, which is a note and not a failure |
| `check-smooth` | 0 frozen, 0 stutter, 0 jumps. A later full render of the shipped starter, on a fresh install, reports 1 jump at f348: see Seen on the test and left alone |
| Colour tags | h264, yuv420p, tv, bt709 |
| No hard cuts | Four dissolves of 14 to 21 frames. Largest luma step 7.55 per frame |
| No orbit | Camera speed p90 39.5 px/s |

## Weakest points, as the judges saw them

| Area | What the judge saw | Where to work |
|---|---|---|
| Fine detail | Soft next to professional frames: caption-masked detail 0.28 on the street and 0.25 at night, blurry ground, trees and bowl edges | Less blur on far edges, more marks at two scales, some planes blank |
| Dark rooms | Top third pure black, table and bowls gone, 2-3 planes only, no line art in the darks, RMS 28.8 against 48.5 in professional night frames. Do not answer this by filling the dark. A dark place stays dark, so work on what the light does reach: the key, lit detail, line art and staging | Rig key and ink |
| Head sizes | About 160-170 px on wides and 435-470 px on close shots. The band is 230-422 px | Camera distance |
| Selection in bright places | The ground and the table cloth outshine the faces | `clothTone`, stage the subject against a shadow |
| Figure flaws | A dashed, jagged torso edge at night. Stepped cut-out marks in the curtain around the window at frame 295 | Look at those two in a still first |
| Arm sweeps | Only about 1 of 5 read as 8-14 frames, the rest as 3-6 frame pops. The numeric replay says sweeps do run 8-14 frames, so the fast start may be spending the travel too early. Nobody has reconciled the two | `limbCurve` in `world/acting.ts`, `references/animation.md` technique 1 |
| Body | Rigid torso with no curve, and only 1-2 of 16 census frames lean 10 degrees or more | Poses that lean, techniques 4 and 6 |
| Two-shots | About 2.9 head widths apart or more, not close and facing | Blocking and `facing` |
| The wave | Raises once, then holds for 40 frames. `wave_hi` wags only about 5% of a head | Bigger wag, closer shot |
| Night limbs | The far person's limbs nearly vanish as rendered | Technique 16, staging |
| Room shell | The starter reaches 56% of frames against 60%. Rooms are long for the lens | Shorter rooms, or a partition in `shot.build` |

## What the judges could not check

Picture: the lens by number, flow centre and layer split, row 6 against other films, caption clearance beyond the stills, and night props. Colour picks on rows 3 and 13 are a few hand-placed patches.

Animation: no measuring tool exists, so every row is by eye and pixel reads. A1's and A7's samples are small: one clear cause and reaction, about 5 gestures. Foot slip and stance could not be read from the sheets. Rate checks per 20 s and 30 s are thin on a 17 s film. Sweeps were read at tile scale on one case.

Neither judge heard audio, and determinism was not re-run.

## Seen on the test and left alone

- On the day wide, the far person is small and partly behind the dishes, so her point and her gesture read small at phone size.
- At night the far person is almost a silhouette with eyes, so her moves barely read and the near person carries the beat.
- The strips of acted words were opened from the first render. The second render only moved one camera by 2 cm.
- **The known jump at f348 in the full starter.** `check-smooth` on `out/final.mp4` of the shipped starter reports 1 jump at frame 348. It is not a new fault. The day-to-night dissolve ends at f346 (`NIGHT_FROM` is `W.malam - 20`, `D` 21), and Ani's freeze starts on `W.malam` (f345), so both bodies are held still. On f348, `W.malam + 3`, Budi's key in `acting.ts` changes his face in one frame from the laugh he carried out of the day to `confused`, with eyes open, and Ani's eyes change a little. That one face change is the only motion between two near-still frames: picture difference about 1.7 against about 0.2 and 0.5 either side, which passes the jump test's 2.5 times. Consecutive frames 346-349 show nothing else moving. It is harmless and left as shipped. Name it as this when it is flagged, and judge any other jump as new. It also shows the habit noted under Later footage, faces changing in one frame on strong beats, and Budi's laugh face carries through the dissolve and 2 frames past it into the night.

## Not done in the engine

| Area | State |
|---|---|
| Animation tools | `check-motion` replays the acting tracks for quiet runs, arcs, pops, lean and hips. `check-acting` and the `anim-` tools do not exist. Nothing checks the verb rule or the two-person rules automatically |
| One big mover in any 12 frames | Author's job. The engine does not enforce it |
| Two-shot staging | Author's job. The Starter's table two-shot still has its heads far apart |
| Word-keyed room event | Not done. No flame gust |
| Tasks with visible progress | Not done |
| Small movers | Cloth, hair and a carried lamp swing. Sleeves still move only with the arm, and puff sleeves do not squash |
| Contact answers | Star and dust only. No pebbles, no prop hop, no lasting mark. A dug hoe does not move soil |
| Dark-rig limbs | A thin lighter edge only |
| Silhouettes | Several mirrored poses fixed. `carry` and some others remain. `chin` still looks a little odd |
| Body sweeps | Only when an act asks for `snap` of 15 or more |
| Torso census | Last measured at 9% against a target of 12-25%, before a small increase in lean, and not re-measured |
| Walking | Stops at each mark. No continuous path through several marks |
| Shade outdoors | A figure in a house's shadow is not darkened automatically: `skyScale` by hand |
| Outdoor set | Street and palm garden. The street has one outdoor shot in the Starter. `src/sets/palms.ts` is a neutral copy of a set used in a full episode; the copy itself has only been rendered in `RigTest` |
| Outdoor picture | Against professional outdoor frames, saturation 0.72x, chroma 0.84x, fine detail 0.47x. These describe it, they are not targets |

## Earlier test stories

Both were built on older versions of this engine. What they found went in, was checked on the same frames, and was not re-judged.

A 14 s story in a non-kitchen room with people on their feet, judged at about 6.1 of 10:

| Finding | Now |
|---|---|
| Feet floated on the floor | A dark patch under each shoe, measured at 0.48 of the lit floor beside it |
| Figures brighter than the room under one torch | Figures take the cone and the reach, `pointReach` is 13, the air has a beam. Wall against costume measured 0.41 |
| Window bars across faces | The head takes one soft sample of the sun |
| Torch placed by hand, glowing disc | `handWorld` and the `torch` practical |
| Grey sky through a door | `skyDay` and a painted day sky |
| Broom head missing | The prop now reaches the floor line and stays in the canvas |
| Flat daylight | `skyFill`, lower `hemi` and `fill`, darker contact |
| One example set | A second set, `classroom.ts`, and neutral parts |

A 15 s story in a shop with a dusk beat and a neon night beat, judged at about 6.5. It failed because the bright beat was not really bright:

| Finding | Now |
|---|---|
| Dusk was a dark room with a hot window | `DUSK` rebuilt. Median 48 and near-black 0.14 on the shop, against 17 and 0.54 |
| The check for "bright against dark" was by eye | `check-beats`, by surface |
| One sign outside lit the ceiling | `OUTSIDE_SOURCE`, with the source just under the top of the opening |
| No flicker recipe, no flash limit | `flickerAt` and `check-flicker` |
| Sign painted into the sky | A `sign` practical, in 3D, on the rig's power |
| An arm pointing behind someone shrank to a stub | Keeps 85% of its reach |
| No poses for standing at a counter | `count`, `knock_up`, `knock_down`, `point_over`, a `notes` prop |
| A `node_modules` in the skill | Removed. `scripts/package-skill.mjs` |

An older 21 s sample scored about 6.9 on rows 1 to 15. It is a different film on a different engine, so it does not compare with the scores above.

## Unproven

- **Daylight.** `DAY_WINDOWS` was judged once, on the kitchen. Falloff there is 1.87 against a goal of at most 1.25, because a dark ceiling and a bright table pull it apart. A room with a dark ceiling does not meet the goal yet.
- **The lamp and moon rigs.** `OIL_LAMP` and its family, `BLACKOUT` and `MOON_ONLY` changed in the last picture pass and were looked at on stills. None of them was in the one test.
- **`DUSK` and `OUTSIDE_SOURCE`.** Measured on the shop and rendered on one test story, before the last picture pass. Neither has been re-judged or used on a real story, and `DUSK` has not been measured in a room with small windows.
- **Flicker.** The limit is an estimate from the file, not a certified flash test. Nobody who gets dizzy has watched one.
- **`BULB`.** In no film and with no measurements. Treat it as a starting value.
- **Outdoors.** `EXTERIOR_DAY` is measured on one street beat. `EXTERIOR_NIGHT` was looked at on one still and not measured. `EXTERIOR_DUSK` is a starting point. Of the moonlight family, four went through a full-length render, `EXTERIOR_BLAZE`, `EXTERIOR_FIRST_LIGHT` and `EXTERIOR_SHADE_DAY` were looked at on one still each, and `EXTERIOR_MOON` as written only in `RigTest`.
- **Walking.** Used on real episodes, and the look was approved in human review. Stepped frames showed foot plants holding. `run` is the least tested gait.
- **Voice pipeline.** `make-voice.mjs`, `record-take.mjs`, `cut-take.mjs` and `align-words.mjs` were adapted to this layout but not run here, so no credits were spent. Run `--check` first and read the output.
- **A full voiced story.** One voiced episode of about 86 s has been rendered on this engine. The template's own starter is silent and 17 s.
- **Comfort limits.** Every camera limit comes from measurement or judgement. None has been tested on a viewer. A dip, a pop or a whole-body sweep has not been tested on a viewer who gets dizzy either. The creator's own pilot review is the real test.
- **Rubric instruments.** Rows 10, 11, 15 and parts of 16 are judged by eye in this skill. The tools used for those numbers on a sample do not ship.
- **`handWorld` in motion.** Checked on still frames. No agent has watched a torch move through a pose change.
- **Later poses and features.** The poses and features under Hard cases in `references/acting.md` come from real productions. Here they are only known to compile. The Starter does not use them.
- **Phones.** The output tags are proven by ffprobe. How they look on real phones has not been tested.

When a fix proves itself, put it in the style and in these reference files, and update this page. Do not touch posted episodes.

## Faces

Twenty situation faces, the `feel` helper and same-feeling automatic faces were added after the scored test, in a short pass. The starter was re-acted with them and rendered once. They have not been scored on their own, and no agent has watched them in motion. Not done: skin that pales or flushes, real tears, and a tool that fails a reused face.
