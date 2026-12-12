/**
 * Mesin balapan: dataset per tahun (atau per minggu/bulan, apa saja yang berurutan), peta frame -> periode,
 * peringkat yang bergeser halus, dan daftar momen salip. Semua murni dari nomor frame (tanpa Math.random).
 *
 *   const race = makeRace(DATA, KEYS);          // sekali, di luar komponen
 *   race.period(f)   -> 1997.42 (periode pecahan, sudah dihaluskan)
 *   race.value(id,f) -> nilai peserta di frame f
 *   race.rank(f)     -> { IDN: 0, THA: 1.37, ... } (peringkat pecahan untuk posisi baris yang meluncur)
 *   race.events      -> [{ f, id, passed: ["THA"] }, ...] (siapa menyalip siapa, di frame berapa)
 */

export type Series = {
  id: string;
  name: string;
  color: string;
  /** Nilai per periode, berurutan dari `start`. null = belum ada data (bar disembunyikan). */
  values: (number | null)[];
};

export type Dataset = {
  start: number; // periode pertama, mis. 1990 (atau 1 untuk "Minggu 1")
  series: Series[];
};

/** Titik kunci waktu: [frame, periode]. Antara dua kunci periode berjalan rata; kunci rapat = gerak lambat. */
export type Key = readonly [number, number];

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

const piecewise = (keys: readonly Key[], f: number): number => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f1, y1] = keys[i];
    const [f0, y0] = keys[i - 1];
    if (f <= f1) return y0 + ((y1 - y0) * (f - f0)) / Math.max(1, f1 - f0);
  }
  return keys[keys.length - 1][1];
};

/** Nilai satu peserta pada periode pecahan (interpolasi garis lurus antarperiode). */
export const valueAt = (ds: Dataset, s: Series, period: number): number | null => {
  const last = ds.start + s.values.length - 1;
  const p = clamp(period, ds.start, last);
  const i = Math.floor(p - ds.start);
  const t = p - ds.start - i;
  const a = s.values[i];
  const b = s.values[Math.min(i + 1, s.values.length - 1)];
  if (a == null && b == null) return null;
  if (a == null) return t > 0.5 ? (b as number) * (t - 0.5) * 2 : null;
  if (b == null) return a;
  return a + (b - a) * t;
};

export type OvertakeEvent = { f: number; id: string; passed: string[] };

export type Race = {
  ds: Dataset;
  period: (f: number) => number;
  value: (id: string, f: number) => number | null;
  order: (f: number) => string[];
  rank: (f: number) => Record<string, number>;
  max: (f: number) => number;
  events: OvertakeEvent[];
  /** Momen salip pertama oleh `id` (opsional: yang melewati `passed`) setelah frame `after`. */
  eventOf: (id: string, after?: number, passed?: string) => OvertakeEvent | undefined;
};

/**
 * Buat balapan.
 * - keys: kunci waktu; frame terakhir key menentukan akhir pemindaian momen salip.
 * - periodSmooth: lebar penghalus periode (frame) supaya pergantian kecepatan tidak patah. Default 6.
 * - rankSmooth: lebar penghalus peringkat. Makin besar, baris meluncur makin lambat saat bertukar. Default 9.
 */
export const makeRace = (ds: Dataset, keys: readonly Key[], { periodSmooth = 6, rankSmooth = 9 } = {}): Race => {
  const byId = new Map(ds.series.map((s) => [s.id, s]));
  const period = (f: number) => {
    let s = 0;
    let n = 0;
    for (let k = -periodSmooth; k <= periodSmooth; k++) {
      const w = periodSmooth + 1 - Math.abs(k);
      s += w * piecewise(keys, f + k);
      n += w;
    }
    return s / n;
  };
  const orderAtPeriod = (p: number) =>
    ds.series
      .map((s) => ({ id: s.id, v: valueAt(ds, s, p) }))
      .sort((a, b) => (b.v ?? -1) - (a.v ?? -1))
      .map((x) => x.id);
  const order = (f: number) => orderAtPeriod(period(f));
  const rank = (f: number) => {
    const acc: Record<string, number> = {};
    let n = 0;
    for (let k = -rankSmooth; k <= rankSmooth; k++) {
      const w = rankSmooth + 1 - Math.abs(k);
      order(f + k).forEach((id, i) => (acc[id] = (acc[id] ?? 0) + w * i));
      n += w;
    }
    for (const id of Object.keys(acc)) acc[id] /= n;
    return acc;
  };
  const value = (id: string, f: number) => {
    const s = byId.get(id);
    return s ? valueAt(ds, s, period(f)) : null;
  };
  const max = (f: number) => Math.max(1e-9, ...ds.series.map((s) => valueAt(ds, s, period(f)) ?? 0));

  // momen salip: bandingkan urutan frame ke frame
  const events: OvertakeEvent[] = [];
  const end = keys[keys.length - 1][0];
  let prev = order(keys[0][0]);
  for (let f = keys[0][0] + 1; f <= end; f++) {
    const cur = order(f);
    for (const id of cur) {
      const now = cur.indexOf(id);
      const was = prev.indexOf(id);
      if (now < was) {
        const passed = prev.slice(now, was).filter((x) => cur.indexOf(x) > now);
        if (passed.length) events.push({ f, id, passed });
      }
    }
    prev = cur;
  }
  const eventOf = (id: string, after = -1, passed?: string) => events.find((e) => e.id === id && e.f > after && (!passed || e.passed.includes(passed)));
  return { ds, period, value, order, rank, max, events, eventOf };
};
