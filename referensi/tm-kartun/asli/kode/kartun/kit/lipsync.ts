import type { Viseme } from "./face";

/**
 * Lip-sync dari teks. Tiap huruf vokal = satu bentuk mulut, m/b/p = bibir rapat, f/v = gigi di bibir.
 * Hasilnya jalur waktu viseme + waktu munculnya tiap kata (untuk balon kata yang muncul per kata).
 *
 *   const line = speak("Mas Budi, ya?", 22);   // mulai frame 22
 *   line.viseme(frame)   -> bentuk mulut saat ini (atau null kalau belum/selesai bicara)
 *   line.words(frame)    -> jumlah kata yang sudah terucap
 *   line.end             -> frame selesai bicara
 *
 * rate: frame per vokal (3-4 = bicara normal, 2 = cepat/teriak, 5 = pelan).
 */
export type Line = {
  start: number;
  end: number;
  text: string;
  viseme: (frame: number) => Viseme | null;
  words: (frame: number) => number;
  wordCount: number;
};

const VOWEL: Record<string, Viseme> = { a: "A", e: "E", i: "E", o: "O", u: "O" };

export const speak = (text: string, start: number, rate = 3.5): Line => {
  const keys: { t: number; v: Viseme }[] = [];
  const wordStarts: number[] = [];
  let t = start;
  let inWord = false;
  const lower = text.toLowerCase();
  for (let i = 0; i < lower.length; i++) {
    const ch = lower[i];
    const isLetter = /[a-z]/.test(ch);
    if (isLetter && !inWord) {
      wordStarts.push(t);
      inWord = true;
    }
    if (!isLetter && ch !== "'" && ch !== "-") inWord = false;
    if (VOWEL[ch]) {
      // vokal ganda (mis. "aa") dipanjangkan, bukan diulang
      const last = keys[keys.length - 1];
      if (last && last.v === VOWEL[ch] && last.t >= t - rate) t += rate * 0.6;
      else {
        keys.push({ t, v: VOWEL[ch] });
        t += rate;
      }
    } else if (ch === "m" || ch === "b" || ch === "p") {
      keys.push({ t, v: "M" });
      t += rate * 0.55;
    } else if (ch === "f" || ch === "v") {
      keys.push({ t, v: "F" });
      t += rate * 0.55;
    } else if (ch === " ") {
      t += rate * 0.3;
    } else if (/[,.!?…]/.test(ch)) {
      keys.push({ t, v: "X" });
      t += rate * 2.2;
    } else if (isLetter) {
      t += rate * 0.25;
    }
  }
  const end = Math.round(t);
  keys.push({ t: end, v: "X" });
  return {
    start,
    end,
    text,
    wordCount: wordStarts.length,
    viseme: (frame) => {
      if (frame < start || frame >= end) return null;
      let v: Viseme = "X";
      for (const k of keys) {
        if (k.t <= frame) v = k.v;
        else break;
      }
      return v;
    },
    words: (frame) => wordStarts.filter((w) => w <= frame).length,
  };
};

/** Gabungkan beberapa kalimat milik satu tokoh: viseme yang sedang aktif, atau `fallback`. */
export const mouthOf = (lines: Line[], frame: number, fallback: Viseme): Viseme => {
  for (const l of lines) {
    const v = l.viseme(frame);
    if (v) return v;
  }
  return fallback;
};
