/**
 * Pembantu waktu dan ruang. Semua dari nomor frame, tanpa Math.random().
 */
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const between = (f: number, a: number, b: number) => f >= a && f < b;

/** Mulut bicara 0..1: buka-tutup selama jendela [mulai, akhir) (isi dari timing VO). */
export const talk = (f: number, wins: [number, number][]) => {
  for (const [a, b] of wins) if (f >= a && f < b) return 0.22 + 0.6 * Math.abs(Math.sin((f - a) * 0.72));
  return 0;
};

/**
 * Perspektif jalan satu titik hilang (cakrawala y 520, titik hilang x 540).
 * Benda yang digambar di koordinat penuh (alasnya di y 1830) dikecilkan ke kedalaman z (0 = dekat, 14 = hampir hilang).
 * lane = geser kiri/kanan di z 0 (mis. -1050 = lajur kiri, 760 = lajur kanan).
 */
export const persp = (z: number, lane: number) => `translate(${540 + lane / (1 + z)} ${520 + 1310 / (1 + z)}) scale(${1 / (1 + z)}) translate(-540 -1830)`;

/** Getar kamera: kembalikan [dx, dy] untuk amplitudo amt (piksel). */
export const shake = (f: number, amt: number): [number, number] => [Math.sin(f * 3.3) * amt, Math.cos(f * 2.7) * amt * 0.6];
