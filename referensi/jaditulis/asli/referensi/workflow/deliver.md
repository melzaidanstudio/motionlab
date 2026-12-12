# Workflow: video approval → cover → captions (the end of the job)

`PY` = `%USERPROFILE%\.jaditulis\venv\Scripts\python.exe` · `SK` = this skill's `scripts\` folder. (macOS: `PY` = `~/.jaditulis/venv/bin/python`, `SK` = `~/.claude/skills/jaditulis/scripts`.)

## 1. Video approval
Send the video (`cepat/<slug>-1.15x-9x16.mp4`, voice + SFX, no backsound) with SendUserFile and two or three plain lines (what happens in it, its length). Then AskUserQuestion **"Videonya sudah oke?"** → `Approve, lanjut cover & caption (Recommended)` / `Revisi dulu` (click; never ask them to type yes/no). Revisi: ask what to change in their own words ("bagian mana yang mau diubah?"), change only that (`workflow/build.md` → Revisions, `--tag v2`), send again, ask again. No cover or caption before "Oke".

If the script wording changed during revisions, update the package first (`script-detail.md` §5/§6 + `script-ai-studio.txt` + `script.txt`, a line in §7).

## 2. Cover (poster, required)
The format and its frame rule are in `coretan/visual.md` → The cover (a real full scene + `posterHeader`, **no overlay of any kind: no white wash, no gradient, no band**; the title reads because the frame is composed with calm background behind it). Add `poster()` to the last scene file, rebuild (`mv.py build template.html words.json anim.html` in the folder), then `PY SK/finish.py <slug> --cover <T> --cover-title "Kok AirPods bisa bikin kereta *sunyi*?" --cover-sub "Intip dalemnya!"`. Read `cover.jpg` yourself and redo until it is as good as the best frame of the video and looks like a natural frame of it. Then send `cover.jpg` with SendUserFile.

## 3. Captions
Write all three, each in **its own ```text block** (easy to copy), a one-line label above each, casual Indonesian ("kamu", "nggak", "kayak"). Only facts that are in the video; every claim says who said it. Also save them to `<slug>/caption.txt` (the three blocks with their labels), so the customer finds them next to the video.
1. **Instagram Reels (long, 150–250 words)**: stands on its own, the answer is *not hidden*.
   - **Line 1 = title + answer**: everyday question, the concrete number, the answer after a colon. Never a vague teaser.
   - **Body**: 4–6 points, one idea each, as `1️⃣ 2️⃣ …` (steps), topic emoji or `•` (comparisons); short paragraphs, mechanism + a computed example.
   - **Label every number**: "hitungan kami", "perkiraan", or its origin/date; name each claim's source. Numbers get their everyday origin.
   - **One "Cek …" line** the viewer can do now. A short **catatan** in parentheses when a number varies by region/date.
   - **Closing**: "Simpan buat nanti, atau kirim ke temen yang …" (tailored) then a question for the comments.
   - `Sumber: …` from the `## Fakta` ledger (RESMI and MEDIA sources actually used; DIMODELKAN numbers labelled "hitungan kami"/"perkiraan"). Open each source before writing the caption when the ledger says "belum dicek": fix the citation, word the claim as the source does, and never present the video's analogy as a sourced fact. Then ~4 hashtags on one line (1–2 broad like `#faktaunik #edukasi`, the rest topic-specific).
   - Emoji only as point markers (plus 👇).
2. **TikTok (short)**: 2–3 sentences, ~25–45 words, no sources, no emoji points. The question/myth with the number → the answer + the one number that proves it → a one-word-answer question ("Kamu pakai yang mana?") or an action. When the video names a problem the viewer has, the action is the fix, not a question. 3–5 topic-specific hashtags; no `#fyp`/`#viral`.
3. **YouTube Shorts title** (on Shorts the title is often the only text people read):
   - **Hard limit: 100 characters**, counting spaces, emoji and ` #Shorts`. Count before sending.
   - **Sweet spot 40–70 characters**; the hook sits in the first ~40.
   - Everyday situation or object + the strange part as an open question or myth, with a concrete detail or number when there is one. **Never the answer**, no clickbait the video doesn't pay off.
   - Title Case, at most one emoji, no hashtag except an optional trailing ` #Shorts`.
   - **Exactly ONE title**, the best one: one line in its own ```text block, no alternatives.
   - Money is always rupiah (≈ when converted), in captions too.

## 4. Lessons, then done (stop here)
1. **Lessons pass** (`reference/lessons.md` → How): turn this chat's corrections, praise and choices into rules in the right files, back up the customer's lessons, tell them in 2–3 plain lines what was noted. Skip it only when the chat had no feedback at all.
2. One short closing message: the folder (full path) and what is in it: the video file name, `cover.jpg`, `caption.txt`. "Tinggal kamu upload sendiri ke TikTok / Reels / Shorts." Then stop. No posting schedule, no analytics, no how-to-upload, no offer to post anything. If the customer asks for a different caption tone or length, change it.
