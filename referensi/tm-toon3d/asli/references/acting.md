# Acting on the words

Characters are drawn on a canvas each frame and shown as billboards in the 3D room. Bodies tween on ones and faces swap drawings. Everything is a pure function of the frame.

"Never idle" does not mean more motion. It means sharp accents placed on words and a job for everyone, on top of the engine's moving holds, breath and cloth. Do not hand-add a sway or bounce loop with no cause in the moment.

This page says how to write acting. How good it has to be, with measured targets and how to judge them, is in `references/animation.md`.

## Cast

`<story>/cast.ts` holds a person's whole appearance. Each key is that person's id in blocking, tracks and `look` targets. Any id works.

```ts
export const CAST = {
  ani: { top: "#7A9E7E", low: "#3C4C6C", skin: "#B97A4B", hair: "#1E1420", hairStyle: "bun", outfit: "plain", habits: HABIT.attentive },
} satisfies Record<string, CastEntry>;
```

- `hairStyle`: `side_part spikes bun long_centre pigtails crop peci peci_putih`. A new style is one new case in `hairBack` and `hairFront` in `src/world/Character.tsx`.
- `outfit`: `dress_dots button_wrap pocket plain stripes`.
- `habits` from `HABIT`: `steady guarded tidy thoughtful attentive still`.
- Optional: `eye`, `browTop`, `eyeGlint`, `glances`, `tilt` (degrees the head sits off upright; default 3-6 degrees one way or the other, set by the seed).
- Costume colours stay under about 0.6 saturation, or a bright shirt clips beside a lamp.
- Design your own cast. Never copy a character from another channel.

## The track

`ACTS` in `<story>/acting.ts` has one track per person, in seconds on the film's clock.

```ts
{ t: F(W.open), nod: 0.9 },                                        // a small thing, on the word
landOn(W.window, { pose: "point", toward: "window", look: "window", snap: 5, overshoot: 0.09 }),   // a big move, arriving on the word
```

`landOn` starts the move early so that it lands on the word. Without it, a long snap started on the word lands 5-11 frames late. Small things go on the word itself. A big hand sweep lands differently: the engine gives it a length from how far the hand travels and starts it 3 frames before the word, so its fastest part is on the word and the hand arrives just after.

An act at `t: 0` or earlier has already happened: frame 0 shows the pose finished, with any prop in hand and any look in place, so the subject is ready on the first frame.

Rules:

- Every narrated action word gets its action, by the person it names, on the word.
- On every narrated word somebody's silhouette changes above the table line: an arm, a head turn, a lean. A mood swap alone does not count.
- Everyone has a job with a start and a stop. An interrupted job is proof of life.
- Every look has a named target.
- A gesture whose hand ends behind a table edge does not count. Move the arm or change the pose.
- Listeners react late and small: 4-9 frames after the speaker, and stagger people by at least 8 frames.
- Answers never lead their causes. Use `react(cause, act, lag)`: a startle is 1-3 frames after what caused it, a look or turn 4-9, a blink only 6-10. An answer on the same word as its cause lands before it.
- At most one big mover in any 12 frames. When two people act at once, one holds still and the other performs, and they trade.
- A two-shot wants heads 1.2-1.6 head widths apart with bodies turned to each other, using `facing` or a seat placement.

## What the engine does without being asked

Every story gets these. Do not hand-animate them, and do not turn them off.

- Hands start fast and arrive slowly. A hand travelling 40% of a head width or more takes 8-14 frames, from its travel, so a `snap` of 4 to 14 is replaced on such a move. A `snap` of 3 or less keeps that length for the body and the hands still take 5 frames (`ACT.handMinSnap`), so `landOn` with a `snap` under 5 lands the hand about 2 frames after its word. A `snap` of 15 or more stays a slow body sweep. These sweeps go a little past and fall back.
- A hand reaching out 60% of a head width or more takes the body with it: lean, spine bend, shoulder, the other arm a little the other way, one frame late. A calm arm gesture leaves the head alone.
- The head is not always in step with the hand. Who leads changes gesture by gesture.
- Every gesture's arrival gets a small head hit. About 30% are pure squash with no lift.
- A face changes drawing every 20-34 frames through the moods next door to the one you set, on a gesture's arrival when one is near.
- A hold longer than about 2 s gets a small scripted hand accent.
- Blinks never collide: at least 8 frames apart, except a deliberate double at 6. Eyes-only looks land across a blink about two times in three.
- On a move of 6 frames or more, a hand's path curves round the shoulder. A pose keeps easing through its hold. Hands never take fewer than 5 frames on a pose move, so the body leads them.
- Cloth, hair and a carried lamp swing late and settle. Knees bend when the hips drop. A hit with a lift lands on the chest and hips as well as the head.
- Frightened moods breathe harder, and `terror`, `frozen`, `scared` and `crying` also shake the hands.

Big verbs still need big poses. A narrated verb needs the working hand or prop to travel at least 45% of a head width and end above the table line, or a head verb 15%, a body verb 10 degrees of torso. If the action does not read in a wide, give it a closer shot.

**Wind is the one thing you switch on.** In `<story>/index.ts` add `import { setWind } from "../../world/acting";` and, above `SETS`, `setWind(12);`. 12 suits a night breeze. It is one value for the whole film, so indoor beats in the same story get it too.

## Poses that must land on something

These were wrong until someone looked at the crop.

- A hand extends past the point you aim it at, so aim the wrist below the chin to cover a mouth. `cover_mouth` sets `ry`, the right hand's height channel on the head where smaller is higher, to 152. On the approved footage that left the hand at the chin and throat, which reads as fear but does not cover the mouth. Try about 120 when a story needs the mouth covered, and check a crop.
- Pulling someone along: stage the two close enough that the fist reaches the sleeve, then give the pulled person a stumble on each tug. A fist that stops short reads as a fist in the air.
- `freeze` is hunched and pulled in, with one hand up by the chest. Terrified people do not stand with their hands on their hips.
- `shove` drives someone away: one arm thrust out, the other pulled back. A scream with both arms opened evenly reads as a penguin.
- A long tool needs room. A figure is one drawing on its own canvas, 1120 rig px wide (`RIG.width` in `src/world/Character.tsx`), which is not the video frame. A prop past that edge is cut off and reads as changing shape, so check its full reach in a still.

Props for working outdoors: `hoe` (two hands, the second hand pinned to the shaft), `senter` (a torch), `petromaks` (a hanging lamp). Poses: `dig`, `dig_stop`, `senter_hold`, `petromaks_hold`, `petromaks_up`, `shove`. Hair `peci` and `peci_putih`, outfit `stripes`.

## Timing

| Motion | Value |
|---|---|
| Pose change | Ease in and out, median 5 frames, normal 4-7, range 3-14. Snap 3 or more on big moves |
| Hits | `hit` strength 1, up to 1.8. 13 frames. On stressed words when the camera is near still. At least 10 frames apart on one head |
| Other accents | `nod`, `puff`, `flinch` (biggest hits only), `tilt` in degrees. The overlay `dip` is the biggest accent there is: the whole body drops and springs up with the feet planted. Once or twice a film, on the biggest word, never two within 3 s for one person, and check the head clears the caption |
| Blink | 3 frames, about 0.6 per second |
| Freeze | `freeze` up to 18 frames. Right after a reaction |
| Listeners | Under 1% of head diameter per frame |
| Mouths | Closed expressive shapes under narration. Lip shapes only when a character really speaks on screen, with `talkUntil` and `text` |

Give each person one accent type, so that stress reads as personality.

## Act fields

`t` required, in seconds. `pose`, `mood`, `look`, `eyes`, `toward`, `snap`, `overshoot`, `mirror`, `hold`, `keepProp`, `talkUntil`, `text`, `tilt`, `blink`, `wink`, `hit`, `puff`, `nod`, `freeze`, `flinch`, `buzz`, `lid`, `big`, `headShare`, `headDelay`, `antic`, `fx`, `cause`.

- `nod` of 0.6 or more is a named nod: the whole head goes down, holds, and rocks a little.
- `big`: true or false forces or forbids the body following the hands. Default is decided by how far the hand travels.
- `headShare`: how much of the pose's head motion the head takes. Default 0.25 on a calm arm gesture, 1 otherwise.
- `headDelay`: frames the head starts after the body, -5 to 5. Default varies by gesture, so the head is not always locked to the hand.
- `antic`: frames of preparation before a launch (standing, jumping, a pop), 3 to 8. Off by default. Do not put it on arms.
- `fx`: `star` (a burst at the hand) or `dust` (at the feet), landing with the act's arrival. `knock_down` and `recoil` already bring theirs.
- `cause`: the frame of the thing this act answers. Use `react()` rather than setting it.

`look` moves the head and eyes, `eyes` the pupils only, and `toward` aims the pose. `null` hands a `look`, `eyes` or `lid` back to the default.

**Look targets:** a person's id, a seat or mark of the set, a word (`front left right up down in out`), a number from -1 to 1, or a world point `[x, y, z]`. World targets recompute per camera. A person's id only works while that person is in the shot's blocking: in a single, use their seat name instead. A misspelt or absent name does not crash, the head simply stays at rest, and `check-shots` warns about it.

**Poses (61):** `count knock_up knock_down point_over carry carry_up sweep broom_rest torch_phone neutral table table_lean talk explain point point_down shrug hands_head chin arms_crossed eat eat_left chew laugh text_hip jolt tap pour phone text_up send table_one finger_tap flinch_up spoon_up light_lamp torch_sweep shoulder_drop dip jump recoil freeze lean_in lean_back nod shake wave_off wave_hi torch_up scratch cover_mouth clasp hip reach look_around shove dig dig_stop senter_hold petromaks_hold petromaks_up`

**Moods (the first 22; the situation faces are under Feelings first):** `calm happy worried scared suspicious sad blank shocked thinking angry nervous smirk sleepy pain confused doubt wince shut side_eye squint one_open one_open_r`. `one_open` and `one_open_r` keep one eye shut. `angry` carries a vein mark, `scared` thrown drops, `shocked` a one-shot ring of strokes.

**Hands:** `relax open fist point grip flat`. **Props:** `none spoon phone match box broom notes hoe senter petromaks`. Standing poses with a prop: `carry` and `carry_up` (a box in both hands), `sweep` and `broom_rest` (a broom whose head always lands on the floor), `torch_phone` (a phone held out, its torch away from the person).

Going between two poses with the same prop in the same hand keeps the prop in that hand. `keepProp: true` is only for carrying a prop into a pose that does not have one.

A prop that reaches the floor or the edge of the figure's canvas gets cut off there, because a figure is one drawing. Check in a still that the working end of a long prop shows.

Helpers in `src/world/acting.ts`: `burst(t, moods, step)` (step can be a list, one per mood), `flutter(t, shut, open)`, `say(t, until, text, pose)`, `react(cause, act, lag)` (the answer can never start before its cause), and `landOn`.

A pose is one more entry in `POSES`: `snap` from 2 to 12, `set` with only the channels that differ, `handL`, `handR`, `propL`, `propR`. A prop is one name in the `Prop` union plus a branch in `prop()` in `src/world/Character.tsx`. A two-handed prop is drawn from one hand and shifted to the middle, as `box` is. Adding a pose, a prop or a hair style this way is an addition to the style and is fine for one story: it changes nothing that already exists.

Do not add a bigger hand move by scaling numbers blindly. Check it on consecutive frames.

## Standing at a counter

A counter's top comes to about the waist, so a pose whose hand lands low disappears behind it.

| Stays above a counter | Ends behind it or barely moves |
|---|---|
| `table` `table_lean` (hands on the edge), `talk` `explain` `shrug` `point` `point_over` `count` `knock_up` `knock_down` `clasp` `cover_mouth` `hands_head` | `point_down`, `text_hip`, and the overlays `tap` and `finger_tap` |

An overlay adds a small offset, and a hand aimed at the table edge (`table`, `table_one`) stays pinned there, so an overlay on it hardly shows. To hit something, change pose. Three raps of a fist:

```ts
{ t: F(W.knock - 8), pose: "knock_up" },
landOn(W.knock - 2, { pose: "knock_down", snap: 3 }),
{ t: F(W.knock + 4), pose: "knock_up" },
landOn(W.knock + 9, { pose: "knock_down", snap: 3 }),
```

A hand is small in a wide, so give a knock a closer shot, or let the head and shoulders go with it, as `knock_down` does.

## Pointing at something behind the person

`toward` the real thing, the arm reaches for it at nearly full length even when it is straight behind them. Keep the face to the lens: `look` at a person, or use a number, and let `eyes` go to the target late.

```ts
landOn(W.that, { pose: "point", toward: "sign", look: "keeper", snap: 7 }),
```

## Staging on billboards

A billboard always faces the lens, but the drawing turns to where the person looks. A look that points away from the lens shows hair instead of a face. Plan this before posing the camera. From above, take the angle at the person between the lens and their look target.

| Angle | The lens sees |
|---|---|
| Under 90 degrees | Face, front to three-quarter |
| About 90 degrees | Profile, still reads |
| Over 120 degrees | The face leaves over the edge |

- Lay people out side by side across the frame, not one behind another.
- If a head hides another on a story beat, move the camera.
- `flipFor(seat, camPos)` picks the side per camera. Never fix a flip per seat.
- A prop in the arm drawn behind the body is invisible, so check it from each camera.

**On their feet.** `blocking: { budi: { seat: "byDoor", standing: true } }`. They get legs, feet on the floor and a dark patch under each shoe. Head centres are at y 1.55 standing and 1.31 seated. Framing a standing figure against the caption is in `references/camera-and-editing.md`.

**Which way the body points.** `facing` on a placing is a person's id, a seat or mark, or a world point. Without it the body points across the table if there is one, else at the lens.

**Other limits of the starter scene.** `Scene.tsx` gives everyone the same height and role and does not pass `seeThrough` or `ghost`. To thin a person, add a field to `Placing` in `shots.ts` and pass it in `Scene.tsx`. `Character` and `RichFigure` already take these props. Keep `seeThrough` at 0.15 or less.

## Walking between marks

A person can walk inside a shot, indoors or outdoors. `Scene.tsx` and `people.ts` already handle it, so nothing else needs wiring. Each foot lands on a fixed point of the ground and stays there, so nothing slides from any camera angle. The Starter's street beat is a worked example.

Add `walk` to the person's placing in `blocking`. They start on `seat` and are on their feet, so `standing` is implied.

```ts
blocking: {
  ani: { seat: "roadStart", walk: [{ at: W.pagi + 6, arrive: W.melambai + 16, to: "road", face: "lens" }] },
},
```

| Field | Meaning |
|---|---|
| `to` | A seat or mark of the set, a person's id, or a world point `[x, y, z]`. Only x and z are used |
| `at` | The film frame the walk starts. Use a `W` word |
| `arrive` | Instead of `at`, the frame the last foot lands, for landing on a word. Give both to fix the length |
| `gait` | `stroll` by default, `hurry`, `creep` or `run` |
| `face` | Turn toward this after arriving: a person's id, a seat or mark, a world point, or `"front"` for the lens at the start of the shot |

Legs run in order, with a stop at each mark. A leg cannot start before the one before it ended. There is no continuous path through several marks yet. `facing` on the placing sets which way the body points before the first leg. Without it they already face their walk.

| Gait | Cycle, frames | World units per second | Notes |
|---|---|---|---|
| `stroll` | 22 | 0.8 | Measured from a professional cartoon's walk: stance 14 of 22, head bob 20% of a head |
| `hurry` | 15 | 1.55 | Leans forward |
| `creep` | 34 | 0.3 | Sits lower |
| `run` | 12 | 2.3 | Both feet leave the ground on every step. Only rendered, never measured |

A leg takes `walkFrames(distance, HEIGHT / ACT.figure, gait)` frames, in whole steps, including one eased step to start and one to stop. `walkFrames` and `GAITS` are in `src/world/walk.ts`. To end on a word: `{ arrive: W.sampai, to: "door" }`.

**Acting while walking.** Acts keep working on the same track. Legs, bob, lean and hip sway come from the gait, and everything above the waist comes from the acts.

- A hand with nothing in it swings. A hand that holds, points or carries, meaning any hand shape other than `relax`, stays with its pose.
- With no act the arms hang and swing. Someone resting their hands on a table lets go about 6 frames before they set off.
- `look` works as usual, and a walker is a valid target for other people's `look` and `toward`, because the target follows them frame by frame.

**Camera and checks.** The small camera rules still hold: frame the whole path and let the camera sit or drift. A walker keeps one mirror side and one canvas size for the whole shot. `check-shots` only knows the `seat`, so it does not check where the path goes or warn about a walker's feet. `check-text-clear` renders the real people, so it does see walkers. Check with stills that the walker clears the caption band and the frame.

## Story rules

Add `rules: () => string[]` to `STORY` in `<story>/index.ts`, returning one string per broken rule. `check-shots` fails if any come back. Use it for a rule the story cannot break, such as who may look at whom.

## Check it

1. `node scripts/check-shots.mjs frames` lists where each person lands on each act, and warns if they are out of frame or in the caption band.
2. Render consecutive frames around each acted word, not single stills. Pick at least three narrated action words and confirm the named character does the action on the word.

```bash
npx remotion render src/index.ts Starter out/seq --sequence --frames=120-135 --image-format=png --gl=angle --concurrency=2 --log=error
```

## Feelings first

The creator's rule: faces must vary and show what the person truly feels in that situation. A friendly wave, listening, enjoying a breeze and a belly laugh are four different faces, even though all four are "happy".

1. Before choosing poses, write one line per beat and per person: what do they truly feel at this word? Two people in one moment can feel different things.
2. Pick the face from the table, at the right strength. Let the strength rise and fall across a scene.
3. Set `mood` on the word, or use `...feel(t, "fear", 3)`, which rises to the peak, holds about a second, then settles a step lower.
4. Read the frames with the caption covered. If you cannot name the feeling, change the face.

Automatic in-between faces stay inside the current feeling, so they never contradict the moment.

| Feeling (`feel`) | Mild | Medium | Strong |
|---|---|---|---|
| friendly | calm | warm | happy |
| joy | happy | delight | delight |
| amused | smirk | giggle | belly_laugh |
| peaceful | calm | content | content |
| interest | attentive | curious | thinking |
| shy | calm | shy | shy |
| relief | calm | relieved | relieved |
| unease | uneasy | worried | nervous |
| fear | dread | scared | terror |
| frozen | dread | frozen | frozen |
| shock | startled | shocked | terror |
| sadness | sad | hurt | crying |
| anger | annoyed | angry | furious |
| disgust | squint | disgust | disgust |
| suspicion | side_eye | suspicious | doubt |
| tired | tired | tired | sleepy |

## Hard cases

**Every person has a job in every shot.** Plan one action per person per shot before building: creeping to a door, an ear against it, a hand on the bolt, a tug at a sleeve, a flinch. Never two people standing and waiting. If an action points at something off frame, cut to an insert of the hand instead of holding a stiff arm.

**Seated people.** Keep their legs out of the picture behind a real object, such as a low table or the end of a bed, and place them on a seat of the set (`references/building-sets.md`). Never lower a figure through the floor to fake sitting, and do not draw crossed legs or a lump of blanket as a shortcut. Plan the object and a camera low enough to cover the lap. Any other framing shows the whole leg, or cuts clearly at the waist or chest, never at the shin or ankle. Check a crop of the legs before delivery.

**Two bodies touching, or a whole-body action.** A hug, a carry or a dive cannot be done with billboards side by side, or by lowering a figure into water. Mark these shots when planning, and draw a bespoke flat figure for them in `<story>/figures.tsx`. A hug reads best over one shoulder: the near back drawn flat with a line as thin as the rig's, the other face from the rig above that shoulder, the near figure not oversized, and no thick arms. A dive is a flat figure arcing above the 3D set.

**Faces fit the shot.** Check each shot's mood against its line. A smiling `calm` is wrong on someone serious or someone who has just survived. `relieved` exists for that moment.

**Poses and features for action.** Poses: `halang` (blocking someone's way), `peluk`, `peluk_tegak`, `setir`, `setir_banting`, `hp_satu`, `sodor`, `hp_berdiri`, `terdorong`, `dorong`. Channel `st` widens the stance. For a tool swing, `ha` is the hoe shaft's angle and `hu` from 0 to 1 is how far `ha` overrides the angle found from the hand. The fastest frames get one drawn smear, never copies of the tool. A cast entry can set `mask: true` for a medical mask.

**Things that move through a set.** `src/world/rich/Movers.tsx` draws a vehicle, a barrier arm or a train from the frame number. Add a `movers` list to the shot rows and mount `<Movers movers={shot.movers} frame={frame} />` inside the canvas in `<story>/Scene.tsx`. It is not mounted in the Starter.

**On-screen phone and time labels.** `src/template/PhoneChat.tsx` and `src/template/NightLabel.tsx` are ready overlays. Neither is mounted in the Starter. Mount them above the picture and below the caption.
