# Captions and audio

The voice is recorded first, because it sets the whole timeline. Captions, shots, light and acting all hang off its word times.

## The API key

- The key lives only in a local `.env`, which is in `.gitignore`. `.env.example` lists the variable names.
- The creator fills it in themselves, with `node scripts/set-key.mjs` in their own terminal.
- Never ask for the key in chat, type it, print it, log it, pass it on a command line, commit it, or open `.env`.
- If a key ever reaches a log or a commit, tell the creator to revoke it and make a new one.

## Voice

Each `voice` value in `beats.json` needs `ELEVENLABS_<VOICE>_VOICE` in `.env`, for example `ELEVENLABS_NARRATOR_VOICE`. A line with voice `"silent"` is skipped by every voice script. Its length comes from `voice.json` or `hold`.

**Adding a voice id.** `set-key.mjs` saves only `ELEVENLABS_API_KEY`. Once the creator has picked a voice by ear, tell them the exact line to add, for example `ELEVENLABS_NARRATOR_VOICE=<id>`, or `ELEVENLABS_<NAME>_VOICE=<id>` for a character whose `voice` is `<name>`. They open `.env` in the project folder themselves, in Notepad on Windows or TextEdit on a Mac, add or change that line, and save. A voice id is not secret, so you may write it in chat. Never open, read or print `.env` to check it: run `node scripts/record-take.mjs <name> <voice> --check`, which names a missing line. It does not prove the id is right, so if a recording fails, ask the creator to look at the line again.

Recording spends the creator's credits. Ask first, and always `--check` first. Commercial use may depend on the plan, so tell the creator to check current ElevenLabs terms before earning from a video.

```bash
node scripts/make-voice.mjs <name> --list-voices     # voices in the account
node scripts/make-voice.mjs <name> --find-voices     # search the shared library
node scripts/record-take.mjs <name> narrator --check    # characters and credits, records nothing
node scripts/record-take.mjs <name> narrator --record   # one take, spends credits
node scripts/find-speech.mjs voice-takes/narrator.wav [thresholdDb] [minGap]
node scripts/cut-take.mjs <name> voice-takes/narrator.wav narrator-cues.json
node scripts/align-words.mjs <name>
```

- You cannot hear audio. Give the creator preview links and let them choose by ear.
- Record one continuous take per voice. Line-by-line requests drift in tone. `make-voice.mjs <name> --elevenlabs --voice=<id>` is for a small fix.
- `narrator-cues.json` sits in `<story>/` and maps line ids to seconds in the take: `{ "b01": [0.10, 2.00] }`. Check every line, because one line can show as two stretches.
- `cut-take.mjs` writes `public/voice/<name>/<id>.mp3` and updates `voice.json`. Its `volume=5.5dB` was set for one take, so check it on a new one.
- `align-words.mjs` writes `words.json`. `--energy` splits by loudness with no network, which is rough. Add beat ids to redo only those. Do not run it twice by accident.
- Mark stressed words with `*asterisks*` in `text`. An optional `speak` field replaces what is said.

**Keeping one voice the same.** Never pitch-shift a voice to match. Short standalone requests come out sounding different from a long take, so to add or replace lines, record them at the end of a fresh full take of the script, cut them with a cue file, and align only those lines: `node scripts/align-words.mjs <name> <id> <id>`. For a character line that has to carry feeling, use the model's emotion tags and lower `stability`.

For a language other than Indonesian, set `ELEVENLABS_LANGUAGE` in `.env` to its code.

After alignment, name the words in `W` (`references/new-story.md`). Mounting the voice is done for you in `Starter.tsx`, from `public/voice/<STORY_ID>/<line id>.mp3`.

## Captions

`src/template/Caption.tsx`, mounted once in `Starter.tsx`, outside any `Sequence`, above the picture.

| Rule | Value |
|---|---|
| Words per card | One by default. A function word joins its neighbour if the card stays at 16 characters and 4 syllables or fewer |
| Punctuation | A card never crosses a comma or full stop |
| Timing | Appears 3 frames before its word, stays until the next card |
| Swap | Hard one-frame replace. No fade, scale or slide |
| Dissolves | Captions stay fully white and sharp above them |
| Position | Centred at x 540, baseline y 1376, fixed for the whole video |
| Style | `CAPTION` in `src/template/theme.ts`: size, weight, fill and stroke. The style profile sets them |
| End | An empty card at the first frame of the fade |

Always time from `words.json`. Never split by character share.

**Join words.** The default is Indonesian: `ini itu` join the word before, `di ke dari yang` join the word after. For another language, pass `join={{ trailing: [...], leading: [...] }}` to `<Caption>`, and change `syllables` in `Caption.tsx`. `src/template/theme.ts` loads only the Latin subset of its font, so for another alphabet load a font and a subset that cover it. `align-words.mjs` splits on spaces.

**Text never covers a character.** The test is the word's own box plus 16 px, on every frame. A figure, table or prop may reach the caption band's height beside the word.

```bash
node scripts/check-text-clear.mjs                     # exits 0 clear, 1 touching, 2 could not check
node scripts/check-text-clear.mjs --frames=60-90
```

It renders the `CaptionMask` composition at half size, with every figure flat red and every word flat green, and lists every frame where they meet, with coordinates. If a frame fails, move the camera or the acting, never the caption.

It cannot see a character painted into the set. Only figures drawn by `RichFigure` count, including their hands and props.

Safe areas at 1080x1920: key text at least 80 px from the sides, top labels at y 168 or lower, and nothing else in the caption band. Keep story text out of the region below y 1400, where platform buttons sit.

## Sound

`make-audio.mjs` writes these to `public/audio/` from code, with no key and no cost: `rain drone hit cempala gong saron1 saron2 saron3 saron4 saron5 buzz msg swell thunder whoosh`. Run it once after `npm ci`, then set `HAS_SOUND` to `true` in `<story>/sound.ts`. A named file that is missing stops the render.

`sound.ts` holds `BEDS`, each with a `volume(frame)` function, and `SFX`, each with `at` as an absolute frame. Anchor both to `W`. Match the palette to the story. Metal bars and gongs are a local flavour, and they stay subtle like any other cultural hint.

Voice stays at volume 1 and everything else sits under it. Levels used so far:

| Sound | Volume |
|---|---|
| Rain bed | 0.09 |
| Drone bed | 0.16 |
| Whoosh under a dissolve | 0.28-0.30 |
| Hit on a word | 0.30-0.45 |
| Gong | 0.28-0.45 |
| Thunder, deep hit | 0.50 |
| Phone buzz | 0.30 |
| Swell under a closing line | 0.12 |

Put SFX on word frames, never on evenly spaced times. Remove a whoosh if its camera move is gone.

## Mastering

`node scripts/render.mjs` does this: it renders, then applies `volume=2dB,alimiter=limit=0.8:level=false`, AAC at 192k and faststart, copying the video. Then measure:

```bash
ffmpeg -hide_banner -i out/final.mp4 -af ebur128=peak=true -f null - 2>&1 | tail -14
```

| Measure | Aim |
|---|---|
| Integrated loudness | -16 to -14 LUFS, a common short-form range and not a platform rule |
| Loudness range | Under about 6 LU |
| True peak | -1.0 dBFS or lower |

To adjust, change the `volume=` value in `scripts/render.mjs` by the difference and render again. AAC adds about 0.5 dB of true peak above the limiter, so leave room. Do not loudnorm the voice against the beds, because it lifts the bed in the gaps.

You cannot hear the result. Say so, give the measurements, and ask the creator to listen once on a phone.
