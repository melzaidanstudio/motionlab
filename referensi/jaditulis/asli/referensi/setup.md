# Setup (first time, resumable, never asked again once done)

`PY` = `%USERPROFILE%\.jaditulis\venv\Scripts\python.exe` · `SK` = this skill's `scripts\` folder (full path).
**macOS:** `PY` = `~/.jaditulis/venv/bin/python`, `SK` = `~/.claude/skills/jaditulis/scripts`. Step 1 runs `bash "SK/install.sh"` (no Microsoft component, no administrator window: leave that sentence out), step 2 runs `bash "SK/jt_setkey.sh"` (a macOS dialog with a hidden box, same outputs). Everything else is identical.

## Rules for the whole setup
- **Ask once, then go.** Before step 1 (installing tools), show the customer what will be installed, its size and where it comes from (`PASANG.md` → "Yang dipasang"). Then ask once with a click (AskUserQuestion) "Pasang alat-alatnya sekarang?": `Pasang sekarang` / `Nanti dulu`. After a yes, run the steps one after another without asking again between them; say in one line what each step is doing. `Nanti dulu` → stop; "setup" starts it again later. Steps that install nothing (checking the saved marker, setting the voice) need no question. Windows may show its own administrator prompt for the Microsoft component; the customer decides there themselves.
- **Everything the customer reads is Indonesian, short, plain.** No English narration between steps, no "Read script references", no file names except the path of a finished video's folder. Never use the words "model suara", torch, Python, venv, PyPI, .env. The plain names for the tools are fixed in `PASANG.md` (table "Kalimat untuk pelanggan"); use them as written.
- Choices are **clicks** (AskUserQuestion), never "ketik nomornya". Free typing only for a topic, the customer's own script, or revision notes.
- **Three steps only:** tools → API Key → voice. **No sample video at the end** (customer, 2026-11-16: "setiap instal skill, langsung bikin video sample, hilangkan"); setup is finished the moment the voice is chosen. **No question about where to save**: results go in the folder open in Claude (`SKILL.md` → Where the videos go).

## 0. Where am I? (silent)
If `PY` does not exist → start at step 1. Else run `PY SK/jt.py ready`: `done` → setup is finished, say nothing about it, go straight to what the customer asked. `NEXT: <step>` → continue at that step (tools · key · voice). A step the customer wants to change later: "ganti suara" → step 3, "ganti key" → step 2, "ulangi setup" → step 1 then onwards (saved answers are kept unless they ask to change them). (A results folder saved by an older version is ignored and never asked about.) "ganti folder hasil" → one line: "Hasilnya selalu disimpan di folder yang sedang terbuka di Claude. Mau di tempat lain? Buka folder itu lewat Local → Open folder…."

First setup turn, one line: "Aku siapin semuanya dulu ya: pasang alat, API Key, lalu atur suara."

## 1. Tools (automatic)
After the customer chose `Pasang sekarang`, say once (from `PASANG.md`): "Langkah 1: aku pasang alat-alatnya. Totalnya sekitar 1 GB dan butuh beberapa menit. Isinya: mesin yang menjalankan skill ini, alat pencocok kata dengan suara (supaya caption dan animasi muncul tepat saat kata diucapkan), browser tak terlihat untuk menggambar animasinya jadi video, dan alat penyusun video dan suara. Kalau komputermu belum punya komponen Windows resmi dari Microsoft yang dibutuhkan, nanti muncul jendela izin administrator: klik **Yes**."
Run in the background (timeout 600000): `powershell -NoProfile -ExecutionPolicy Bypass -File "SK\install.ps1"` (`-ExecutionPolicy Bypass` applies only to this one PowerShell process so it can run the skill's own script; it does not change the computer's policy. The script itself is readable in the skill folder.)
- It checks the Microsoft Visual C++ component first and installs it when missing; Windows shows its administrator prompt and the customer approves it with Yes (the only part that needs administrator rights), then everything else for this user only, into `%USERPROFILE%\.jaditulis\`. It prints one `OK <plain name>` line per step and ends `SELESAI …`.
- On `GAGAL …` + `LANGKAH …`: tell the customer the LANGKAH in plain words; fix what you can yourself (rerun once after a network blip; the installer skips what is already there). Still failing → the WhatsApp line from SKILL.md.
- Done: "Alat sudah terpasang semua."

## 2. API Key: the hidden input window
**Speko route** (`jt.py status` says "suara dibuat lewat: Speko"): skip this step entirely; `use-speko` already marked it done. Never ask for an AI Studio key then.

Say: "Langkah 2: buka Google AI Studio dan buat API Key (caranya ada di video 3). Sebentar lagi muncul **jendela kecil**; tempel key-nya di situ lalu klik OK."
Run (foreground, timeout 600000): `powershell -NoProfile -ExecutionPolicy Bypass -STA -File "SK\jt_setkey.ps1"`. It shows a small always-on-top Windows window with a hidden (dotted) box; the key goes straight into the settings file. You never see it and it never enters the chat.
- `KEY_SAVED` → `PY SK/jt.py test-key` (one tiny request, well under Rp10). `OK` → "Key tersimpan dan aktif. Nggak perlu dikirim lagi." `GAGAL` → its LANGKAH line in plain words, then open the window again when they are ready.
- `CANCELLED` or `EMPTY` → "Oke. Kalau belum punya key, tonton video 3 dulu, lalu bilang **lanjut setup**." Stop the turn (setup resumes here).
- **Never judge the key's shape** (keys come as `AIza…`, `AQ.…` with dots, and more). The only check is the real test request.
- Fallback, only if the window fails (`WINDOW_FAILED`, e.g. a remote screen): AskUserQuestion "Jendela key tidak bisa muncul. Tempel key-nya lewat kotak **Other** di bawah ini ya (catatan: key akan tersimpan di riwayat chat; setelah setup kamu bisa hapus key itu dan buat yang baru)." with one option "Nanti aja" ; the pasted text goes in by piping: `'<key>' | & "PY" "SK\jt.py" save-key`, then `test-key`. Never repeat, quote or summarise the key.

**Keep the task list truthful (rekaman 13 Nov 2026: all five steps showed ✓ while the voice had not been chosen yet).** Mark a step done only when it is really done. Never tick a step that is still waiting for the customer.

## 3. Voice (no samples, no question)
There are **no voice samples** in this skill (removed 2026-11-16 at the customer's request). The voice is always the customer's own: **Autonoe** (cheerful young woman, made through Speko with the instructions in `workflow/audio.md` → "Gaya suara pelanggan"). Run `PY SK/jt.py set-voice Autonoe` and say nothing about choosing.
- `SETUP SELESAI` → setup is finished (no sample video; never render one). Say: "**Setup selesai!** Video-videomu nanti disimpan di folder yang sedang terbuka di Claude, satu folder per video. Semua pengaturan sudah tersimpan, nggak akan ditanya lagi kecuali kamu minta ganti. Mau bikin video tentang apa?"
- `NEXT: <step>` → go to that step (e.g. the key), then finish there.
- **"ganti suara"** later: the customer names a Gemini voice, or asks for options → one click question with voice names from `scripts/jt_config.py` → `VOICES` (no samples to play). Then `set-voice <name>`; they hear it at the next video's voice step ("Suaranya sudah oke?").
