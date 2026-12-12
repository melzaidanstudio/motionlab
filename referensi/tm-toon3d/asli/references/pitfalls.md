# Pitfalls

Each of these was hit while building this style or the one before it.

## Setup and render

**Long Windows paths break the render browser.** Remotion's browser sits about 90 characters below the project, so a deep folder passes the 260 character limit. Use a short project path such as `C:/reels/<name>`. If it must stay deep, copy the whole `chrome-headless-shell-win64` folder to a short path and set `REEL_BROWSER` to the executable in it. `remotion.config.ts` and every script read it, so that one setting covers all commands.

**"Rspack persistent cache save failed"** on a long path is harmless. The render continues without the cache.

**Yellow three.js lines in the render log** are harmless: `THREE.Clock: This module has been deprecated. Please use THREE.Timer instead.` and `THREE.Material: parameter 'map' has value of undefined.` The picture is not affected. Tell a creator who asks, and do not chase them.

**`--gl=angle` on every run.** Without it renders are about 3x slower, and the pixels differ, so runs cannot be compared.

**Memory.** About 290 MB per canvas, two canvases during a dissolve. On a machine with about 3 GB free, use at most `--concurrency=2`, run one render at a time, and use `--scale=0.3` to `0.5` for checks. Run a full render in the background. If it fails, render frame ranges and join them with the concat demuxer.

**ffmpeg has no glob input on this Windows build.** List inputs by name or use a numbered pattern such as `seq/f%04d.png`.

**Studio playback can stutter at dissolves.** Renders are not affected. Judge motion from a rendered clip.

**Output colours.** Without `Config.setColorSpace("bt709")` in `remotion.config.ts`, JPEG frames give a full-range file that players read differently. Always finish through `render.mjs`, which refuses a wrong tag.

**`R3F: Hooks can only be used within the Canvas component!`** on the first still means two copies of `@react-three/fiber`, nearly always from `node_modules` nested inside `node_modules`. Delete the project's `node_modules` and run `npm ci` once. Never copy a `node_modules` folder over another, and never put one in the skill.

## Determinism

**Stale frames read as lag.** Every canvas needs `gl={GL}` and `<FrameSync />` or `RichPost` last inside it. Set cameras from the frame. Never animate in `useFrame`.

**Effects must be exactly neutral outside their moment.** A timed effect that is slightly non-zero before its hit shakes a whole scene. Return the neutral value outside the window, with no free-running `Math.sin`.

**Billboards lag the camera** if a character reads the camera from three. Pass `camPos` from this frame's pose.

**Flipping a state must not move anyone.** `tense` changes blinks only. Moves come from acts.

## Camera and sets

**Camera behind a wall** gives flat frames or a void. `check-shots` fails it, but look at each shot's first and last frame anyway.

**The last frame lost its background** when the last shot ended early. `check-shots` fails it.

**A side step along a world axis** can be cancelled by the camera's yaw, leaving a pure push. Use `truck`.

**A room longer than the lens can use.** At fov 80 the wall must be within 6.5 units, or the floor takes over the frame.

**Window bars across a face.** The sun's bars land on costumes only. A head takes one soft sample of the sun, so it is in the sun or out of it. If a face looks wrong in a beam, move the person, not the shader.

**A grey sky through a door or window.** The rig's `skyDay` picks the painted sky over the grey card, and `skyCard` of 2.6 or more burns it to white. See `references/light-rigs.md`.

**A dusk that is a dark room with a hot window.** The room needs `skyFill` and a warm `hemiGround`, as in `PRESET.DUSK`. Run `check-beats` against the dark beat that follows it.

**A sign that lights the ceiling.** A source well below the top of its opening shines up through it. Keep it just under the top: `references/light-rigs.md`.

**A torch or a lamp that lights only the people.** A light with a short `pointReach` goes black before the far wall, so the room vanishes and figures read as stickers on black. Keep `pointReach` past the far wall.

**A shoe touching a near prop.** A shoe that sits exactly on the corner of a desk looks as if it stands on it. Check the first and last frame of any shot with visible feet.

**A dead bulb that looks lit.** Glass is drawn unlit at `offColor`. Keep practical ids in step with the rig's `lit`, or the wrong lamp stays dark or stays on.

**A camera-end fill flattens everything.** The fill is placed behind the focus by `farSideFill`. Leave it there, and raise the key if the lit band is low.

**Shot trims doing a rig's job.** A big `fill` or `hemi` multiplier on one shot undercuts the situation. Make a new rig.

**Costume clipping.** A saturated shirt beside a flame goes flat. Keep costumes under about 0.6 saturation.

**A loud floor.** A patterned floor can become the most legible thing below the caption. Use `quiet` in `matOpts`.

**A beam or lamp at camera height** pops on and off as the camera crosses it. Keep hanging things clear of the path.

**An outdoor rig spread from an indoor preset.** Indoor presets carry a night sky, so the day comes out dark overhead. Start from an `EXTERIOR_` preset.

**A low sun blocked by the set.** In `street.ts` the left tree and houses shade the foreground under a low sun. Move the sun with a new `skyFrom`: `references/light-rigs.md`.

**A person in a house's shadow who is still lit.** The sun's shadow lands on the ground but does not darken a figure by itself. Set `skyScale` in the placing.

**A street with nothing behind it.** A heading with no `horizonRing` or `farHouse` shows bare ground running into the haze. Check each heading a shot uses.

## The figure

**A neck that bulges.** A bezier handle longer than the distance from jaw to shoulder overshoots and reads as a growth. Keep the handles shorter than that distance.

**Ring seams between body parts.** An outline drawn round each part separately shows where they join. Head, neck and torso share one outline.

**Ten fingers on a closed hand.** Drawing the fingers of the hand and again over the tool doubles them. A gripping hand draws its palm, then the tool, then the fingers over it.

**A prop that changes shape while it swings.** It was being cut off by the edge of the character canvas. Check the prop's full reach against the canvas width.

**Knees that never bend.** If leg length comes from the current hip-to-foot distance, the leg is always straight. The engine takes it from the standing pose. The bend is still small on a small dip, so give a crouch a bigger `rootY`.

**Stacked copies on fast frames.** That is sampled motion blur. The template has none, so it was added for this story. Take it out: see `references/animation.md`.

**A night that goes dark on a phone.** A test clip with mean Y' about 67 looked fine in a desktop preview and too dark once the creator downloaded it. The file was fine: tags correct, same picture. Night is the most sensitive case. Before a full re-render, try a lift on the clip to see how much is needed:

```bash
ffmpeg -i in.mp4 -vf "lutyuv=y='clip(16+219*pow(clip((val-16)/219,0,1),0.78),16,235)':u='128+(val-128)*1.1':v='128+(val-128)*1.1'" -c:v libx264 -crf 19 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a copy -movflags +faststart out.mp4
```

This is a warning and not a brightness target.

## Acting

**A long snap started on its word lands late.** Use `landOn`.

**A hand behind the table edge** reads as no action at all. Check where the gesture ends.

**A track that never plays.** Unknown fields and misspelt targets fail silently, so verify on a frame that the accent actually shows. `check-shots` warns about a look naming someone who is not in that shot.

**An overlay that does nothing.** A hand aimed at the table edge stays pinned there. Change pose instead: `references/acting.md`.

**A close-up of the back of a head.** A look target behind the person turns the drawing away. See `references/acting.md`.

**Teleporting hands.** A snap of 2 on a large move reads as a glitch. Use 3 or more.

**A sweep that reads as a pop.** The fast-start curve spends most of a hand's travel early, so a sweep of 8 frames can read as a shorter move. Check on consecutive frames, against `references/animation.md` row A3.

**A wave that only raises the hand.** `wave_hi` wags only about 5% of a head, so at street distance it reads as a raise and hold. Give a wave a closer shot, or make it bigger.

**A walker the camera checks do not see.** `check-shots` only knows the `seat`. Look at stills of the whole path.

**A hand that lands on the wrong part of the face.** A hand extends past the point it is aimed at, so aim the wrist below the mouth to cover the mouth. Check on a crop.

**Pupils sliding out of the eye.** A strong look pushed them past the eye white, so the eyes read as blank. `pupilX` is held to 0.72 for that reason.

**Two walkers stepping in unison** read as one puppet. Start one of them a few frames later.

**Two faces through one head.** A see-through figure over another person mixes their features. Keep `seeThrough` small, and stage people so that their heads do not overlap.

## Text and fonts

**A font's family name can differ from its package name.** A wrong family in `ctx.font` falls back silently to a serif. The template loads Barlow, so canvas code writes `'800 60px "Barlow"'`, and CSS uses `FONT.body` from `src/template/theme.ts`. After changing the font, replace the family name everywhere it is typed: `grep -rn Barlow src` lists them. Some Google fonts register a name unlike their package name, so read the `fontFamily` that `loadFont` returns.

**Textures painted before fonts load** stay in a fallback font. Paint text through `usePainted` in `src/world/Toon.tsx`.

**A hand drifting into a caption** for three frames failed a judge. Stills miss this, so run `check-text-clear.mjs`.

## Project rules

**`noUnusedLocals`.** An unused helper fails `tsc`.

**Story files bundled for Node.** A React or `theme.ts` import in the data files breaks `check-shots`.

**Do not change how `src/world/` already works for one story.** Fixes go into the style and the skill. New poses, props and hair styles are additions and are fine: `references/acting.md` says how.

**Copying a project with its `node_modules`.** A new project gets `npm ci`, nothing else. Never copy or zip `node_modules`, for another project or for another computer.

**Never `npm audit fix --force`.** It moves pinned packages to breaking versions.

## Working as an agent

- Long shell heredocs with quotes fail or patch half a file. Write files with the Write tool.
- No wait loops, and at most one Remotion job at a time on a small machine.
- Give each parallel agent the files it owns, and re-check findings against the current code before fixing them.
- Keep steps resumable and report what was not checked.
- `make-voice.mjs` and `record-take.mjs` spend credits. They refuse to run without an action flag, so never add one on your own initiative.
