/** Format angka gaya Indonesia: titik ribuan, koma desimal. */
export const angka = (v: number, dec = 0): string => {
  const s = v.toFixed(dec);
  const [i, d] = s.split(".");
  const ii = i.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return d ? `${ii},${d}` : ii;
};

/** Nilai besar: 1 desimal di bawah 10, tanpa desimal di atasnya. "6,5" "476" "1.396". */
export const ringkas = (v: number): string => (v < 10 ? angka(v, 1) : angka(v, 0));

/** Persen bertanda: "+12%" / "−56%" (tanda minus asli). */
export const persen = (v: number): string => `${v >= 0 ? "+" : "−"}${angka(Math.abs(v), 0)}%`;
