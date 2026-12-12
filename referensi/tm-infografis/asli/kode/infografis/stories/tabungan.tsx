import React from "react";
import { useCurrentFrame } from "remotion";
import {
  BarChart,
  C,
  Callout,
  CalendarFlip,
  CoinJar,
  Counter,
  DISPLAY,
  DayRuler,
  GridWipe,
  IconMorph,
  LineChart,
  M,
  MONO,
  MaskLine,
  ProgressRing,
  SERIF,
  Stage,
  W,
  Z,
  lerp,
  pulse,
  ramp,
  rp,
} from "../kit";
import type { IconId } from "../kit";

/**
 * Cerita contoh: "Rp10.000 sehari". Data story 19 detik tanpa suara.
 * Hitungan: 7 x 10.000 = 70.000; 30 x 10.000 = 300.000; 365 x 10.000 = 3.650.000.
 * Dijumlah biasa, tanpa bunga. Satu angka besar (Counter) bertahan sepanjang video
 * dan menggulung ke nilai berikutnya; panel visual di bawahnya berganti lewat GridWipe.
 */
export const TABUNGAN_FRAMES = 570;

type Line = { text: string; kind: "display" | "serif" | "accent" };
type Beat = { from: number; to: number; eyebrow: string; icon: IconId; lines: [Line, Line] };

const BEATS: Beat[] = [
  {
    from: 0,
    to: 72,
    eyebrow: "SEHARI · 1 KOIN",
    icon: "koin",
    lines: [
      { text: "Ditabung tiap hari,", kind: "serif" },
      { text: "setahun jadi berapa?", kind: "accent" },
    ],
  },
  {
    from: 72,
    to: 168,
    eyebrow: "SEMINGGU",
    icon: "kalender",
    lines: [
      { text: "7 hari × Rp10.000", kind: "display" },
      { text: "satu koin tiap hari", kind: "serif" },
    ],
  },
  {
    from: 168,
    to: 268,
    eyebrow: "SEBULAN",
    icon: "batang",
    lines: [
      { text: "30 hari × Rp10.000", kind: "display" },
      { text: "sebulan dihitung 30 hari", kind: "serif" },
    ],
  },
  {
    from: 268,
    to: 380,
    eyebrow: "SETAHUN",
    icon: "batang",
    lines: [
      { text: "365 hari × Rp10.000", kind: "display" },
      { text: "tiga juta enam ratus lima puluh ribu", kind: "serif" },
    ],
  },
  {
    from: 380,
    to: 476,
    eyebrow: "TANPA BUNGA",
    icon: "garis",
    lines: [
      { text: "Hitungan sederhana:", kind: "display" },
      { text: "cuma dijumlah, tanpa bunga.", kind: "serif" },
    ],
  },
  {
    from: 476,
    to: TABUNGAN_FRAMES,
    eyebrow: "LANGKAH PERTAMA",
    icon: "mulai",
    lines: [
      { text: "Mulai hari ini.", kind: "accent" },
      { text: "satu koin dulu: Rp10.000", kind: "serif" },
    ],
  },
];

/** Hari ke-k (2..7) di minggu pertama: kalender mulai melipat di frame S(k). */
const S = (k: number) => 86 + (k - 2) * 11;
const FLIP = 7;
const FALL = 18; // sama dengan CoinJar


/** Hari yang sedang dihitung (boleh pecahan: dipakai kalender, penggaris, cincin). */
const dayAt = (f: number) => {
  if (f < 76) return ramp(f, 4, FALL + 2);
  if (f < 176) {
    let d = 1;
    for (let k = 2; k <= 7; k++) d += ramp(f, S(k), S(k) + FLIP);
    return d;
  }
  if (f < 280) return 7 + 23 * ramp(f, 182, 238);
  if (f < 380) return 30 + 335 * ramp(f, 292, 354);
  if (f < 470) return f < 394 ? 365 * (1 - ramp(f, 380, 394)) : 365 * ramp(f, 394, 446);
  return 365 - 364 * ramp(f, 484, 518);
};

const lineStyle = (kind: Line["kind"]): React.CSSProperties =>
  kind === "serif"
    ? { fontFamily: SERIF, fontStyle: "italic", fontSize: 62, color: C.ink2 }
    : { fontFamily: DISPLAY, fontWeight: 800, fontSize: 76, letterSpacing: -1, color: kind === "accent" ? C.accent : C.ink };

export const Tabungan: React.FC<{ at?: number }> = ({ at }) => {
  const live = useCurrentFrame();
  const f = at ?? live;
  const idx = Math.max(0, BEATS.findIndex((b) => f >= b.from && f < b.to));
  const cur = BEATS[idx];
  const prev = BEATS[Math.max(0, idx - 1)];
  const day = dayAt(f);
  // angka besar = hari x Rp10.000, kecuali di bab "tanpa bunga" (penggaris diputar ulang, total tetap)
  const money = f >= 380 && f < 476 ? 3650000 : day * 10000;
  const settle = Math.max(pulse(f, 20, 12), pulse(f, 238, 12), pulse(f, 354, 14), pulse(f, 518, 12));

  const VW = W - 2 * M;
  const VH = Z.visualBottom - Z.visualTop;

  // ---------- panel 0: toples + kalender (0-184)
  const jarX = lerp(540, 790, ramp(f, 72, 94));
  const jarScale = lerp(0.82, 0.7, ramp(f, 72, 94));
  const jarDrops = [0, ...[2, 3, 4, 5, 6, 7].map((k) => S(k) + FLIP - FALL)];

  // ---------- panel 1: grafik batang (166-398)
  const sc = ramp(f, 284, 308);
  const max = lerp(350000, 4000000, sc);

  return (
    <Stage title="TABUNGAN HARIAN" step={idx} steps={BEATS.length} stepT={ramp(f, cur.from, cur.from + 12)}>
      {/* ---------- eyebrow + ikon ---------- */}
      <div style={{ position: "absolute", left: M, top: Z.eyebrow - 30, display: "flex", alignItems: "center", gap: 20 }}>
        <IconMorph from={prev.icon} to={cur.icon} t={idx === 0 ? 1 : ramp(f, cur.from, cur.from + 14)} size={62} />
        <div style={{ position: "relative", width: 700, height: 50 }}>
          {BEATS.map((b, i) => {
            const inT = i === 0 ? 1 : ramp(f, b.from, b.from + 12);
            const outT = i === BEATS.length - 1 ? 0 : ramp(f, b.to - 8, b.to + 4);
            if (inT <= 0 || outT >= 1) return null;
            return (
              <div key={b.eyebrow} style={{ position: "absolute", left: 0, top: 0 }}>
                <MaskLine inT={inT} outT={outT} height={50}>
                  <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 38, letterSpacing: 4, color: C.ink }}>{b.eyebrow}</span>
                </MaskLine>
              </div>
            );
          })}
        </div>
      </div>

      {/* ---------- angka besar yang bertahan ---------- */}
      <div style={{ position: "absolute", left: M, top: Z.counterTop, transform: `scale(${1 + settle * 0.025})`, transformOrigin: "0% 50%" }}>
        <Counter value={money} step={10000} maxWidth={VW} maxSize={230} />
      </div>

      {/* ---------- dua baris rumus / kalimat ---------- */}
      {BEATS.map((b, i) => {
        const outT = i === BEATS.length - 1 ? 0 : ramp(f, b.to - 8, b.to + 6);
        if ((i > 0 && f < b.from) || outT >= 1) return null;
        return (
          <div key={i} style={{ position: "absolute", left: M, top: Z.formulaTop, width: VW }}>
            {b.lines.map((ln, j) => {
              const delay = i === 0 ? (j === 0 ? 0 : 3) : j * 6;
              const inT = i === 0 ? 1 : ramp(f, b.from + delay, b.from + delay + 14);
              return (
                <MaskLine key={j} inT={inT} outT={outT} height={j === 0 ? 92 : 82}>
                  <span style={lineStyle(ln.kind)}>{ln.text}</span>
                </MaskLine>
              );
            })}
          </div>
        );
      })}

      {/* ---------- zona visual ---------- */}
      <div style={{ position: "absolute", left: M, top: Z.visualTop, width: VW, height: VH }}>
        {/* panel 0: toples + kalender */}
        <GridWipe inT={1} outT={ramp(f, 160, 186)} width={VW} height={VH}>
          <div style={{ position: "absolute", left: jarX - M - 200 * jarScale, top: 10 }}>
            <CoinJar frame={f} drops={jarDrops} scale={jarScale} label="KOIN" />
          </div>
          <GridWipe inT={ramp(f, 76, 100)} width={VW} height={VH}>
            <div style={{ position: "absolute", left: 40, top: 170 }}>
              <CalendarFlip day={day} width={300} foot="1 koin = Rp10.000" />
            </div>
          </GridWipe>
          {f < 72 ? (
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 470,
                fontFamily: MONO,
                fontWeight: 500,
                fontSize: 30,
                color: C.ink2,
                opacity: ramp(f, 24, 36) * (1 - ramp(f, 64, 72)),
              }}
            >
              1 koin = Rp10.000
            </div>
          ) : null}
        </GridWipe>

        {/* panel 1: batang minggu / bulan / tahun */}
        <GridWipe inT={ramp(f, 166, 192)} outT={ramp(f, 376, 400)} width={VW} height={VH}>
          <div style={{ position: "absolute", left: 0, top: 10 }}>
            <BarChart
              width={VW}
              height={VH - 20}
              max={max}
              barWidth={170}
              labelStep={10000}
              ticks={[
                { values: [0, 100000, 200000, 300000], opacity: 1 - sc },
                { values: [0, 1000000, 2000000, 3000000], opacity: sc },
              ]}
              bars={[
                { label: "MINGGU", value: 70000, grow: ramp(f, 176, 196) },
                { label: "BULAN", value: 300000, grow: f >= 238 ? 1 : Math.min(1, (day * 10000) / 300000) * ramp(f, 172, 184), active: f < 280 },
                { label: "TAHUN", value: 3650000, grow: f >= 354 ? 1 : f < 286 ? 0 : Math.min(1, (day * 10000) / 3650000) * ramp(f, 286, 296), active: f >= 280, placeholder: f < 286 },
              ]}
              scaleNote={{ text: "SKALA DIUBAH: 0 – 4 JUTA", opacity: ramp(f, 290, 302) }}
            />
            <Callout
              ax={530}
              ay={146}
              bx={160}
              by={130}
              width={280}
              t={ramp(f, 226, 246) * (1 - ramp(f, 274, 286))}
              tag="CATATAN"
              text="1 bulan = 30 hari"
            />
          </div>
        </GridWipe>

        {/* panel 2: garis kumulatif */}
        <GridWipe inT={ramp(f, 382, 406)} outT={ramp(f, 472, 494)} width={VW} height={VH}>
          <div style={{ position: "absolute", left: 0, top: 0 }}>
            <LineChart
              width={VW}
              height={VH - 20}
              xMax={365}
              yMax={4000000}
              fn={(x) => x * 10000}
              tipLabel={(x) => rp(Math.round(x) * 10000)}
              draw={ramp(f, 394, 446)}
              yTicks={[0, 1000000, 2000000, 3000000, 4000000]}
              xTicks={[0, 90, 180, 270, 365].map((x) => ({ x, label: String(x) }))}
              dots={Array.from({ length: 11 }, (_, i) => Math.round(((i + 1) * 365) / 12))}
              markers={[
                { x: 365, label: "Rp3.650.000", sub: "hari 365", side: "left" },
              ]}
            />
            <Callout ax={555} ay={265} bx={560} by={330} width={350} t={ramp(f, 432, 452)} tag="GARIS LURUS" text="tiap hari +Rp10.000" />
          </div>
        </GridWipe>

        {/* panel 3: cincin setahun + koin pertama */}
        <GridWipe inT={ramp(f, 478, 502)} width={VW} height={VH}>
          <div style={{ position: "absolute", left: (VW - 580) / 2, top: -10 }}>
            <ProgressRing size={580} stroke={26} track={ramp(f, 480, 504)} value={day / 365}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: -10 }}>
                <CoinJar frame={f} drops={[520 - FALL]} scale={0.6} label="KOIN PERTAMA" />
                <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 2, color: C.ink, marginTop: 4, opacity: ramp(f, 522, 534) }}>
                  HARI 1 DARI 365
                </div>
              </div>
            </ProgressRing>
          </div>
        </GridWipe>
      </div>

      {/* ---------- penggaris hari (selalu ada) ---------- */}
      <div style={{ position: "absolute", left: M, top: Z.rulerY }}>
        <DayRuler day={day} width={VW} />
      </div>
    </Stage>
  );
};
