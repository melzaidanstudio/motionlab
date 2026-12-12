# The script package: `<slug>/script-detail.md` (one format, every video)

The script step's whole output lives in one file, so any later session (audio, build, a revision, a different chat) can open the folder and continue without asking anything. Fill **every** section; write "—" only where a field truly doesn't apply, never leave a heading out. Headings and field names stay exactly as below (other sessions look for them). Content in casual Indonesian; numbers as digits except in §5.

Files in `<work folder>/<slug>/` (the folder open in Claude):
- `script-detail.md`: the package below.
- `script-ai-studio.txt`: §5's block only (tagged, numbers spelled out). What prep reads.
- `script.txt`: §6's text only (digits, no tags).

**When to write:** save the package the first time the script is shown (`status_script: draft`), overwrite it on every revision, set `status_script: approved` when the customer okays it. A batch: one package per topic. The three files always say the same words; when one changes, change all three.

---

(The outer `~~~~` fence only marks the template; the file itself starts at `---`.)

~~~~markdown
---
slug: <slug>
judul: <the topic as a question>
sumber_topik: customer | saran | naskah-customer
mood: default | horror        # shared/mood-profiles.md; default unless the topic itself carries the mood
durasi_rekomendasi: <s>       # e.g. 75
words: <n>                    # spoken words, numbers spelled out
tags: <n>
status_script: draft | approved
audio: belum                  # a later session finds script-ready folders by: this file + no audio.wav
updated: <YYYY-MM-DD>
---

# <judul pendek>

## 0. Ringkasan
- **Angle:** <one sentence: what the video makes the viewer feel/learn>
- **Durasi rekomendasi:** ±<n> detik, <one-line reason>
- **Hook:** "<first line>" (mekanisme: <curiosity / contrast / …>)
- **Gong / puncak:** <the moment + at what %>
- **Ending:** "<last line>" · loop ke hook: ya / tidak (<why not>) · **loop test:** "<last line> <first line>" (must read as one sentence)
- **Terus gimana:** "<the line in the video that says what to do>" (penonton punya masalah = wajib, `script/common.md` §3) · "— topik penasaran" kalau nggak ada masalah yang perlu diatasi

## 1. Riset
**Fakta inti:** <the core fact in 2–3 sentences, correct version>. **Koreksi:** <what common belief was wrong/oversimplified, or "—">.

### Fakta
| klaim | angka | tier | sumber |
|---|---|---|---|
| … | … | RESMI / MEDIA / DIMODELKAN | <name + link> |

**Detail yang orang belum tahu:** <1–2 specifics used, with which row above backs them>
**Analogi sehari-hari:** <the comparison(s) used, and for which number/mechanism>
**Sengaja tidak dipakai:** <claims found but dropped (unverifiable, wrong, too much), one line each, so nobody re-adds them>

## 2. Hook, gong, ending (pilihan)
| | kandidat | mekanisme | dipilih? alasan |
|---|---|---|---|
| hook 1 | … | … | … |
| hook 2 | … | … | … |
| hook 3 | … | … | … |
| gong A / B | … | | … |
**Beda dari video sebelumnya:** <which earlier hooks it avoids sounding like, or "—">

## 3. Beat sheet
Times are estimates from the word budget (~1.9 words/s + ~0.5 s per tag + ~0.6 s per full stop); the build step re-keys them to real word times after the audio.

| # | waktu | energi | script (digits, no tags) | teks di layar | visual & motion | shot | palette · SEM | SFX | alasan scene ini ada |
|---|---|---|---|---|---|---|---|---|---|

**visual & motion** says what is drawn, what moves and on which word ("panci dipotong, air naik ke garis 100°C di 'mentok'"), enough for a session that never saw this chat to draw it.

## 4. Rencana motion
- **Pemeran / objek-karakter:** <who appears, `cast` + key `pose` changes, which object gets eyes and when>
- **Palette per babak:** <max 3, act boundaries>
- **Transisi antar babak:** <whip / matchCut / iris / rewind … at which beat>
- **Treatment judul:** <per beat: kicker / blockTitle / bigNum / revealWords; slamWord only on the gong>
- **Visual puncak:** <the biggest visual + its SFX + the `drop`>
- **HUD / readout:** <if any: what it measures, or "—">
- **Shot check:** neighbours never share a size; ECU at beat <#>, XLS at beat <#>
- **Loop ending:** last shot = frame 1 (<describe>), no end card
- **Cover:** frame ≈<beat/second> · the scene for the poster (most important/striking) · title "<3–7 words with one *key* word>"


## 5. Naskah suara (versi bertag)
<words> kata · <tags> tag · peta energi: <beat energies in order, e.g. penasaran → tegang → kaget → misterius → heboh → lucu>
```text
<the tagged block, numbers spelled out, exactly as in script-ai-studio.txt>
```

## 6. Teks polos
```text
<plain voice-over, digits, no tags, exactly as in script.txt>
```

## 7. Catatan untuk session berikutnya
- **Keputusan pelanggan:** <what the customer chose or rejected in this chat, e.g. "hook 1 ditolak: terlalu kalem">
- **Terbuka:** <anything still to decide/verify, or "—">
- **Riwayat revisi:** <YYYY-MM-DD: what changed>
~~~~
