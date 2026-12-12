# Script: shared rules

Read this, then `script/style1-flat-cartoon.md` (script craft only) and `coretan/visual.md` (the motion plan in the package needs its beat-sheet rules). Then `script/template.md`, the format everything is saved in. Nothing else is needed to write a script. The style files win on anything they set differently.

**The script step delivers a complete package**, not only a voice-over: research, hook options, a timed beat sheet with the motion for every beat, a motion plan, the expressive AI Studio block and the plain text, all in `<slug>/script-detail.md` (`script/template.md`). A later session in another chat must be able to make the audio and the video from that file alone.

## 0. Before writing
- **The topic** comes from the customer in one of three ways: (a) they name it ("bikin video tentang cegukan"); (b) they ask for ideas: offer 3–5 everyday topics as short questions (one AskUserQuestion), they pick one (pelanggan, 2026-11-15: "Buat judul 'gimana sih caranya?'" — for this customer, frame ideas as a "Gimana sih caranya …?" question about how an everyday animal, food or object works, and say the series title in the hook question; when they pick several, make them one after another); (c) they paste their own script: keep their idea, order and wording where it works, then check every fact, fix what is wrong, make it expressive (§4), add the loop ending, and say in one or two plain lines what you changed and why. Check the fact in every case; if the common belief is wrong or oversimplified, script the correct version and say so in one line. Don't read the title out: it often gives the answer away.
- **Never ask about style, format, length options, backsound or voice here.** 9:16 short, the voice from setup, no backsound.

## 1. Fact ledger (before a word of script)
List every number and specific claim the video will use, each with a tier and a source:
- **RESMI**: from the source itself: a standard (SNI, IEC), a datasheet, a manufacturer's manual or brochure, an agency (BMKG, PLN, NASA), a paper.
- **MEDIA**: news outlet, review, forum, secondary article. Can be spoken, but loosely ("sekitar", "katanya"), with a source in the caption.
- **DIMODELKAN**: computed or estimated by us to drive the animation (a speed, an rpm, a count, a scale). **Never spoken as fact**; on screen only with "≈" or "*ilustrasi".

**Money is always rupiah, on screen and in the voice and captions** (JadiTulis, #69: "jangan pake US dolar sama sekali, ini buat indo"): convert a foreign figure and mark it "≈" (`≈ Rp18 TRILIUN`), never US$, dolar or a double label like `US$1 M (≈ Rp16 T)`. The original currency stays only in the §1 fact table and the source. Use one figure for one thing across the video. `mv.py build` warns on US$/USD/dolar in scene files.

**Read a study's percentage in its own direction** (kehujanan, 2026-11-09: "the walker's suit held 40 % more water" had been ledgered as "the runner got 40 % less", which is really ~29 % less). Check the source's wording before the number reaches a script or caption. A number with no tier doesn't go in the video. If the research changes the punchline, change the punchline: a true weaker gong beats a wrong strong one. Keep it as a table (`klaim · angka · tier · sumber`, with links) under `### Fakta` in the package's §1 Riset, together with the corrected core fact, the details and analogies used, and the claims dropped (so nobody re-adds them). Show 3–8 rows to JadiTulis. The caption's `Sumber:` line comes from it. For a script-ready folder in an older format (no `Fakta`, no §4): fill the missing sections from the existing script without rewriting it, and flag any spoken number that turns out DIMODELKAN or wrong.

## 2. Length (hard rules)
**User's guide first (`panduan-60-detik.md`, 14 Nov 2026):** the default target is ±60 s in its five-part structure; the longer ranges below apply only when the cause-and-effect chain truly does not fit 2–3 steps (say why in one line). The 180 s ceiling stays.

- **The final video is never longer than 180.0 s.** Video = end of speech + 2.5 s hold, so the voice must end by **177.5 s**. A ceiling, not a target.
- **Pick a recommended length per video** and state it with a one-line reason above the script ("Durasi rekomendasi ±90 detik: ada 10 tahap, tiap tahap butuh jeda buat animasinya"). Ideal ≈ 1 minute, but never cut the steps that make it clear (rejected before: "banyak yang dipotong, jadi ga jelas"), and never pad. Guide: one fact + one twist 45–65 s · a mechanism or multi-step story 65–90 s · a timeline/simulation with many stages, or a longer reference, 80–120 s · past 120 s only when every beat earns its place.
- **Word budget at the expressive pace, ~1.9 words/s:** words ≈ target seconds × 1.8, numbers counted as spelled out.
- **Tags: ~1 per 8–9 s** (7–8 for a minute, 10–11 for 90 s; see §4.0 minimums). Each `<short pause>`, `<gasp>`, `<chuckle>` costs ~0.5 s; one after the last word pushes the end later.
- **Full stops cost ~0.6 s each.** Place them on purpose where the drama needs a pause.
- Extra time buys clarity and breathing room (a `<short pause>` right after an impact or a reveal), not more facts.

## 3. Shared craft (the style file adds its own formula on top)
- **Every scene earns its place**: each has a clear reason to be on screen. No reason → cut it.
- **The voice says only what the story needs.** Supporting numbers, names, dates and local anchors the viewer can read go in *teks di layar*, not the spoken line.
- **A number never comes alone**: give its easy everyday origin ("8 menit" → because light is fast but the sun is far), or turn it into something the viewer can see.
- **Explain with a picture**: one everyday comparison beats three technical sentences ("kayak penonton konser", "kayak alur ban").
- **Something they didn't know**: 1–2 specific details beyond the Deskripsi (a name, a year, an exact number, a real case). Ledgered like everything else.
- **Answer the felt effect, not only the visible one** (JadiTulis, #59 kerokan): when the title or the viewer's obvious follow-up asks how something *feels* ("kenapa enak?", "kenapa sakit?"), "kapiler pecah, darah keluar" is not the answer. Give the concrete body mechanisms behind the feeling (warmth from blood flow, cells and substances released, nerves, hormones), 2–4 of them, each one sentence + one picture, each tiered in the ledger (animal-only studies said as "di studi tikus").
- **The answer is clearly told (JadiTulis #63 DOMS, 2026-11-01):** past scripts were good, but sometimes the viewer still didn't know the answer to the title at the end ("apa yang mau kita cari tahu nggak jelas diberitahu"). Somewhere in the video, said plainly, the viewer must hear the answer to the title's question (what it is, why it happens, and for body/health topics what happens next or what to do, where that's what people want to know). Where and how is free: woven into the story, a short "Jadi…" line, a recap card on screen, whatever fits the script. **Not a fixed beat or checklist** (JadiTulis: "jangan terlalu strict, takutnya script jadi jelek"). Self-test only: after watching, could a viewer answer the title's question out loud?
- **A problem the viewer has needs a "terus gimana?" (JadiTulis + TikTok comments, #71: "dan ga ada solusi? so what this video for?", "solusi gmn ya? kerasa juga di aku"):** when the video tells viewers they have a problem (body, health, money, daily life), the **video itself** gives 1–3 concrete things they can do, each ledgered. JadiTulis's verdict on #71: "videonya berarti kurang jelas". These do not count: a condition ("tidurnya harus cukup lama dan nggak dipotong"), "periksa ke dokter" alone, a tip only in the caption or a pinned comment, a note on screen too briefly to read. A linked reference without a fix doesn't excuse it: this is the one addition allowed in the voice (§0). Prefer a spoken line with its picture, after the answer and before the loop line; on screen only if it holds ≥ 3 s per tip. Where and how is free, in the story's own world (#71 would be: HP di-silent → the kicks stop, the glass drains). Pure curiosity topics (space, animals, how a thing works) don't need one. Self-test: with the caption hidden, can the viewer name one thing to try?
- **Every line follows from the one before (JadiTulis #63):** "…turun tangga NYIKSA! Pahamu ngerem badanmu…" → "Lecet sekecil itu belum kerasa. Malamnya, tim perbaikan datang…" read as a jump ("ini maksudnya apa? nggak nyambung"). When the story returns to an earlier question after a side beat, say the bridge out loud ("Oke, ototmu lecet. Tapi kok sakitnya nunggu BESOK?"), and use plain words over a metaphor the viewer has to decode. Read each pair of neighbouring lines in sequence: does the second answer, continue or contrast the first?
- **Only words and myths the viewer already uses (JadiTulis #63):** a myth, suspect or "kata orang" line must be something a layperson actually says ("ototmu kaget", "masuk angin"), never a term they don't know ("asam laktat" was rejected: "kita aja nggak ngerti itu apa"). A technical myth goes to the caption.
- **An analogy must match the mechanism literally (JadiTulis #63):** "alarm kebakaran bunyi gara-gara asap obat nyamuk" for oversensitive nerves was rejected as "nggak nyambung, nggak masuk akal". Pick the everyday thing that behaves the *same way* and that the viewer has felt (DOMS = memar: diam nggak kerasa, dipencet nyut-nyutan). Test: say "X itu persis kayak Y karena keduanya …": if the "karena" needs explaining, pick another.
- **Quiz options are literally true**: the option the narrator confirms must be exactly right ("ngeroknya *terlalu* keras", not "*makin* keras"; JadiTulis, #59). Read the winning option as a standalone claim before showing it.
- **Story, not lesson**: fact → mechanism → reason in that order reads like school. Tell it with stakes, a joke, a twist.
- **Natural Indonesian**, casual ("kamu", "nggak", "kayak"), short concrete sentences, never stiff or listy.
- **Local to Indonesian viewers (JadiTulis, #60):** a reference's foreign props or settings get an Indonesian stand-in the viewer has lived (golf club at a storm → layangan in a storm; "jacuzzi" → "air hangat"). A short reaction names who reacts ("Mereka BOSEN" → "Hiunya malah BOSEN"). A comparison *we* add to explain a number is read aloud as a sentence before it is kept: "segitu lagi umur Bumi sekarang" read as a stiff literal phrase and was rewritten as "hampir sama lamanya kayak seluruh umur Bumi sampai hari ini".
- **"Prasmanan" untuk pelanggan ini = restoran ambil lauk sendiri, bayar di kasir di akhir** (warung nasi ampera / warteg / rumah makan prasmanan), **bukan meja prasmanan kondangan** (pelanggan, lapar-dan-prasmanan, 2026-11-15: "Bukan meja prasmanan pas kondangan. Tapi restoran yang cara pesennya ambil lauk sendiri, lalu bayar di akhir. Semacam warung nasi ampera, impulse buying"). Topik prasmanan/impulse buying makan = latar warung itu, dengan sudut uang (kaget di kasir), bukan cuma porsi.
- **Julukan tokoh pakai kata sehari-hari, bukan istilah KBBI yang jarang dipakai (pelanggan, asal-mula-dracula, 2026-11-15: "'vlad si penyula' ganti jadi 'vlad si penombak'").** Terjemahan julukan/gelar asing (Țepeș, "the Impaler") memakai kata yang langsung dimengerti penonton; arti harfiahnya cukup di §1 Fakta dan caption bila perlu.
- **Re-cast reference examples for Indonesian viewers (JadiTulis, 2026-11-01):** Indonesians keep cats far more than dogs, so a pets script starts with the cat, then the dog; an animal the viewer does not know (gagak, raccoon) becomes "burung" / a local stand-in.
- **Overused**: "Pernah perhatiin…?", "Tahukah kamu…", "Gini gampangnya", "Satu lagi:", a spoken "Bonus:", a "Jadi…" summary ending, and **"Satu: … Dua: … Tiga: …" enumerations**. Fine once in a while, never the default.
- **Loop ending**: the last line runs straight back into the first, so on restart the two read as one sentence (ending "…makanya tiap kali dia bunyi *klik*," → hook "Rice cooker nggak tahu kapan nasimu matang."). The punchline lands first; the loop is how it's phrased. If a loop bends the punchline, keep the punchline and say so in one line.
  - **Pelanggan (smartwatch-jantung-dan-tidur, 2026-11-14): jangan akhiri naskah dengan kata sambung menggantung** ("makanya tiap kali", "sampai"): pelanggan membuang keduanya. Kalimat terakhir selesai utuh (boleh ditutup "..."), dan loop cukup lewat gambar (frame terakhir = frame 0). Loop test di §0 ditulis apa adanya dengan catatan "nyambung sebagai jeda".
  - **Loop test (required, written in §0):** paste the last line and the first line together as one sentence, `"<last line> <first line>"`. It must read as ONE natural sentence: the last line ends open (a comma, "tiap kali", "makanya", "dan", never a full stop that closes the thought) and the first line finishes it. Failed on #51: "…suaranya cuma dihapus, sebelum sampai ke kupingmu." + "Kereta lagi bising banget." (two separate sentences, so the replay jumps). Would pass: "…suaranya cuma dihapus, tiap kali" + "kereta lagi bising banget."

## 4. The voice: never flat (hard rule)
The TTS (Gemini, the voice chosen at setup) has no mood setting: plain text comes out as neutral narration, and JadiTulis hears it as boring ("terlalu flat", "kurang excitement"). The tagged block must carry the whole performance. These rules are checked, not suggested.

**4.0 Minimum expressiveness (hard rule, JadiTulis 2026-10-29: "kurang ekspresif… kalau nggak ekspresif kedengeran konstan dan membosankan").** The tagged block is a performance, not a read-out. A draft with only CAPS and `!` is still flat. Every tagged block must have, counted before showing it:
- **Tags: ~1 per 8–9 s** (≥ 8 in 70 s, ≥ 10 in 90 s), spread over the whole video, using the variety (`<gasp>`, `<chuckle>`, `<laugh>`, `<phew>`, `<tsk>`, `<pff>`, `<sigh>`, `<short pause>`), never the same tag three times, never stacked. The length budget in §2 is the limit; stay under it by cutting words, not tags.
- **At least two performance markers in EVERY beat**: from CAPS word, `?!`/`!`, `...` hold, onomatopoeia (DUAR, GLEK, SYUUUT), a spoken reaction ("Lho?!", "Hah?!", "Gila!", "Eh, serius!", "Hehe"), a stretched word ("KELAAAS"), a tag.
- **Vary the rhythm on purpose**: a one-word sentence ("Hah?!", "Bubar.") next to a long run-on that speeds up, then a drop. Two sentences of the same length and punctuation in a row = rewrite one.
- **The narrator reacts like a person**: surprised at the facts, teases the viewer, laughs at the joke. A line that could be read by a news anchor is a line to rewrite.
- Self-test before showing: read only the punctuation and tags aloud; if it sounds like one tone, it is flat. Do not show it; rewrite.

**4.1 Energy map.** Give every beat one energy and write it in the beat sheet's `energi` column: `penasaran` · `tegang` · `kaget` · `heboh` · `misterius` · `lega` · `lucu` · `kagum`. **Two neighbouring beats never share an energy.** (`misterius` = slower, `...`, short words, still voiced at full energy: never a whisper.) The style file says which energies its arc uses.

**4.2 Tools, and where each goes**
- **The hook question must be heard as a question and be literally true.** Set up the situation first, then a `<short pause>`, then the question as its own short sentence with `?!` ("…Padahal kupingmu nggak ditutup rapat. <short pause> Kok bisa?!"). Never fold the question into one long run-on line, and never a paradox that is technically wrong. Rejected on #51: "Kok AirPods bisa menghapus bising... dengan MENAMBAH suara?" (no pause so it didn't read as a question, and AirPods don't really "add" sound).
- `?!` on the opening question · `!` on peaks · `...` where the voice slows or holds breath ("Lalu nunggu... dan nunggu...") · a full stop for a hard drop.
- **CAPS on one stress word per beat** ("MELEDAK", "tiga belas HARI"). Never a whole sentence.
- **Contrast**: a slower beat (`...`, short words, a `<short pause>`) right before every peak, so the peak lands. Loud everywhere is flat too.
- **No whispering (hard rule, JadiTulis 2026-10-27: "cringe").** No `<whispers>` tag, no "bisik-bisik" delivery. Only when the scene literally needs a whisper (a character whispering on screen, "Sshh…") and nothing else works, at most once, and say so to JadiTulis. The drop before a peak is a slower, still expressive voice, never a whisper. Keep the energy high everywhere: every beat has CAPS, `!`, `?!`, an onomatopoeia, `<gasp>`, `<chuckle>` or `<laugh>`.
- **Onomatopoeia** the viewer can hear at the biggest event ("DUAR!", "TEK!", "SYUUUT!") instead of describing it.
- **Tags where the voice must change**: `<gasp>` before a disaster or the reveal, `<short pause>` before the gong and after the biggest visual, `<chuckle>`/`<laugh>` on a joke or the last line, `<phew>`/`<sigh>` for relief, `<tsk>`/`<pff>` for a myth being dismissed. Never on filler, never two in a row, never stacked on one sentence.
- **Mechanism steps are actions, not a list.** Each step gets one tool (a CAPS verb, a `!`, a question, an onomatopoeia).

**4.3 Before → after** (illustrations of the rule, not wording to reuse)

Flat (a list, every sentence at one level):
```text
Satu: mikrofon di luar. Dia nangkep deru itu. Dua: chip di dalam. Tugasnya bikin kebalikannya. Tiga: speaker. Dia mutar suara kebalikan itu.
```
Alive (each step an action, one stress each, a quiet beat before the peak):
```text
Mikrofon di luar NANGKEP deru itu, detik itu juga! Chipnya langsung mikir... gimana caranya bikin KEBALIKANNYA? <short pause> Speaker mutar suara terbalik itu... puncak ketemu lembah... dan SYUUUT! Hilang!
```
Flat ending:
```text
Jadi, overflow hole itu bukan cacat produksi. Fungsinya mencegah air meluap.
```
Alive ending:
```text
Lubang kecil yang kamu kira CACAT... <short pause> ternyata dari tadi dia yang JAGA lantai rumahmu. <chuckle>
```

**4.4 Never** add a style instruction to the TTS text ("bacakan dengan semangat…"): the model reads it aloud. Never write `<cheer>`: it says the word "cheer".

**4.5 Flat check (count it, before showing the script)**
1. No **three sentences in a row** that end in a plain full stop with no CAPS, `!`, `?`, `...` or tag. Fix the middle one.
2. One CAPS word per beat, no more.
3. Tag count within the length budget (~1 per 10–12 s), none stacked.
4. The `energi` column never repeats between neighbours.
5. The gong has: a quiet beat before it, a `<short pause>`, a CAPS word or onomatopoeia.
6. Read it aloud in your head: if two neighbouring sentences would be said at the same speed and volume, change one.

An expressive take runs ~6 % slower; the ~1.9 words/s budget already counts that. The customer hears the take and decides; a remake (`prep.py <slug> --new-take`) is only made when they ask, and costs another generate.

## 5. Output (what the customer sees)
**Always print it in chat, in full, in the same reply that finishes the script. A summary plus a file link is not enough: the customer reviews from the chat.**
Build the full package (`script/template.md`, every section), save it (§6), then show in chat, in this order:
1. One line: the recommended length and why.
2. §3 **Beat sheet** (the style's columns, `energi` included).
3. §4 **Rencana motion** (the style's list).
4. §5 **Naskah suara** (the tagged block): numbers spelled out ("seribu enam ratus"), tags woven in, everything else identical to the plain text. **Always inside a fenced ```text block** (outside one, `<short pause>` is hidden as an HTML tag). Word count + tag count above it. This is what the voice is generated from; the customer never generates it themself.
5. §0 in one line each: hook (+ mechanism), gong, ending (+ loop yes/no), **terus gimana** (the fix as spoken, or "— topik penasaran" when the viewer has no problem to fix).
6. §1 Fakta (3–8 rows).
7. The folder in one line (its full path). §2 (candidates) and §7 (notes) stay in the file.

The customer is not a video maker: show the beat sheet and motion plan compactly (they may skip them), keep every line you write to them short and in plain Indonesian, and end with one question: **"Naskahnya sudah oke, atau mau ada yang diubah?"** (AskUserQuestion: `Oke, lanjut bikin suara` / `Revisi dulu`).

Before showing, run the style file's self-check and the flat check (4.5) internally. Revise until the customer is happy; every revision updates the package.

## 6. Saving (always; this is what makes multi-session work)
Folder `<work folder>/<slug>/` in the folder open in Claude (`PY SK/jt.py new <slug>` creates it and prints the path; slug = lowercase-hyphen from the topic; reuse an existing slug). Three files, exactly as `script/template.md` describes: `script-detail.md` (the package), `script-ai-studio.txt` (§5 block), `script.txt` (§6 text). **Save when the script is first shown** (`status_script: draft`), overwrite on every revision (add a line to §7 Riwayat revisi), `status_script: approved` when JadiTulis okays it. The three files always carry the same words. A batch: one package per topic, each saved when shown.

Say the folder in one line.
