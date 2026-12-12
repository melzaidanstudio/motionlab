/** Format angka Indonesia: titik sebagai pemisah ribuan. 3650000 -> "3.650.000". */
export const ribuan = (n: number): string =>
  Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/** "Rp3.650.000" (tanpa spasi, sesuai kebiasaan tulisan Indonesia). */
export const rp = (n: number): string => "Rp" + ribuan(n);
