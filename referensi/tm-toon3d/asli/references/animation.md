# Animation standard

This page says how good character animation has to be and how to judge it. `references/acting.md` says how to write it.

The numbers were measured frame by frame on professional vertical 2D cartoons, for technique only, never their characters, designs, gags or stories. "The reference" below means that private set. No reference frames ship with this skill and none should be added.

**The bar is 8.** A finished story scores a weighted total of at least 8 on this page and at least 8 on the picture rubric in `references/qa-and-judging.md`, with no row below 6. 8 is the bar for now, so the anchors for 9 and 10 are already written here. An 8 means a viewer comparing the two side by side would not call either one stronger on that row, style differences aside. The first test of this engine scored 6.65 (`references/known-gaps.md`), so the bar has not been reached. Techniques marked Later are not needed for an 8.

**The short version.** When a character acts was already right before this work: verbs landed on the word, head moves per second matched (0.92 against 0.87-0.99), and small moves took the right number of frames. How much and how was not. Only 1 of 4 narrated verbs read, because the others moved a hand 13-27% of a head diameter where the reference moves 120-330%. Bodies did not join in: 1 of 13 gestures moved four or more body parts, against 7 of 13. Every arm was a symmetric sine tween, 21% of the way after 30% of the time, against about 41% (37-48 across six sweeps). Faces sat on 1.8 drawings per shot, against about 2 to 4. A reaction could land before its cause. There was no big sink or pop on a stressed word, and the room never answered a contact. The direction is bigger, not more: keep the number of acts, and change their size, their spacing and what answers them.

Below, "before" means the engine before its animation pass. Those numbers show what the gap looked like. What the engine does now is in the scorecard and the techniques table.

## Terms

| Term | Meaning |
|---|---|
| HD | Head diameter in pixels: the widest horizontal span of the head on the first frame of a window. Sizes are given as % HD so they hold at any shot size |
| %W | Percent of frame width at 1080x1920 |
| Word frame | The first frame of the caption card plus 3 frames, because a card shows 3 frames before its word. On a card that joins a leading word to the verb, the rule gives the leading word and the verb starts up to 7 frames later, so take the verb's frame from `W` in `timing.ts` |
| Group | One of six body parts: head, torso, hips, lead arm, off arm, legs. A group moved if it went 3% HD or more, or 3 degrees or more, between the frame before a move starts and the frame after contact |
| Move start, contact | Start is the first frame where the moving part is 1% HD or more from its position on the frame before. Contact is the frame where it touches something or reaches its furthest point |
| Verb | A narrated word that names a physical action by a person on screen |
| Sweep | A hand or held prop moving 40% HD or more over 6 frames or more. A deliberate pop is a `snap` of 3 or less: the body in that time, the hands in 5 |
| Quiet run | Consecutive frames on one figure where nothing visibly changes. A change is a move of 1% HD or more, a head size change of 0.5% or more, a new face drawing, a blink, a lid or mouth change, or a pupil jump |
| Census | One frame per second through the film (every 30th frame from frame 15), keeping frames where head and torso are visible, leaving out dissolves and lying figures |
| Focus character | The person the shot is about: the one named on the caption, or the largest head if none is named |
| Snap | The number of frames a pose key takes |

## What the reference does, gap by gap

The ranking is a judgement. Neighbouring ranks could swap.

### 1. Narrated verbs too small to read

A verb must land on the word, and it must also show.

- Size, reference: a long tool worked along a wall, 217% HD across from frame 0 (153% from its fourth frame) and 329% HD down, on a head of 216 px. A hand making a long stroke, 118% HD net and about 150% along its path in 8 frames, on a head of 420 px. A raised hand, 142% HD in 8 frames (440 px on a 310 px head). A nod on a head verb, 17-20% HD.
- Size, before: carried box 18-20% HD, count loop 13% HD, knock 27% HD and hidden behind the counter at contact, point about 90-100% HD. One of four passed.
- Timing, reference: 8 of 9 verbs start within -3 to +6 frames of the word (raised hand +1, long stroke about -2 to +1, nod +2). The long tool shows the other pattern: it starts on frame 0 and its first contact lands 1 frame after its word.
- Timing, before: start -4, 0, -1 and about -6 frames from the word, contact within 2 frames of the word on all four. So they landed on the word rather than started on it, which is right and stays.

### 2. Only an arm acts

- 7 of 13 stepped gestures move 4 or more groups, 3 are arm plus head, 3 are one small part used as a comic beat. Before: 1, 3 and 9 of 13.
- Torso at least 10 degrees off vertical on 19 of 122 census frames (16%, plus or minus 10 points, by eye). Before: 3 of 46 (7%). Peaks reach torso 24 degrees and head 30.

### 3. Arms moved as a sine tween

This shows on every arm move in a film and is the plainest sign of a tween.

- Spacing, six sweeps measured per frame: progress at 10-90% of the time is about 9, 24, 41, 56, 69, 79, 87, 94, 98%, and sweep by sweep 37-48% at 30% of the time (median 40). Peak speed falls in the first 40% of the move on every one. Two strokes of a tool against a surface are excluded because they are not arm gestures: the approach into first contact runs slow-in, 17% at 30% of the time, and the long stroke is a bell, 27%.
- Before: a symmetric bell, 21% at 30% of the time, peak mid-move.
- Length: 8 frames at 142-150% HD, 10 at 72%, 13 at 147-158%, and nothing between 4 and 7 frames in eight gestures. Travel does not predict length. Before: 117% HD in 9, 102% in 7, 70% in 5, 57% in 5. At 11-15% HD per frame that was inside the reference's 7-18%, so the gap was spacing and short sweeps.
- Settle: 2 of 5 sweeps fall back about 6.5% of the travel over 5-6 frames with the arm still up (12.7 px of 195, 29 px of 440). The rest hold where they arrive.

### 4. Faces stayed on one drawing

- 14 character-shots hold 2 to 7 distinct face drawings, mean 4.0 in a mean 2.4 s (1.7 per second). The windows were picked where runs existed and the count appears to include blink states, so read it as high: a spot check at four fixed times found 2 to 4 per shot. Peak: 3 distinct faces in 21 frames.
- Before: mean 1.8, about 0.8 per second, one face for 2.5 s at a stretch.
- Range: one-sided eyes held 27 frames, stacked marks.

### 5. No big accents on the words

- One dip and pop measured: head down 165-170 px (44-45% HD on a 378 px head) in 5 frames (about 28, 50, 50, 30, 7 px), hold 3, up 283-294 px at the face and 305-318 px at the hairline (75-84% HD, call it 80%) in 3 frames (about 68, 156, 60 px), hold 4, down 147-166 px in 4. The feet are not planted on the pop: the hem barely moves on the dip (4-8 px) but rises 78-82 px (21% HD) for the pop while the ground shadow stays on the floor, so the pop is a small hop plus a stretch.
- Hits: 0.58 and 0.68 per second of head time on two sources, 1 in 41 s on a third. Median head lift 5.2% HD, and 69% bounce 5% HD or more.
- Named nod: 17% HD down in 6 frames (72 px on a 433 px head), a 6-frame hold at the bottom, 8 up (86 px, 20% HD), with about 7 degrees of rotation, from 3 to 10.
- Eye-line tilt: median 5 degrees, 6 of 12 heads at 7 or more. Before: median 1.6.

### 6. Two people did not play off each other

- Cause to reaction: 3 frames or fewer on a startle, 8 on a deadpan blink. Before: a recoil started 1 to 4 frames ahead of the fist that caused it.
- Foil: one person performs 7 poses in 112 frames while the other changes only lids and a small prop. Big moves alternate.
- Two-shot spacing, head centre to head centre: 1.05-1.5 head widths (mean 1.3, 5 cases). Before: 2.4 to 2.8 with a counter between them.

### 7. Silhouettes hide the hands

- A hand or held prop breaks the torso outline on 66 of 122 census frames (54%, plus or minus 10 points, by eye). Before: 12 of 46 (26%), with a box covering both arms for 75 frames.
- Mirrored arms in 2 of 9 readable runs. Before: 17 of 44 body poses were mirror-symmetric.
- In dark rigs, ink limbs vanish against a dark wall.

### 8. The room never answers

Contact shows. A surface takes a mark on its contact frame and keeps it for at least 54 frames. Debris bursts on the frames right after a 9-frame swing lands. A falling figure gets dust for 28 frames and a loose item on its own 33-frame arc. A flame bends once on the line: 1 frame in, 8 held, 2 out, peak lean about 50-55 degrees. Before: no contact answers at all.

### 9. Head and hand locked together

Six arm gestures against the head: head still in 3 (moving at most 2.3% HD), head first by 5 frames in 1, head after by 4-5 frames in 1, together in 1. Before: the head started 1 frame after the hands on every key and moved on every key. Anticipation belongs only on whole-body launches: it appears on 1 of 8 arm gestures, 2 of 7 whole-body gestures and 3 of 16 larger head moves.

### 10. Holds have no job

Arms rest 16 to 82 or more frames after a gesture while the face performs. A 36-frame held shot changes only one small prop. A fully dead run measured 10 frames. Long holds run a task with visible progress, a 15-16 frame loop for about 200 frames.

### 11. Eyes and mouths

Blinks are 3 frames at 0.5-1.8 per second. Pupils jump to a named target across a blink. Mouth holds on on-screen speech are 41, 21, 18, 13 and 8% for holds of 1, 2, 3, 4 and 6-7 frames. Before: forced blinks collided with gaps of 4, 5 and 6 frames, and 33 of 39 text mouth holds were exactly 2 frames.

### 12. Walking

An 11-frame step, a cycle of 21.5-22 frames, stance about 64% of the step, head bob 21-22% HD, foot slip under 2 px per frame against a ground speed of 10-16.

### What was already right, so leave it alone

Verb timing through `landOn`. Pose changes per second (1.5-2.5, reference 0.5-4). Head moves per second. Small move lengths (2-5% HD median 6 frames, 5-10% 7, 10-25% 14 or 15). Head hit shape (peak width +7.0 against +7.4%). The 3-frame blink, and face swaps hidden by blinks. Head speed in holds (median 0.09% HD per frame). Exact loops.

The reference shows no breathing, no cloth physics and no drift in a hold. **This style overrules that on purpose**, after watching it and calling it stiff, so the engine now has them. See The stiffness pass below. "Never idle" is still met first by jobs and by acting on the words. Do not answer stiffness with a loop that runs regardless of the moment.

## The stiffness pass

The goal is motion that is not stiff, and independent judges stepped real footage frame by frame. A numeric replay of the acting tracks found the hand-path number, which `node scripts/check-motion.mjs` still reports. The other rows came from the code and from stepped frames:

| What was wrong | Before | After |
|---|---|---|
| Hand paths, arc as a share of travel, median | 0.7%: dead straight | 12-17% on big sweeps |
| Body between poses | Stopped dead | Last 10% of every move creeps in over the hold |
| Knees when the hips drop | Never bent, because leg length was computed from the current distance | Leg keeps its standing length, so a knee can bend. A dip of about 16 rig px barely shows: a real crouch needs a bigger `rootY` |
| Hem and hair | Offset by a 3-frame delta, no swing back | A spring, with overshoot and settle, plus wind |
| Lantern | Glued under the hand | A pendulum on the hand, with gait and wind |
| A frightened person holding still | About 1 px of breath | Head, shoulders and chest breathe hard, hands shake |
| Leaves and grass | Frozen | Tips sway after the stem, leaflets flutter, gusts come and go |

Judges flag these first on any story, and the engine cannot solve them for you: bodies that do not answer the head (a hit with a lift now reaches the chest and hips, and you still choose hits), poses with no direction (pick a pose that says what it wants, such as `shove`), hands that land on the wrong place (check a crop), and a fist closed on air (stage people close enough to touch). The last two were still weak on the approved footage. See Later footage in `references/known-gaps.md`.

**How it works, all as pure functions of the frame.** A spring or pendulum is integrated over the last 40-60 frames each time, starting from rest, so any frame renders alone.

- `arcDelay`: a hand's second axis starts a few frames late. Going out from the body the hand moves sideways first, coming back it lifts or drops first, so the path bows outward round the shoulder. Only on a move with `snap` 6 or more that travels at least a quarter of a head. Anything shorter or an overlay goes straight, so a straight fast move is not a bug.
- `ACT.creep`: the last 10% of a move eases in across the hold, at most 72 frames. A move that has a settle is left alone.
- `ACT.handMinSnap`: on a pose move a hand never takes fewer than 5 frames, even when the body snaps in 3. So the body leads and the hands follow. Overlay tracks keep their own timing.
- `trailX` and `trailY`: the spring on the neck that drives hems and hair. Sleeves move only with the arm. `ACT.trailOmega`, `ACT.trailDamp`.
- `setWind(px)`: wind on cloth and hair. Off by default. A story set outdoors calls it once, in its `index.ts`. 12 suits a night breeze.
- `lampSwing`: the pendulum for a carried `petromaks`.
- `hitShoulder`, `hitHip`: a hit with a lift also lifts the shoulders and drops the hips a little. A pure-squash hit, about 30% of automatic hits, moves only the head.
- Breath is mood-driven. Moods in `FEARFUL` breathe faster and bigger, and moods in `SHAKING` also shake the hands. Everything eases in with the face.
- `velL`, `velR`: a free hand trails its forearm when it moves.
- `yawShown`: shoulders turn a little with the head, capped so an arm never swaps from front to behind.

**A held stillness can still be the point.** A freeze on a beat of dread is a choice. `check-motion` will list it as a quiet run, and that is fine if you can name the reason.

**Do not use sampled motion blur on figures.** It was tried at 4 samples per frame and read as stacked copies: a tool became a fan of handles, fingers doubled and eyes smeared. Judges flagged it on every fast frame. Clean in-betweens read smoother.

## Scorecard

"Target" is the 8 line. "Last" is the one judge's score on the first test of this engine, by eye. Windows are defined under Judging. Weights sum to 26. An N/A row drops out of both the numerator and the denominator.

| ID | Criterion | Wt | Reference | Target (the 8 line) | The engine now | Last | Measured by |
|---|---|---|---|---|---|---|---|
| A1 | Narrated verbs read | 3 | 8 of 9 start within -3 to +6 frames of the word. Hand or prop 120-330% HD, contact in plain sight. Head verb 17-20% HD | 80% of verbs pass. A verb passes if it starts -3 to +6 frames from the word frame or its contact lands within 3 frames of it, the moving end travels at least 60% HD and at least 5 %W (a head verb 15% HD, a body verb 10 degrees of torso, a leg verb 30% HD at the foot), and at contact the end is in frame, above the table line and readable as rendered, with no gamma lift and no brighter rig. At least one verb of 100% HD or more per 15 s | `landOn` puts contact on the word. Big verbs re-posed. No check of a verb's size exists. The wave wags only about 5% HD | 7 | Windows V, start and contact on native crops |
| A2 | Whole body and line of action | 3 | 7 of 13 gestures move 4 groups or more. Torso 10 degrees or more on 16% of census frames. Peaks of 24 degrees | At least 45% of gestures move 4 groups or more. Census: torso 10 degrees or more on 12-25% of frames, not more. At least one lean of 15 degrees or more per 20 s | Big reaches take the body and bend a spine: 67% of sweeps move 4 groups by numeric replay. Census last measured at 9%, before a small increase, and not re-measured | 6 | Windows G and census, with a protractor line from hip centre to neck base |
| A3 | Arm sweeps: spacing, length, settle | 3 | 37-48% of the path at 30% of the time. Peak in the first 40%. 8 frames at 142-150% HD, 10 at 72%, 13 at 147-158%. 2 of 5 settle about 6.5% over 5-6 frames | On at least 80% of sweeps: 35-55% of the path done at 30% of the time, and length 8-14 frames. At least a third of sweeps of 8 frames or more fall back 5-9% of the travel over 4-6 frames with the arm still up. Pops of 3 frames or fewer are excluded | By numeric replay, 43-53% at 30% of the time, length 8-14 frames from the travel, settle 6-10% over 4-6 frames. The judge, reading stepped frames, saw most sweeps as 3-6 frame pops, because the fast start spends most of the travel early. Nobody has reconciled the two | 6 | Hand positions at 0, 30% and 100% of the frames on native crops |
| A4 | Who leads and how moves start | 2 | Head still on 3 of 6 arm gestures, first or after by 4-5 frames on 2. Anticipation on 1 of 8 arm gestures | Head under 3% HD on at least 40% of arm-only gestures. On at least 1 in 3 gestures the head starts 3 frames or more from the hand. No counter-move over 10% of travel on arm gestures. Every launch (whole body 60% HD or more in 6 frames or fewer) has a preparation, a dip or a plant, 3-8 frames before. At least one body sweep of 13 frames or more per 30 s | `headShare`, `headDelay` and `antic` per act. Who leads varies by default | 6 | Windows G |
| A5 | Accents on stress | 2 | Hits 0.58-0.68 per second. Lift 5.2% HD median. One dip and pop of 44% and about 80% HD. Named nod 17-20% HD with a 6-frame hold. Tilt median 5 degrees | Hits at least 0.4 per second of focus head time. At least 50% of hits lift 4% HD or more. At least one dip or pop of 30% HD or more per 20 s, feet fixed within 2 px or leaving the floor together in one clear hop with the shadow staying down, and head clear of the caption. Every named nod 15% HD or more with a 4-6 frame hold at the bottom and 6 degrees or more of rotation. Median eye-line tilt 4 degrees or more, a third at 7 or more | Hit lift, automatic hits on gesture arrivals, `dip`, `jump`, named nods, resting tilt | 7 | Windows V and F |
| A6 | Faces | 3 | 2 to 7 drawings per character-shot (spot check 2 to 4). Peak 3 faces in 21 frames. One-sided eyes, stacked marks | A focus character on screen 2 s or more shows at least 3 distinct face drawings on 70% of shots. Listeners at least 2. At least one burst of 3 or more drawings in under 1 s per 15 s. At least one one-sided face or a mark other than sweat per 20 s | Faces change drawing every 20-34 frames without being asked. 22 moods, marks for vein, drops and ring | 8 | Windows F, faces stepped every 2 frames. Blink frames and speech shapes do not count |
| A7 | Two people | 2 | Reaction within 3 frames on a startle, 8 on a deadpan. One performs while the other holds. Spacing 1.05-1.5 head widths | No reaction ahead of its cause, ever. Startle +1 to +3 frames, look or turn +4 to +9, blink-only +6 to +10. Within any 12 frames at most one person makes a big move (hand travel over 40% HD). On 60% of two-shots head centres are 1.7 head widths apart or closer and bodies face each other | `react()` keeps an answer behind its cause. The one big mover rule and two-shot spacing are the author's job. The Starter's two-shot sits about 2.9 head widths apart | 6 | Windows T. Lag runs from the cause's contact to the reaction's first moving frame. `check-shots frames` for spacing |
| A8 | Silhouette and readable hands | 2 | A hand or prop breaks the torso outline on 54% of census frames. Mirrored arms in 2 of 9 runs | At least 45% of census frames. On 70% of poses held 12 frames or more, the lead hand or prop sits at least 25% HD outside the torso with air between arm and body. At most 25% of held poses have mirrored arms. Limbs readable as rendered in every rig, from the limb edge and staging, never from brightening the room | Several mirrored poses fixed, `carry` and some others remain. A thin lighter edge on limbs for the dark. Limbs still nearly vanish in the night beats | 6 | Census and windows H |
| A9 | Holds with a job | 2 | Arms rest 16-82+ frames while the face performs. A 36-frame hold changes only a small prop. Dead run 10 frames. A task loop with progress | Longest quiet run on the focus figure 14 frames or fewer. Every hold of 45 frames or more on a focus figure has a job: a task loop with visible progress, a scheduled accent, or a small scripted mover. At least one task with visible progress per 30 s. A figure on screen that is not the focus changes something at least once per 45 frames | Scheduled hand accents in holds, every 40-66 frames. Longest quiet run 17 frames by replay. No task shows progress | 7 | Windows H. The judge confirms the job can be seen |
| A10 | The world answers | 2 | Contact changes the set on or within 2 frames, and the mark stays. A flame bends once on the line. Dust and debris on falls | At least 70% of contact verbs (hit, knock, drop, land, slam, throw) get a visible answer within 2 frames. At least one change that stays to the end of the shot, or one word-keyed room event, per 20 s | A star on a knock, dust on a landing. No lasting mark, no prop hop, no flame gust | 7 | Windows V. Step contact to contact +2 |
| A11 | Eyes and mouths | 1 | 3-frame blink, 0.5-1.8 per second. Pupils jump to named targets. Mouth holds 41/21/18/13/8% | No two blinks closer than 8 frames, except a deliberate double at 6. Each focus shot of 2 s or more has a named look or eyes key. At least once per 20 s the focus character's pupils jump to a named target across a blink. Where someone speaks on screen: holds within 10 points of 40/20/20/15/5 for 1/2/3/4/6 frames, with a 1-2 frame line at word boundaries | Blink spacing and eye jumps across a blink are built. Text mouths give vowels more time and nothing more | 7 | Windows F and S |
| A12 | Walking (N/A if nobody walks) | 1 | Cycle 21.5-22 frames, stance 64% of the step, bob 22% HD, slip under 2 px per frame | Cycle 20-24 frames. Stance 60-70%. Bob 18-24% HD. Slip 2 px per frame or less on consecutive frames | `world/walk.ts`: cycle 22, stance 14 of 22, bob 20% HD, slip 0 by construction | 7 | Windows W |

**Rate checks need a long enough sample.** Checks written "per 15 s", "per 20 s" or "per 30 s" require at least that much film. Below that, mark that check N/A and say so.

## Tools

**Only `check-motion` measures any of these rows, and only from the acting tracks.** It reports quiet runs, hand arcs, pops, torso lean and hip movement. Its quiet run is not the Quiet run defined above: it counts frames where no hand, hip or head moves 0.4% HD, and ignores faces and blinks. Its pop is a hand moving over 25% HD in one frame. Use it to find places to look, and do not score A9 from it. Everything else is judged by stepping frames, using the recipes under Judging, and a report says so. The frame trackers used for the numbers on this page were one-off and do not ship. `check-text-clear`, `check-shots frames` and `check-smooth` exist and cover the gates and A7's spacing.

These are the tools worth building, none of which needs a new package, because `check-shots` already bundles stories for Node. When one exists, a row it covers cannot pass on the judge's eye alone, and if the frames and the tool disagree, the frames win and the tool is reported as broken.

| Tool | What it would do | Rows |
|---|---|---|
| `check-acting verbs` | Compile the story's acts through `compileActor` and `perform`. For each verb, print word offset, travel, end point against table line and frame | A1 |
| `check-acting groups` | Per pose key, the groups that move 3% HD or more, and the lean | A2 |
| `check-acting spacing` | Per hand key, travel, snap, per-frame steps, progress at 30% of the time, settle | A3 |
| `check-acting timing` | Head travel during hand keys, head onset against hand onset, launches and their preparation, body sweeps | A4 |
| `check-acting accents` | Hits per focus second, lift, dip sizes, nod shapes, tilt distribution | A5 |
| `check-acting faces` | Distinct mood keys per person per shot, bursts, one-sided faces | A6 |
| `check-acting pairs` | Reaction minus cause, big moves within 12 frames across actors | A7 |
| `check-acting silhouette` | Hand points against the torso on held keys, mirrored arms | A8 |
| `check-acting holds` | Quiet runs per on-screen figure, a job on holds of 45 frames or more | A9 |
| `check-acting contact` | For each contact verb, an answering key within 2 frames | A10 |
| `check-acting eyes` | Blink gaps, named looks per focus shot, mouth hold histogram | A11 |
| `check-acting walk` | Cycle, stance, bob | A12 |
| `anim-sheet` | Numbered consecutive-frame sheets for a window, native crops with a 100 px grid, a grey difference image of two frames | All |
| `anim-track` | Tracks a box on an MP4, removes the camera with background boxes, prints steps in % HD and progress at 30% of the time | A3, A4, A5 |
| `anim-holds` | Changed pixels in a figure box per frame with the camera removed, longest quiet run on pixels | A9 |
| `anim-foot` | Foot slip against the ground on consecutive frames | A12 |

What a tool could decide, and what a judge always must:

| Row | A tool could decide | A judge must decide |
|---|---|---|
| A1 | Word offset, travel, whether the end point is above the table line and inside the frame | Whether the action shown is the action named. Whether the contact can be seen as rendered |
| A2 | Groups per key, lean per key | Census share |
| A3, A4, A12 | Everything | Nothing, once the tool exists |
| A5 | Hit rate, lift, dip size and feet, nod shape, tilt | That a named nod is the one named |
| A6 | Mood keys per person per shot | Whether the drawings really differ on screen |
| A7 | Reaction minus cause, simultaneous big moves, spacing | That the bodies face each other |
| A8 | Hand against torso on held keys, mirrored arms | Census share. Limbs readable in the dark |
| A9 | Quiet runs, a job on long holds | That the job shows on screen |
| A10 | That a response key exists | That the response shows |
| A11 | Blink gaps, named looks, mouth histogram | An eye jump across a blink |

## Techniques for this rig

Everything is a pure function of the frame number: `random(seed)` from Remotion, never `Math.random` or a clock. **Impact** runs 1 to 5 and is an estimate. Rank is value for cost, with dependencies first. **Status** is the engine as it stands. "Author" means it is left to the person writing the story's acts.

| # | Technique | How, in this rig | Row | Impact | Status |
|---|---|---|---|---|---|
| 1 | A limb curve for hands | `limbCurve` in `world/acting.ts`, `1 - (1 - u^1.15)^2.15` on hand sweeps, 46% at 30% of the time. Exponents 1.3 and 2.25 fit the six measured sweeps to RMS 1.3% and give 41%, spacing a 10-frame move as 11, 15, 15, 15, 13, 11, 9, 6, 4, 1%. Worth trying if sweeps read as pops | A3 | 5 | Built |
| 2 | Hand length | The measured length is chosen by the gesture, 8 for a quick raise or point and 10-13 for a slower reach. The engine takes it from travel instead: `sweepBase + sweepPerHD x travel`, clamped 6-14, so 40% HD takes 8 frames and 160% takes 14. A `landOn` sweep starts 3 frames before its word | A3 | 4 | Built from travel. By gesture is open |
| 3 | Big verb rule and re-poses | The working end travels 60% HD or more and ends above the table line. `carry_up`, `count`, `knock_up` and `knock_down` are re-posed. Nothing checks a verb automatically | A1 | 5 | Partly |
| 4 | Body follows big moves | A hand reaching out 60% HD or more, or an act marked `big`, adds root shift, lean, spine, shoulder and head. The off arm goes 20% the other way, a frame late. Small comic gestures stay out | A2 | 5 | Built |
| 5 | Head share and head delay per act | `headShare`, default 0.25 on a calm arm gesture, and `headDelay` from -5 to +5 frames | A4 | 4 | Built |
| 6 | A spine | Channel `bow`, in rig px of sideways bend at neck height. Action poses lean 0.25-0.45 rad with bow 20-40 px, calm poses under 0.08 | A2 | 4 | Built |
| 7 | Reaction offsets | `react(cause, act, lag)`: +1 to +3 for a startle, +4 to +9 for a look or a turn, +6 to +10 for a blink, none for a deadpan foil. Nothing yet fails a reaction ahead of its cause if `react` was not used | A7 | 4 | Built, no lint |
| 8 | More faces | `burst` with per-mood steps, `flutter`, moods `side_eye`, `squint`, `one_open`, `one_open_r`, marks for vein, drops and ring. Author 3 faces per focus shot | A6 | 4 | Built |
| 9 | Dip and pop | Overlay pose `dip`: 121 rig px down in 5 frames, hold 3, up to about 105 past rest in 3, hold 4, back in 4, feet planted. `jump` is the version that leaves the floor. Once or twice a film, on the biggest word, never two within 3 s for one person. Check the head clears the caption | A5 | 4 | Built |
| 10 | Settle after arrival | On arm sweeps of 8 frames or more: past the end by 7-12% of the travel in the curve, back over 4-6 frames. Heads and bodies stay at 0 | A3 | 3 | Built |
| 11 | Hit lift and hit count | `ACT.hitLift` in % HD times strength: 0, -1.5, -4, -5, -4, -2.5, -0.5, +1, +2, +2, +1, 0. About 30% of hits stay pure squash. Land on gesture arrivals or stressed words | A5 | 3 | Built |
| 12 | Silhouette passes | Re-pose mirrored poses so hands differ by 60 px or more in y. Carry a box at one hip or at shoulder height, never covering both arms | A8 | 3 | Partly. `carry` and others remain |
| 13 | Two-shot staging | Head centres 1.2-1.6 head widths apart, overlap allowed, bodies turned to each other with `facing`. Check text clearance on every shot, since closer figures crowd the caption | A7 | 3 | Author. Not done in the Starter |
| 14 | Contact answers | Dust (6-10 puffs, 28 frames), pebbles (8-12 dots, 16 frames), an impact star and a 3 px hop of the nearest prop over 3 frames, all with velocities from `random(seed + kind)`. Cue on hop, recoil and knock contact | A10 | 3 | Partly: `fx` star and dust |
| 15 | A word-keyed room event | `gustAt(frame, [[at, hold, power]])` beside `flickerAt`: 1 frame in, 8-9 held, 2 out. A flame drops its idle lean, then leans about 0.7 rad and shrinks 25% with the gust. Drive steam and curtain sway from the same gust. The rig stays the same rig | A10 | 3 | Not done |
| 16 | Dark-rig limbs | A 3 px lighter edge on limbs from the rig's ink, and the last 20% of the forearm in the shirt-side colour. The room stays dark, only the outline reads | A8 | 2 | Partly: edge only |
| 17 | Named nods that rotate | `nod` of 0.6 or more: about 52 rig px down over 6 frames, a hold, back up by 20, rotating | A5 | 2 | Built |
| 18 | Head tilt habit | A resting tilt of 3-6 degrees per person, and tilt acts of 8-12 degrees | A5 | 2 | Built |
| 19 | Tasks with progress | A progress value `floor((frame - key) / loop)` that drives a prop (notes left, food level, a swept pile). Run loop phase from the film's clock so dissolves do not restart it | A9, A10 | 2 | Not done |
| 20 | One small mover per character | Hem and hair on a spring (row 35), a carried lamp (row 39), or a scripted finger tap | A9 | 2 | Partly: spring and finger taps built, no strap or strand |
| 21 | Anticipation for launches only | `antic` on an act, for standing, jumping or a pop: at most 55% of the action, 3-8 frames before. Off by default | A4 | 2 | Built |
| 22 | Body sweeps | One long reposition of 13-29 frames roughly every 30 s, with a body curve. Length `clamp(round(3.3 x sqrt(travel % HD)), 3, 30)` | A4 | 1 | Author: an act with `snap` of 15 or more |
| 23 | Blink cleanup and aimed eyes | No forced blink within 8 frames of the last, except a double at 6. Saccades biased to the look target. Eye jumps land across a blink about two times in three | A11 | 2 | Built |
| 24 | Speech holds | Vowels about 1.8 times a consonant's share, the stressed vowel held 3-6 frames, consonants as 1-frame transitions, a 1-2 frame line at word boundaries from `words.json` | A11 | 2 | Partly: vowel weight only |
| 25 | A real walk | `world/walk.ts`, wired through `Scene.tsx` and `people.ts` | A12 | 3 | Built. Stops at each mark |
| 26 | Trapezoid body curve | A flat-cruise curve for non-hand channels at snap 6 or more. The evidence for it was not like for like, so test on one shot first | A4 | 1 | Later |
| 27 | Whip turns | A `look` with `whip: true` for a turn of 0.8 or more: 2 frames with no face, the head jumps, a blink opens on the new drawing, +4% head for 2 frames | A6, A4 | 2 | Later |
| 28 | Lasting contact marks | A `mark` decal in `shot.build`, visible and growing from its contact frame | A10 | 2 | Later, for a 9 |
| 29 | Flying secondaries | A loose prop on a ballistic arc of about 33 frames, drawn separately. Use something the story already has | A10 | 1 | Later |
| 30 | Hand budget | A palm and real fingers on every hand. A hand gripping a tool shows only the fingers closed over it | A8 | 2 | Built, the creator's decision |
| 31 | Shadow performs the verb | A shape-true shadow updated per frame that does the verb too | A1, for a 10 | 2 | Later |
| 32 | A foot catches the weight | One step or pivot on a big whole-body verb | A2, for a 10 | 2 | Later |
| 33 | Curved hand paths | `arcDelay` in `world/acting.ts` | A3 | 5 | Built |
| 34 | Moving holds | `ACT.creep` | A9 | 5 | Built |
| 35 | Cloth and hair spring, wind | `trailX`, `setWind` | A9 | 4 | Built |
| 36 | Knees that bend, hem that follows the hips | Leg length from the standing pose. `HEM_FOLLOW` 0.55 | A2 | 4 | Built |
| 37 | Hits taken by the chest | `ACT.hitShoulder`, `ACT.hitHip` | A2, A5 | 3 | Built |
| 38 | Fear in the body | Mood-driven breath, hand tremble | A9 | 3 | Built |
| 39 | Pendulum on a carried lamp | `lampSwing` | A9, A10 | 3 | Built |
| 40 | Wrist trails the forearm | `velL`, `velR` | A3 | 2 | Built |
| 41 | Leaves and grass in the wind | `aSway` and `leafWind` on a set | Picture row 16 | 3 | Built |

**The three fixes the last judge said are worth most.** Give sweeps 8-14 frames that read as such, with a settle, and make a wave really wag. Add a torso curve and more leaning moments, with preparation on a recoil. Stage two-shots closer and keep limbs readable in night rigs.

## Judging

The judge gets the film as an MP4 or PNG run at 1080x1920, with its captions, and no build notes: a judge scores what is in the frame. Give it to a fresh agent if you can.

### Scale and total

| Score | Means |
|---|---|
| 10 | Better than the reference in a way the reference does not attempt, with the target met |
| 8 | A viewer comparing side by side would not call either stronger on this row, style differences aside, and the target is met |
| 6 | Clearly on the way: the effect is visible but smaller than in the reference, or on some shots only |
| 4 | Barely there |
| 2 | Absent |

A 7 or 9 sits between. A row with a measured number cannot score above 7 if the number misses the 8 line, however good it looks. When a count falls on a boundary by 1 frame or 5 px, take the lower score. Where a percentage meets a small count, round the needed count up: 80% of 4 verbs means all 4. A check whose window type is absent from the film is N/A, and say so.

**Total** is the sum of weight times score, divided by the sum of the weights of the rows scored. **The bar is a total of at least 8 with no row below 6.** "Beats the reference" means a total of at least 9 with at least three rows at 10, and is not the goal yet.

### Gates

A failed gate fails the film whatever its scores are.

| Gate | Pass |
|---|---|
| Small camera moves | No orbit, and the camera gates in `references/qa-and-judging.md` hold. Accents move characters, never the camera. No screen shake on impacts |
| No hard cuts | Every picture change is a dissolve |
| Acting on the words | Pick three narrated verbs. The named character does the action on the word |
| Text never covers a character | No word box plus 16 px touches a character in any frame, including during a dip, a pop, a lean or a two-shot moved closer. `check-text-clear` |
| Never idle, never busy | Head moves per second stay 0.7 to 1.5. No loop that runs regardless of the moment. The engine's moving holds, breath that follows a frightened mood, and cloth and hair in the wind are part of the style and do not fail this gate. A character always has a reason to move, nobody on screen is idle, a hold has a job and a listener keeps changing something |
| Light follows the story | A dark place stays dark. Readability comes from staging and the limb edge, not from a brighter rig |
| Nothing copied | No character, design, gag or story element of anyone else's. Technique only |
| Deterministic | Two stills of the same frame are identical. Everything derives from the frame number |
| Local hints stay subtle | At most one or two readable hints per shot |

### Step through it

No agent can watch video play, so all motion is judged by stepping consecutive frames.

**Step 1. Pull a census and list the windows, by rule.** One frame per second as a contact sheet at 180 px wide: the recipe in step 2 with `select='not(mod(n-15\,30))'` in place of its `between`, and `scale=180` in place of `scale=240`. Read the captions, list every verb, and mark who is on screen. Then fix these windows, in film order, so that two judges open the same frames.

| Window | Which | Frames |
|---|---|---|
| V | The first 6 verbs, or all if fewer | Word frame -14 to +16 |
| G | The verbs in V, then further hand moves of 40% HD or more found by stepping every 3rd frame, up to 13 gestures | The gesture's start -4 to contact +8 |
| T | The first 2 shots with two people and an event between them | Cause -10 to +20 |
| F | Up to the first 6 shots of 2 s or more with a focus character | The whole shot, every 2nd frame, cropped so the head is at least 120 px wide in a tile |
| H | The 2 longest runs on the focus figure with no group moving 3% HD | The run plus 4 frames each side |
| S | The first on-screen speech of 1 s or more | Every frame |
| W | The first walk of 1 s or more | Every frame |

A window whose camera moves more than 2 px per frame is dropped and the next one by rule is used, and the judge notes that. To check, pick a background point on the sheet. Motion the background shares is subtracted before anything is measured.

**Step 2. Build numbered sheets.** Frame numbers are burned in before `select`, so they are the film's own numbers. `A` and `B` are the first and last frame of the window.

```bash
ffmpeg -v error -y -i out/final.mp4 -frames:v 1 -vf "scale=240:-2:flags=lanczos,drawtext=fontfile='C\:/Windows/Fonts/arialbd.ttf':text='%{n}':x=3:y=3:fontsize=36:fontcolor=yellow:box=1:boxcolor=black@0.7,select='between(n\,A\,B)',tile=8x4:padding=2:color=white" out/sheet.png
```

Use tiles at least 240 px wide for V and G, and crop to the figure when heads are small. The font path is the Windows one. On a Mac use `fontfile='/System/Library/Fonts/Supplemental/Arial Bold.ttf'`. On another system name a font that exists there. A sheet holds 32 tiles, so a longer window needs a bigger `tile=` or a second sheet.

**Step 3. Read numbers on native crops.** For each move, open the start frame and the contact frame at native size with a 100 px grid, and read positions to about 5 px. Compute travel in % HD, using HD from the first frame of the window.

```bash
ffmpeg -v error -y -i out/final.mp4 -vf "select='eq(n\,A)',drawgrid=w=100:h=100:t=1:c=white@0.5" -frames:v 1 out/grid.png
```

For which groups moved, make a difference image of the start and contact frames. A group that shows a thick ghost moved. Check any borderline group on the native crops against 3% HD.

```bash
ffmpeg -v error -y -i out/final.mp4 -vf "select='eq(n\,A)+eq(n\,B)',format=gray,tblend=all_mode=difference" -fps_mode passthrough -frames:v 1 out/diff.png
```

**Step 4. Fill one table per window** with word frame, start, contact, travel in % HD, visible at contact, and groups moved. For A7 add the cause frame and the reaction frame. Judge the frames as rendered, with no gamma lift and no brightness change. A hand that cannot be seen that way is not visible. This is a rule for how the judge looks, not a brightness target for the film: a dark place stays dark, and a limb there reads from its edge and the staging.

**Step 5. Use the tools if they exist,** and write their number beside the row.

**Step 6. Compare like with like,** a close-up with a close-up, a two-shot with a two-shot, against the numbers on this page. To track change over time, use your own earlier approved film beside the new one.

**Step 7. Score each row** using the anchors, with a whole number from 1 to 10. Write one sentence per row naming the frames you judged and what you saw. Mark a row N/A only if the film cannot show it, for example A12 with nobody walking or A7 with no two-shot.

**Step 8. Report** the rows, the gates, the weighted total, and the three fixes that would raise the total most. Fixes go into the style and the skill, never into a posted episode.

**Worked example, A1 and A7: a knock on a counter, word frame 287.** Sheet of frames 279-302. The fist is at its top from 283 to 285, starts down at 286 and lands at 288, so the start is -1 from the word and the timing passes. On native crops the fist travels about 57 px on a 212 px head, 27% HD, which is under 60% HD. At 287-288 the counter edge hides it. The verb fails on size and on visibility. For A7, the other person's face changes at 284 and her recoil starts at 285, before the fist has started down, so the reaction is ahead of its cause and the window fails.

### Anchors

The numbers in the 8 column are the Target column of the scorecard.

| ID | Criterion | Wt | A 6 | An 8 (the bar now) | A 9 | A 10 |
|---|---|---|---|---|---|---|
| A1 | Narrated verbs read | 3 | 50-79% of verbs pass, or sizes pass but the contact is hidden on one verb in three | 80% of verbs pass, one verb of 100% HD or more per 15 s | 100% pass, median travel 100% HD or more, and contact within 1 frame of the word on 80% | The 9, and a shape-true cast shadow performs the verb on the same frames |
| A2 | Whole body and line of action | 3 | 25-44% of gestures move 4 groups. Census 8-11%. Bodies respond but do not lean | 45% of gestures move 4 groups. Census 12-25%. One lean of 15 degrees per 20 s. Head to hip reads as one curve at the peak of a big verb | 60% of gestures move 4 groups, a curved line of action on every big verb, and the legs take part (knee or weight) on half of them | The 9, and a foot steps or pivots to catch the weight on big verbs |
| A3 | Arm sweeps | 3 | 25-34% of the path at 30% of the time, or 35-55% on only half the sweeps, or right curve with wrong lengths, or no settle at all | The target on 80% of sweeps, with a third of the long ones settling | Every sweep 8-13 frames, and every sweep of 8 frames or more settles | The 9, and the curve differs by character or feeling at the same travel, visibly heavier or snappier |
| A4 | Who leads and how moves start | 2 | Head still on 20-39% of arm gestures, or a fixed lag with one offset gesture, or launches with no preparation | Head still on 40%, offset on one gesture in three, no anticipation on arms, every launch prepared, one body sweep per 30 s | Head still on 50%, at least one head-first and one head-after per 30 s, and the preparation reads on every launch | The 9, and the order is character: one person leads with the head and another with the hands, consistently across the film |
| A5 | Accents on stress | 2 | Hits at least 0.25 per second or lift on 30% of them. Nods at least 10% HD. No dip | Hits 0.4 per second, lift on half, one dip or pop of 30% HD per 20 s with the feet fixed or one clear hop, named nods with a hold and rotation, tilt median 4 degrees | Hits 0.55 per second, dips of 40% HD or more twice per 20 s, nods rotating 8 degrees with a 6-frame hold | The 9, and hit size follows the voice: the strongest hit lands on the strongest word in each sentence |
| A6 | Faces | 3 | Focus mean about 2.3 drawings, or 3 or more on half of the shots, or extremes missing | 3 drawings on 70% of focus shots, listeners 2, one burst per 15 s, one one-sided face or new mark per 20 s | Mean 3.5 or more, one shot of 5 or more per 20 s, two one-sided faces per 20 s | The 9, and a face answers the 3D light on its frame, for example a squint when a torch reaches it |
| A7 | Two people | 2 | No reaction ahead of its cause on 75% of windows, or order right but both always move at once, or spacing 2.2 or closer | No reaction ahead of its cause, startle +1 to +3, one big mover in any 12 frames, spacing 1.7 or closer on 60% of two-shots, bodies facing | All pairs right, one full foil beat of 5 or more pose changes against small changes in a two-shot of 3 s or more, spacing 1.5 or closer | The 9, and a reaction chain through three people at different depths, 3-6 frames apart |
| A8 | Silhouette and hands | 2 | 35-44% of census frames, or held poses with hands hidden, or limbs vanish in dark rigs | 45% of census frames, 70% of held poses have air, 25% or fewer mirrored, limbs visible in every rig | 55% of census frames, every held pose has air, 10% or fewer mirrored | The 9, and every big verb names itself as a black shape, posed against a contrasting plane |
| A9 | Holds with a job | 2 | Longest quiet run 15-18 frames, or only one of two long holds has a job, or no progress element | Quiet run 14 or fewer, every hold of 45 frames or more has a job, one task with visible progress per 30 s, and no figure on screen goes 45 frames without any change | Quiet run 12 or fewer, and at least one job is a task with progress in every shot of 3 s or more | The 9, and the job carries the story: its progress counts toward a plot event on screen |
| A10 | The world answers | 2 | 40-69% of contact verbs get an answer, or the answer is later than 2 frames, or nothing stays | 70% answered within 2 frames, one lasting change or word-keyed room event per 20 s | 100% answered, marks stay to the end of the shot, room events land within 1 frame of the word | The 9, and a contact moves a light and the shadows answer, for example a knock swings a hanging lamp |
| A11 | Eyes and mouths | 1 | Blink collisions fixed or named looks present, not both. Mouths improved but still mostly 2-frame holds | No collisions, a named look per focus shot, a named eye jump across a blink per 20 s, mouth histogram within 10 points where someone speaks | Named eye jump on every punch, mouth histogram within 5 points | The 9, and eyes follow a moving world point frame by frame on a story beat |
| A12 | Walking | 1 | Cycle 16-20 or 24-28 frames, or slip up to 4 px per frame | Cycle 20-24, stance 60-70%, bob 18-24% HD, slip 2 px per frame or less | The same, with two visibly different walks for two characters | The 9, and the walk carries the mood: the same person walks differently when calm and when scared, and a step lands on a word |

## Settled questions

Each of these was argued over and measured. Do not reopen one without new measurements.

| Question | Answer |
|---|---|
| Is anticipation normal? | No. 1 of 8 arm gestures, 2 of 7 whole-body gestures, 3 of 16 larger head moves. Launches only, off by default |
| Should the body follow every hand move? | Both patterns exist at different sizes. Big moves and acts marked `big` only. Small comic gestures stay arm-only |
| Do held hands drift? | In the reference, no. **This style overrules it**: reviewers read dead-stopped holds as stiff, so poses creep in over the hold (`ACT.creep`) |
| Is there follow-through? | In the reference, rigid attachments have no lag. **This style overrules it**: cloth, hair and hanging props have a spring |
| Does the reference head move much more? | No, once measured the same way on both sides. Only the size-to-length table was kept |
| What size must a verb reach? | 60% HD, with a floor of 5 %W. No narrated hand or prop verb measured in the reference is under about 120% HD |
| How often should the torso lean? | One key per shot would over-act. A band of 12-25% of census frames, with big leans at contact |
| How often is a slow body sweep? | About one per 30 s: 3 sweeps of 13-29 frames in 101 s of tracked head time |
| Does travel predict a sweep's length? | No. 142-150% HD takes 8 frames twice, 147-158% takes 13, and 72% takes 10. The target is a plain 8-14 frame band chosen by the gesture |
| Is a hold dead when only blinks and pupils move? | No. A change is a change, and the row scores the job, not the wobble |
| How many faces is fair? | The 4.0 mean is probably high. The spot check found 2 to 4 per shot. The 8 line stays at 3 |

## Still unknown

- Arm spacing rests on six sweeps. Windows were not fully camera-locked, and about 39% of reference frames have a near-still camera, so moves in moving-camera shots were not measured.
- One dip and pop, one flame gust, one named nod and one walk passage were measured. Each is one case, and its numbers are starting values.
- Census shares and face counts are by eye, and read as plus or minus 10 points and plus or minus 1 drawing. Only 13 gestures and 14 character-shots were counted.
- Hits per second and lift, the 13-gesture group count, tilt, foot slip, blink counts and mouth histograms were measured once and not re-derived.
- "On the word" was checked against captions and word tables. Audio was checked once only.
- Whether a pop or a whole-body sweep is comfortable for a viewer who gets dizzy is untested. It is character motion, not camera motion.
- No agent has watched any of this in motion. A human reviewer has watched later footage, and the stiffness pass came from that.
