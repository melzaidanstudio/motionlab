# Workflow: voice → word timings → report → approval

`PY` = `%USERPROFILE%\.jaditulis\venv\Scripts\python.exe` · `SK` = this skill's `scripts\` folder. (macOS: `PY` = `~/.jaditulis/venv/bin/python`, `SK` = `~/.claude/skills/jaditulis/scripts`.) Write paths in full.

After the customer approves the script there is **no question about how to make the voice**: it is always generated through the API with the voice from setup. Say it once, plainly: "Aku bikin suaranya sekarang ya (sekali generate)."

## 1. Generate (one call)
**Speko route** (`jt.py status` → "suara dibuat lewat: Speko"): make the voice with the Speko connector as in SKILL.md → "Voice through Speko", then `PY SK/prep.py <slug> --tighten --audio "<tool-results file>"`. Everything after that (gate, report, approval) is the same. Remake = another Speko call + `--audio`.
- **Gaya suara pelanggan (pelanggan, smartwatch-jantung-dan-tidur, 2026-11-14):** suara Autonoe, dan setiap panggilan `audio_synthesize` lewat Speko ikut membawa `"instructions"`: "Speak standard Indonesian with a neutral Jakarta accent: clear, modern, urban. No Javanese (medok) accent and no regional intonation at all. Tone: very cheerful, bright and upbeat, smiling while talking, playful and full of energy, like a fun young science creator on TikTok. Keep a lively pace and follow the expressive tags." Pelanggan: "jangan ada aksen Jawa, dan lebih ceria"; Zephyr dicoba lalu ditolak. Arahan ini tidak terbaca keras (dicek di laporan prep: tidak ada kata tambahan di awal).

The folder is `<work folder>/<slug>/` in the folder open in Claude (made at the script step with `jt.py new <slug>`). The approved tagged block is already in `script-ai-studio.txt` and the plain text in `script.txt`. Then (timeout 600000):
`PY SK/prep.py <slug> --tighten`
- **One generate only.** prep makes the voice once (`tts.py`, model `gemini-3.8-flash-tts`, the voice from setup), retries once by itself only if the file fails its self-check, aligns every word to the script (`align.py`, runs on any laptop), builds `words.json` and prints the report.
- `--tighten` trims pauses the script didn't ask for (silence only, crossfaded): after a tag ≤ 1.0 s, `...` 0.8 s, full stop 0.6 s, comma 0.4 s, mid-sentence 0.3 s, leading silence → 0.1 s. Pause too short → `prep.py <slug> --untighten`.
- Exit **2 = length gate** (voice over 177.5 s): don't use it. One line to the customer, cut the script (a beat or tags, not one word), show it, update the three files, rerun with `--new-take`.
- Exit **3 = voice failed**. The output has one plain line starting with KEY SALAH / SALDO HABIS / BATAS BELANJA / PENAGIHAN BELUM AKTIF / TERLALU SERING / NETWORK / NO KEY: pass that line on as it is (it already says the one step to take), plus the WhatsApp line from SKILL.md if it happens again. "check failed twice" → "Suaranya keluar rusak dua kali. Mau aku coba sekali lagi?" Never send `audio-bad.wav`. Never offer a manual way.
- Exit **4 = word alignment failed**: one line ("Pencocokan kata ke suara gagal"), look at the log tail yourself; if the tools are missing, run `PY SK/jt.py check-tools` and, if it fails, the installer again (`setup.md` step 1).

## 2. What happens inside (no customer action)
`align.py` = forced alignment of the known script (CPU, Whisper base): KBBI spelling, `-mu`/`-nya` merges, a word after a pause starts where the pause ends; a quick free pass first finds words the voice added. Output in `<slug>/_align/`.

## 3. Report and approval
The report: voice length, end of speech, video length (end + hold), word count, **only words that differ from the script**, alignment notes, pauses > 1 s, sound no word covers, and the `li wi:word@t0` listing (for you, never shown to the customer).
1. Fix tokens yourself if needed: `prep.py <slug> --fix "mengiraini=mengira ini|disinilah=di sinilah"` (space splits a token; saved in `fixes.json`; no new voice). Keep extra spoken words the voice added ("Huff,", "Hmm..."): they're in the audio, so they're in the subtitles. When clearly audible, add the row back to `words.tsv` and rerun `--fix` with the same fixes.
2. **A spoken tag name** in "extra (in audio, not in script)" (e.g. the voice said "short pause" aloud) = never ship it: tell the customer in one line and offer a remake.
3. Send `audio.wav` with SendUserFile, then **two or three plain lines**: how long the video will be, and anything off you noticed (in plain words). No pitch, tokens, tags or technical terms.
4. One AskUserQuestion: **"Suaranya sudah oke?"** → `Lanjut ke Story Board (Recommended)` / `Bikin ulang suara` (description: "generate lagi, kena biaya lagi (kira-kira Rp200-an)"). Remake → `prep.py <slug> --new-take --tighten`, then this step again. There is no backsound question and no take choice.
   - **Pelanggan (trik-psikologi-yang-terbukti, 2026-11-15): "mulai saat ini, pilihannya dalam fase ini adalah 'Lanjut ke Story Board' dan 'Bikin ulang suara'".** Exactly these two labels, every video. After the voice is approved the next step is the storyboard (SKILL.md flow step 3b), not the full video.

## Notes
- Voices vary a little between generates; that is normal, say so if the customer asks why a remake sounds different.
- `HTTP 429` with "spending cap" = the monthly spend limit the customer set in AI Studio, not a bug.
- `gemini-3.8-flash-tts` returns a complete WAV (header + data + C2PA chunk): `tts.py` saves it as-is and self-checks; only use audio that passed `check OK`.
- Pace varies per take (110 words + 4 tags ≈ 61 s; 98 words + 3 tags ≈ 48 s).
