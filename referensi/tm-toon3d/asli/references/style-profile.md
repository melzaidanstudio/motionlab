# Style profile

Each creator gets their own look, so two creators using this skill do not make videos that look alike. Do this once, before the first project. Talk to the creator in their own language.

The profile covers looks only. It holds no story ideas and no story format.

## Where it lives

`<root>/style-profile.md`, in the folder where the creator keeps their projects. Read it at the start of every project. If it is missing, make it.

## Ask, a few questions at a time

Offer two or three concrete choices each time, and accept the creator's own.

| Setting | Ask for |
|---|---|
| Language | The language of the voice and captions |
| Place | Where the videos are set: country, city or village, era |
| Mood of the light | Which is usual: warm and cosy, cold and tense, bright and clean, or something else |
| Colours | Three or four colours they want people to remember |
| Type | A font they like, or the feel of it: friendly, sharp, handwritten |
| Captions | Colour of the words and of the outline, and size |
| Cast | Age, skin tones, hair, everyday clothes |
| Face shape and line | Round or angular, thick or thin outline, large or small eyes |

Write the answers down, with the values chosen. Show the file to the creator and get a yes.

## Before every new video: the video brief

The profile is the creator's usual look. Every new video still starts with a short brief, before the script is broken into lines and before anything is built. Never skip it, even when a profile exists, and never fill it in on the creator's behalf.

Ask in the creator's language, two or three questions per message, and offer two to four concrete choices for each, with the profile's value marked as the default ("sama seperti biasa"). Wait for the answers.

| Ask | Choices to offer |
|---|---|
| Look of this video | The usual profile, or a variation: warmer, darker, brighter, more muted |
| Font for the captions | The profile's font, or two or three Google fonts that fit the mood, each named with its feel (friendly, sharp, handwritten, bold) |
| Caption colour and size | The profile's, or a variation that fits this video's light |
| Place and time of day | Indoor or outdoor; morning, noon, dusk, night. Name the closest shipped set |
| Mood of the light per part | What really lights each part: sun, a lamp, a torch, the moon |
| Characters | Who appears, and what each wears and looks like. Reuse the profile's cast or describe new people |
| Voice | Narrator only, or characters too; male or female; the feel of the voice; language |
| Length and format | About how long. Vertical 1080x1920 unless the creator asks otherwise |
| Background sound | None, quiet ambience, or ambience plus effects on key words |

Then write the answers into `<story>/brief.md`, show it as a short list, and ask for a yes. Build only after the yes. A change to the font or the colours for this video only goes into that project's `src/template/theme.ts`, not into the profile, unless the creator says to keep it.

## Apply it

Each new project starts from the template's neutral defaults. Apply the profile before step 3 of `references/new-story.md`.

| Setting | Where |
|---|---|
| Colours | `COLOR` in `src/template/theme.ts` |
| Captions | `CAPTION` in `src/template/theme.ts` |
| Font | The `loadFont` import in `src/template/theme.ts`, from `@remotion/google-fonts`. Pick one with weights 600 and 800. Then replace the family name `"Barlow"` wherever it is typed in canvas code. `grep -rn Barlow src` lists them. A wrong family name silently falls back to another font (`references/pitfalls.md`) |
| Caption words that join | The `join` prop on `Caption`, for any language but Indonesian (`references/captions-and-audio.md`) |
| Voice language | `ELEVENLABS_LANGUAGE` in `.env`. The creator adds it with their own editor |
| Cast | `CAST` in `<story>/cast.ts`, from the cast answers (`references/acting.md`) |
| Face shape and line | The face and ink values in `src/world/Character.tsx`. Show close-up crops after any change |
| Place and light | Sets and rigs of each story (`references/building-sets.md`, `references/light-rigs.md`) |

Run `npx tsc --noEmit` and render one still. Show it to the creator before going further.

## Rules

- If the creator names another channel to copy, take technique only. Never copy its characters, designs, palette, logo or catchphrases.
- The profile changes the look. It does not change the style direction in `SKILL.md`, the checks or the quality bar.
