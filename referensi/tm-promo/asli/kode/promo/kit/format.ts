/** Angka dengan titik ribuan: 129500 -> "129.500". */
export const ribuan = (n: number): string => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/** Rupiah tanpa spasi: 129500 -> "Rp129.500". */
export const rp = (n: number): string => `Rp${ribuan(n)}`;

/** Rupiah singkat untuk stiker: 20000 -> "20rb". */
export const rbSingkat = (n: number): string => (n >= 1_000_000 ? `${ribuan(n / 1_000_000)}jt` : `${ribuan(n / 1000)}rb`);

/** Detik -> "HH:MM:SS". */
export const jam = (s: number): string => {
  const v = Math.max(0, Math.floor(s));
  const h = Math.floor(v / 3600);
  const m = Math.floor((v % 3600) / 60);
  const d = v % 60;
  return [h, m, d].map((x) => x.toString().padStart(2, "0")).join(":");
};
