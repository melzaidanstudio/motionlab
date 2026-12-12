/**
 * Adegan uji bersama. SEMUA gaya menceritakan adegan yang sama, supaya katalog bisa dibandingkan
 * secara adil: yang berbeda hanya cara menggambarnya.
 *
 * 11 detik, 1080x1920, 30 fps. Tiga beat yang saling tumpang 12 frame untuk transisi lembut.
 */
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const TOTAL_FRAMES = 330;

/** Sampul katalog (feed 4:5). */
export const COVER_WIDTH = 1080;
export const COVER_HEIGHT = 1350;

export type BeatId = "buka" | "tuang" | "datang";

export type Beat = {
  readonly id: BeatId;
  readonly from: number;
  readonly to: number;
  /** Apa yang terjadi. Gaya boleh menerjemahkan ke bahasa visualnya, tapi peristiwanya tetap. */
  readonly what: string;
  /** Teks caption. Gaya mendesain tipografinya sendiri. */
  readonly caption: string;
};

export const BEATS: readonly Beat[] = [
  {
    id: "buka",
    from: 0,
    to: 118,
    what:
      "Lebar. Warung kopi kecil di pinggir jalan kampung saat fajar, langit masih biru tua lalu menghangat. " +
      "Bu Sari (perempuan sekitar 40 tahun, kerudung sederhana, celemek) mendorong daun pintu / penutup kayu warung " +
      "sampai terbuka. Cahaya pagi pertama jatuh masuk ke dalam warung.",
    caption: "Jam lima pagi, warung dibuka.",
  },
  {
    id: "tuang",
    from: 106,
    to: 224,
    what:
      "Sedang. Bu Sari menuang kopi dari teko ke gelas di meja kayu. Tangannya benar-benar memegang gagang teko, " +
      "tangan satunya menahan gelas atau tutup teko. Kopi mengalir, uap naik dari gelas. Wajahnya tenang, sedikit tersenyum.",
    caption: "Kopi pertama hari ini…",
  },
  {
    id: "datang",
    from: 212,
    to: 330,
    what:
      "Dekat. Seekor kucing oranye melompat naik ke meja di samping gelas. Bu Sari kaget sebentar (bahu naik, mata " +
      "membesar), lalu tertawa dan mengelus kepala kucing dengan tangannya sendiri. Kucing memejam senang.",
    caption: "…ternyata buat tamu kecil ini.",
  },
];

/** Frame tengah tiap beat, dipakai untuk still pemeriksaan. */
export const CHECK_FRAMES = [20, 90, 150, 200, 250, 300] as const;

/** Frame yang dipakai untuk sampul katalog (paling menjual: tawa + kucing). */
export const COVER_FRAME = 300;

export const beatAt = (frame: number): Beat =>
  BEATS.find((b) => frame >= b.from && frame < b.to) ?? BEATS[BEATS.length - 1];
