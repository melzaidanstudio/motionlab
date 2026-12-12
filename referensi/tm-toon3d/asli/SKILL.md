---
name: toon-3d-reels
description: Turn a finished script into vertical animated reels in a rich 3D style, with textured 3D rooms and outdoor places under real light and shadow, 2D toon characters acting inside them, one named light rig per beat, a small calm camera, dissolves and word-timed captions, built in Remotion and React Three Fiber. Use when asked to animate a script, make a new video, a new set, room or outdoor place, or a new light rig in this rich 3D plus 2D characters style, or to fix the camera, pacing, acting, light or captions of such a video. Before every new video it asks the creator about the look, font, captions, place, light, characters and voice. Covers animation and visuals only. It does not write stories. Not for talking-head edits, slideshows or videos cut from real footage.
---

# Toon 3D reels

Makes 1080x1920, 30 fps story reels: textured 3D rooms and outdoor places lit by real lights and shadow maps, flat 2D characters acting inside them, a calm camera, dissolves, one-word captions timed to a real voice.

`template/` is a working Remotion project with a 17 s neutral starter story: one outdoor street beat and four indoor beats. Build from it. Do not start from an empty project.

**Faces show the true feeling of the moment.** Before posing a beat, write what each person truly feels at each word, and never reuse one face for different situations. See Feelings first in `references/acting.md`.

**The bar for a finished story is a total of at least 8 on picture and at least 8 on animation, with no row below 6.** The rubrics are `references/qa-and-judging.md` and `references/animation.md`. The first test, on the shipped example and before the stiffness pass, scored picture 6.44 and animation 6.65. Later footage was scored on a different rubric, so read `references/known-gaps.md` before promising a result.

## Scope

This skill covers animation and visual production only. It holds no story ideas, story format, audience tactics or growth strategy. The creator brings a finished script. If there is none, say so and ask for one. Do not present a story method as part of this skill.

## Style direction

These outrank everything else in this skill. The creator's style profile (`references/style-profile.md`) sets colours, type and cast on top of them.

- Rich 3D environments with 2D toon characters. Vertical 1080x1920, 30 fps.
- Lighting follows the story situation: a dark place is dark, a bright place is bright. One named light rig per story beat. There is no fixed brightness target for a video.
- Small camera moves only. No orbits, no constant motion, because fast motion makes viewers dizzy. Land, drift, one eased connector. Zooms and pushes are eased.
- No hard cuts: dissolves.
- Characters are never idle. They act on the narrated words.
- **Nothing looks stiff.** Hands swing in curves. A pose keeps easing through its hold instead of stopping dead. Knees, hips and shoulders take the weight. Clothes and hair swing late and settle. Frightened people breathe hard and their hands shake. A hanging lamp rocks. Leaves and grass move in the wind.
- **One body, no seams.** Head, neck, torso and arms share one outline, with no ring or section line where parts join. The neck is slim and straight and never bulges.
- **Human hands.** A palm and real fingers. A hand gripping something shows one set of fingers, the ones closed round it.
- **Things are really held and really touched.** A hand lands on the handle, on the sleeve being pulled, on the mouth being covered. A fist closed on air is a bug. Poses fit the feeling: nobody terrified stands with hands on hips.
- **Cinematic light that fits the moment and the place.** Moonlight and mist at night, a warm pool round whatever people carry, and a source you can see or clearly infer for every warm light.
- Stories are not always indoors. Outdoor scenes matter as much as indoor ones.
- Caption text never covers a character.
- Local cultural hints stay subtle.
- Must not look copied from any other channel. Borrow technique only.
- Fixes go into the style and the skill, never into already-posted episodes.

## Pick the path

| Situation | Start at |
|---|---|
| A first install check, or a test project only | `references/new-story.md` section 1 only, including Step 0: tools. No style profile or brief yet. Show the creator `out/test.png` and the project folder, and render no video unless asked |
| The first video on this computer | `references/style-profile.md`, then `references/new-story.md` from step 1 |
| A new video from a finished script | `references/new-story.md`, from step 1 |
| The next part of a story built with this skill | Same project. `references/new-story.md`, step 2. Reuse cast, sets and rigs |
| A new room or an outdoor place | `references/building-sets.md` |
| A new look for one beat, a sunset, a sign outside, a flickering light, a street by day or night, a moonlit garden | `references/light-rigs.md` |
| Better acting, or judging how good it is | `references/acting.md`, then `references/animation.md` |
| Something looks wrong | `references/pitfalls.md`, then `references/qa-and-judging.md` |

Ask only what you cannot decide, one or two questions at a time. The one exception is the video brief (step 1 of the Process), which you always ask.

## Process

Each step ends with something the creator can check. Do not skip the pilot.

0. **Style profile.** Once per creator, before the first project. See `references/style-profile.md`. Later projects read the same file.
1. **Video brief.** Before every new video, ask the creator about this video: look, font, caption colour, place and time, light per part, characters, voice, length, background sound. Offer choices, with the style profile as the default. Write it to `<story>/brief.md` and get a yes before building. See "Before every new video" in `references/style-profile.md`. Never skip this step and never answer it for the creator.
2. **Project.** Copy `template/` to a short new folder, install, and do the one-time folder setup. Exact commands are in `references/new-story.md`. Never copy over an existing folder.
3. **Script.** The creator brings it. Break it into short spoken lines in `beats.json`, and do not change its meaning without asking. The creator says yes before anything is recorded.
4. **Voice.** The voice sets the timeline, so it comes before shots. See `references/captions-and-audio.md`. Recording spends the creator's credits: ask first, and run `--check` first. A creator with no ElevenLabs plan or key yet can still see their story: offer pictures and a silent pilot first, with voice `"silent"` on every line and estimated line lengths and word times, as the starter does (section 4 of `references/new-story.md`). Record later and re-time. The voice id goes into `.env` by the creator's own hand, in Notepad or TextEdit as the guide shows. You only tell them the line to add, because you never open `.env`.
5. **Words.** Name the words the picture hangs on in the `W` table of `timing.ts`. Shots, light and acting use those names, never raw frames.
6. **Sets.** One `SetDef` per place, in `src/sets/`, rooms and outdoor places alike. See `references/building-sets.md`.
7. **Rigs.** One named rig per story beat, chosen by what is really lighting that place. See `references/light-rigs.md`. Outdoors at night, wind, moving leaves, mist and the near bank stay off until you turn them on: see Outdoors at night in `references/new-story.md`.
8. **Shots.** Land, drift, at most one eased connector, dissolves. See `references/camera-and-editing.md`. Then run `node scripts/check-shots.mjs`, which exits 1 on any failure and renders nothing.
9. **Acting.** One track per person, on the words. People can walk between marks. See `references/acting.md`, and `references/animation.md` for the measured standard the acting is judged against. Then run `node scripts/check-motion.mjs`, which renders nothing, and look at what it lists.
10. **Pilot.** Build the first three shots, about 7 s, render with `node scripts/render.mjs Starter out/pilot.mp4 --frames=0-210`, and show the creator. The comfort limits have never been tested on a viewer, so this review is the real test.
11. **Full build and QA.** Follow `references/qa-and-judging.md`, then render with `node scripts/render.mjs Starter out/final.mp4`.

## Rules that are easy to break

- Everything comes from the frame number: `useCurrentFrame()` and `random(seed)`. Never `Math.random()`, wall-clock time or animation in `useFrame`.
- Lens 76-88 indoors, 50-65 outdoors. Indoors the camera stands inside the room.
- The horizon sits 35-60% from the top.
- Light changes only on a dissolve, or on a 0.4-0.5 s S-curve inside a shot (12-15 frames), including a torch coming on. The one exception is a flickering source: eased dips of 5-7 frames from `flickerAt`, at most 3 flashes a second over a large area. Run `check-flicker`.
- When two beats share a set and the story says one is brighter, it must be brighter surface by surface, not on average. Run `check-beats`.
- Anyone on their feet needs `standing: true` in the shot's blocking, or a `walk`. Feet on the floor must look planted.
- Mean luma is never scored and never aimed at. Check the numbers for the situation in `references/light-rigs.md`.
- A gesture that ends behind a table edge does not count as acting.
- Local detail stays small: at most one or two readable hints per shot.
- `shot.trim` values are multipliers on the rig. `figPoint: 1.3` brightens, `figPoint: 0.6` dims.
- On a night exterior, ground and soil stay nearly neutral in colour (`#37352F`, `#47443E`), so the rig decides whether they read cool or warm. Warm brown turns olive under moonlight. A daylight road can stay as warm as `street.ts`.
- No sampled motion blur on figures. It shows as stacked copies of hands and tools. Clean in-betweens read smoother.
- Show the creator close-up crops of necks, hands and held props before a full render, at the pilot and after any change to the figure. Those are what the creator corrects, and they do not show on a small contact sheet. Commands are under Close-up crops in `references/qa-and-judging.md`.
- Judge motion on consecutive frames with burned-in frame numbers. Give them to a fresh agent with no build notes, and fix what it can point at by frame number. See Judging in `references/animation.md`.
- A night film that looks right on a desktop can look too dark once downloaded to a phone. Try the test clip on a phone before calling the light finished.
- Anything the creator wants kept secret about their story stays out of on-screen text and public file names.

## Never

- Open, print, copy or log `.env`. The creator fills it in themselves, with `node scripts/set-key.mjs` in their own terminal.
- Record voice or call a paid service without the creator's go-ahead.
- Re-render or edit an episode that is already posted.
- Copy a character, design or story from another channel, or keep reference frames in this skill.

## Before delivery

Run each one. Report what passed and what you could not check. `references/qa-and-judging.md` has the commands.

- [ ] `npx tsc --noEmit` is clean
- [ ] `node scripts/check-shots.mjs` exits 0, and each warning has a reason
- [ ] `node scripts/check-text-clear.mjs` exits 0
- [ ] Every beat has one named rig, and the rig fits the place
- [ ] `node scripts/check-beats.mjs` passes for each pair of beats in one set
- [ ] `node scripts/check-flicker.mjs` on the render exits 0
- [ ] Each acted word checked on consecutive frames
- [ ] `node scripts/check-motion.mjs` read. It always exits 0. Each long quiet run on a focus figure has a reason, the median arc is near 10% or more, and no pop was unintended
- [ ] Close-up crops of necks, hands and held props shown to the creator
- [ ] Picture and animation scored against their rubrics, each total reported against the bar of 8
- [ ] Contact sheet of every shot and every dissolve, viewed at phone size
- [ ] Any figure with visible feet has a foot patch at 0.35-0.55 of the lit floor, measured
- [ ] Under one light source, the surface behind a lit figure reaches about 0.4 of the costume, measured
- [ ] The file came from `render.mjs`, which proves the colour tags
- [ ] Loudness and true peak measured
- [ ] Captions match the spoken words
- [ ] `.env` is not in the output or any commit
- [ ] Say plainly what you did not check. You cannot hear audio and have not watched it in motion, so ask the creator to watch once on a phone

## Reference files

| File | Read when |
|---|---|
| `references/style-profile.md` | First use, or changing the look of the creator's videos |
| `references/new-story.md` | Starting a project or a new video |
| `references/building-sets.md` | Making a room or an outdoor place: geometry, openings, seats, parts, budget |
| `references/light-rigs.md` | Choosing or writing a rig, indoors or outdoors, with numbers per situation |
| `references/camera-and-editing.md` | Shots, dissolves, depth, pacing |
| `references/acting.md` | Writing acting tracks, poses, moods, staging, walking |
| `references/animation.md` | The measured standard for character animation: targets, techniques and their status, how to judge it |
| `references/captions-and-audio.md` | Voice, captions, mix, mastering |
| `references/qa-and-judging.md` | The bar, gates, picture rubric, scoring, commands |
| `references/pitfalls.md` | Before the first render, and whenever something looks wrong |
| `references/known-gaps.md` | What this look still misses and what is unproven. Read before promising a result |

Only if they are installed, load Remotion skills as needed: `remotion-render` for export options, `remotion-studio` for preview, `remotion-license` for licensing. This skill does not ship them and works without them.
