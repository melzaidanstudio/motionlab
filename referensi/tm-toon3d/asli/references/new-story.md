# New story

Paths starting with `src/` or `scripts/` are relative to the project folder. `<skill>` is where this skill is installed, normally `~/.claude/skills/toon-3d-reels`. Run every script from the project folder.

## Where a story lives

The template ships its example in `src/starter/`. Five scripts read a story from `src/stories/<name>/` instead: `check-shots`, `align-words`, `cut-take`, `make-voice` and `record-take`. Step 1 moves the starter there once.

After that, `<story>/` in every reference file means `src/stories/<name>/`. Names are lower case letters, digits and hyphens.

## 1. Start a project

**Step 0: tools.** Check both before anything else:

```bash
node -v
ffmpeg -version
```

Node must be 20.19 or newer on 20, 22.13 or newer on 22, or 24 or newer. If both answer, go on. If either is missing or too old:

- **Windows.** Run `winget install OpenJS.NodeJS.LTS` and `winget install Gyan.FFmpeg`. Windows may ask the creator to allow the change: they click Yes. The running Claude app does not see the new `PATH`, so tell the creator to close the Claude app and open it again, then check `node -v` and `ffmpeg -version` again.
- **Mac.** Node and ffmpeg come from Homebrew. If `brew -v` fails, Homebrew is missing. Its installer asks for the Mac password, which your shell cannot type, so give the creator this line to paste into the Terminal app and run there themselves:

  ```bash
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  ```

  It can take 10 to 30 minutes, because it also installs Apple's command line tools. When it ends it prints "Next steps": the creator runs those lines in the same Terminal window, then runs `brew install node ffmpeg` there too. Then they close the Claude app, open it again, and you check `node -v` and `ffmpeg -version` again.

Never install them by any other route without asking, and never copy a `node` or `ffmpeg` binary from another project.

`<root>` is a short folder on the drive where the creator keeps their work. Ask if you do not know it. Use a short path, because long Windows paths break the render browser. Stop and ask if the folder already exists. The template has no `node_modules`: `npm ci` makes them. Do not copy them from another project, because that nests packages (see `references/pitfalls.md`).

```bash
mkdir -p <root>
cp -r "<skill>/template" <root>/<project>
cd <root>/<project>
npm ci
node scripts/make-audio.mjs

mkdir -p src/stories
mv src/starter src/stories/starter
sed -i.bak -E 's#from "\.\./(world|template|sets)/#from "../../\1/#' src/stories/starter/*.ts src/stories/starter/*.tsx
sed -i.bak 's#"\./starter/#"./stories/starter/#' src/Root.tsx
rm -f src/stories/starter/*.bak src/Root.tsx.bak
echo 'export { STORY } from "./starter/index";' > src/stories/current.ts

npx tsc --noEmit
node scripts/check-shots.mjs
npx remotion still src/index.ts Starter out/test.png --frame=60 --gl=angle --scale=0.4 --log=error
```

Expected: `tsc` prints nothing, `check-shots` ends with `ALL CHECKS PASS` and two warnings, and `out/test.png` shows one person on a sunny village road. The Starter opens outdoors, so frame 200 is where two people sit at a table in a sunny room. The first still downloads the render browser, so it needs network. If Remotion cannot start its own browser, or the folder has to stay deep, set one environment variable and every command uses it, `remotion still`, `remotion render` and the check scripts alike:

```bash
export REEL_BROWSER="<full path to the browser>"
```

The browser is downloaded into the project:

- Windows: `node_modules/.remotion/chrome-headless-shell/win64/chrome-headless-shell-win64/chrome-headless-shell.exe`
- Mac: `node_modules/.remotion/chrome-headless-shell/mac-arm64/chrome-headless-shell-mac-arm64/headless_shell`, or `mac-x64` in both places on an Intel Mac

These commands are bash: `sed -i.bak` works with both GNU and macOS `sed`. On Windows run them in Git Bash, not PowerShell.

Also normal, and not faults:

- `npm ci` may print moderate audit findings and suggest `npm audit fix --force`. Never run it, because it moves pinned packages.
- The pilot and the starter video are silent. The starter has no recorded voice and `HAS_SOUND` is `false`, so `render.mjs` prints that the render has no audio track. That is normal until a voice is recorded.
- Yellow `THREE.Clock: This module has been deprecated` and `THREE.Material: parameter 'map' has value of undefined` lines in the render log are harmless.

## 2. Make the story folder

```bash
cp -r src/stories/starter src/stories/<name>
sed -i.bak 's#"\./stories/starter/#"./stories/<name>/#' src/Root.tsx
rm -f src/Root.tsx.bak
echo 'export { STORY } from "./<name>/index";' > src/stories/current.ts
```

For the next part of a series, copy the previous part's folder instead of `starter`, so the cast, rigs and word helpers come along. If `src/Root.tsx` already points at another story, put that story's name in the `sed` pattern.

`cp -r src/stories/starter` carries everything the story needs, including `RigTest` and `ZoneMask`. Then set `STORY_ID` in `<story>/timing.ts` and `id` in `<story>/index.ts` to `<name>`. `STORY_ID` decides the voice folder, `public/voice/<name>/`.

The composition ids stay `Starter`, `CaptionMask`, `ZoneMask` and `RigTest`, so the commands in these references never change. `src/Root.tsx` decides which story renders, and `src/stories/current.ts` decides which story `check-shots` tests. Keep them on the same story.

| File in `<story>/` | Do |
|---|---|
| `beats.json`, `voice.json`, `words.json` | Replace |
| `timing.ts` | Replace the `W` table and `STORY_ID`. Leave the rest |
| `cast.ts` | Replace the `CAST` table |
| `index.ts` | List the story's sets in `SETS`. Set `id` |
| `lightTrack.ts` | Replace `RIGS`, `RIG_KEYS` and any story light such as a torch |
| `shots.ts` | Replace the poses and `ROWS`. Keep the helpers |
| `acting.ts` | Replace `ACTS`. Keep `flipFor` |
| `sound.ts` | Replace `BEDS` and `SFX`, set `HAS_SOUND` |
| `Starter.tsx`, `Scene.tsx`, `CaptionMask.tsx`, `ZoneMask.tsx`, `RigTest.tsx`, `people.ts` | Leave alone. People on their feet and people walking are fields in the blocking, not a change here |

The compiler has `noUnusedLocals` on. If you stop using a helper such as `rack` or `clipSeg`, delete it when `tsc` names it.

Story data files must not import React components or `src/template/theme.ts`, because `check-shots` bundles them for Node and `theme.ts` loads a web font on import. `import type` is fine.

## 3. Bring in the script

Before this step, ask the video brief ("Before every new video" in `references/style-profile.md`): look, font, caption colour, place and time, light, characters, voice, length, background sound. Write it to `<story>/brief.md` and get a yes. Then apply its font and colours to `src/template/theme.ts` and its characters to `<story>/cast.ts`.

The creator supplies the finished script. This skill does not write or restructure stories.

- 60-90 s suits a full video on this engine. Longer works, but check render time first.
- Break the script into short lines in `beats.json`, one spoken idea each. Keep the creator's words. Ask before changing the meaning.
- The first subject and caption are on frame 0.

Show the creator the line breaks and get a yes before recording.

## 4. Voice and word times

Follow `references/captions-and-audio.md`. To build picture before recording, do what the starter does: give each line voice `"silent"`, type its length into `voice.json`, and type word times into `words.json`.

File shapes:

```text
beats.json   [{ id, scene, voice, text, pause?, hold? }]    pause is seconds before the line
voice.json   { id: seconds }                                how long each recorded line is
words.json   { id: [[word, start, end], ...] }              seconds from the start of that line
```

`timing.ts` places each line after the one before: the first at 0.15 s, a default pause of 0.15 s, a 0.75 s tail and a 14 frame fade to black.

Then name the words the picture hangs on:

```ts
export const W = {
  door: w("b01", 3),   // the fourth word of line b01, as an absolute frame
  dark: w("b02", 0),
};
```

`w` throws on a missing line or word. Shots, light and acting all use `W`, so a re-recorded line moves everything with it.

## 5. Build

| Step | File | Reference |
|---|---|---|
| Sets | `src/sets/<place>.ts`, listed in `SETS` in `<story>/index.ts`. Start from `kitchen.ts`, `classroom.ts`, `shop.ts`, `street.ts` or `palms.ts`, whichever is closer. Use `street.ts` for a road or village and `palms.ts` for a garden or anywhere plants should move | `references/building-sets.md` |
| Cast | `<story>/cast.ts` | `references/acting.md` |
| Rigs | `<story>/lightTrack.ts` | `references/light-rigs.md` |
| Shots | `<story>/shots.ts` | `references/camera-and-editing.md` |
| Acting | `<story>/acting.ts` | `references/acting.md`, `references/animation.md` |
| Sound | `<story>/sound.ts` | `references/captions-and-audio.md` |

A story is not always indoors. A beat that happens outdoors is built outdoors, with `room: null`, and not as a yard seen through a door.

**Outdoors at night.** Each of these is off until you turn it on.

| Want | Where | Write |
|---|---|---|
| Moonlight | `<story>/lightTrack.ts` | A rig spread from an `EXTERIOR_MOON` preset. See Moonlit night in `references/light-rigs.md` |
| Leaves and grass moving | The set | `leafWind: 0.17`, and plants that have `aSway`. `src/sets/palms.ts` has both. See `references/building-sets.md` |
| Cloth and hair in the wind | `<story>/index.ts` | `import { setWind } from "../../world/acting";` then `setWind(12);` above `SETS` |
| Mist, moon shafts, motes | The shot row | `air: { moon: 1, mist: 1 }` |
| Earth in front of a close-up | The shot row | `build: nearBank(0, 1.3)` |

Start with the first three shots. To tune a frame, render a still at `--scale=0.4`:

```bash
npx tsc --noEmit
node scripts/check-shots.mjs shots
npx remotion still src/index.ts Starter out/f120.png --frame=120 --gl=angle --scale=0.4 --log=error
```

`Starter` also takes input props for tuning: `--props='{"debugShot":"day-wide"}'` draws one shot alone, without its dissolves, and adding `"debugRig":"NIGHT"` lights it with that rig at full power.

## 6. Pilot, then the rest

```bash
node scripts/render.mjs Starter out/pilot.mp4 --frames=0-210
```

Show the creator. Fix what they say, then build the remaining shots and check a contact sheet after each block. The finish is in `references/qa-and-judging.md`, and the bar for a finished story is a total of at least 8 on picture and on animation. Expect a new story to find things `references/known-gaps.md` does not list.

A later part in the same series keeps its cast, sets and rigs, so step 5 is mostly new shots and new acting.
