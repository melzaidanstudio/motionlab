/**
 * Data dan jadwal kuis. Cerita baru cukup mengisi array `Question[]` dan memanggil `quizTimeline`.
 */
import { Easing, interpolate } from "remotion";

export type Letter = "A" | "B" | "C" | "D";
export const LETTERS: Letter[] = ["A", "B", "C", "D"];

export type Question = {
  /** Teks soal, maks ~45 karakter supaya muat 2 baris di kartu. */
  q: string;
  /** Tepat 4 pilihan, urut A-D. Maks ~14 karakter per pilihan. */
  options: [string, string, string, string];
  /** Indeks jawaban benar (0 = A). */
  answer: 0 | 1 | 2 | 3;
  /** Teks pendek di bawah kartu saat jawaban dibuka, mis. "Planet gas raksasa". Opsional, harus fakta pasti. */
  note?: string;
  /** Teks pendek untuk daftar ringkasan di kartu akhir, mis. "Planet terbesar". */
  recap?: string;
  /** Kalimat host saat timer berjalan dan saat jawaban dibuka (balon kata). Opsional. */
  hostThink?: string;
  hostCheer?: string;
};

/** Panjang tiap bagian satu soal (frame, 30 fps). */
export const BEAT = {
  /** Kartu soal berputar masuk, ubin masuk bergiliran. */
  flipIn: 20,
  /** Timer mulai di frame ini (relatif awal soal). */
  timerStart: 22,
  /** Lama timer (90 = 3 detik). */
  timerLen: 90,
  /** Lama jawaban dibuka sebelum soal keluar. */
  reveal: 38,
  /** Kartu berputar keluar. */
  flipOut: 10,
};

export const questionLength = () => BEAT.timerStart + BEAT.timerLen + BEAT.reveal + BEAT.flipOut;

export type Phase = "in" | "think" | "reveal" | "out";

/** Keadaan satu soal pada frame lokal `t` (0 = awal soal). */
export const questionState = (t: number) => {
  const L = questionLength();
  const revealAt = BEAT.timerStart + BEAT.timerLen;
  const outAt = L - BEAT.flipOut;
  const phase: Phase = t < BEAT.timerStart ? "in" : t < revealAt ? "think" : t < outAt ? "reveal" : "out";
  /** 0..1 waktu timer sudah berjalan. */
  const timer = interpolate(t, [BEAT.timerStart, revealAt], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  /** Detik tersisa, dibulatkan ke atas: 3, 2, 1, lalu 0. */
  const secondsLeft = Math.max(0, Math.ceil((1 - timer) * (BEAT.timerLen / 30) - 1e-6));
  /** 0..1 masuk kartu, 0..1 keluar kartu. */
  const enter = interpolate(t, [0, BEAT.flipIn], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.3)) });
  const exit = interpolate(t, [outAt, L], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  return { phase, timer, secondsLeft, enter, exit, revealAt, outAt, sinceReveal: t - revealAt, L };
};

/**
 * Jadwal seluruh video: intro, soal-soal, kartu akhir.
 * `starts[i]` = frame global awal soal i.
 */
export const quizTimeline = (count: number, intro = 30, endLen = 84) => {
  const L = questionLength();
  const starts = Array.from({ length: count }, (_, i) => intro + i * L);
  const endAt = intro + count * L;
  return { intro, starts, endAt, total: endAt + endLen, L };
};
