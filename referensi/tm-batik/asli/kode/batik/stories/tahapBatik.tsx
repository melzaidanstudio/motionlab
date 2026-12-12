import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { ramp } from "../../../core/ease";
import { Backdrop } from "../kit/Backdrop";
import { Bath } from "../kit/Bath";
import { Cloth, ClothState } from "../kit/Cloth";
import { HoldHand, ToolHand } from "../kit/Hand";
import { buildMotif, pencilTip, tipAt } from "../kit/motif";
import { CLOTH, H, KREM, MALAM, NILA, W } from "../kit/palette";
import { Title } from "../kit/Title";
import { slide, smoothTip } from "../kit/motion";

/**
 * Edukasi budaya: tahap membuat batik tulis (19 detik, tanpa suara).
 * Fakta yang dipakai (umum dan dicek): molani = membuat pola di kain (pensil);
 * nyanting = menggoreskan malam panas dengan canting; medel = mencelup ke pewarna biru/nila, berulang;
 * nglorod = merebus kain supaya malam luruh. Batik Indonesia masuk Daftar Representatif
 * Warisan Budaya Takbenda Kemanusiaan UNESCO pada 2 Oktober 2009 (ich.unesco.org; Kompas).
 */
export const BATIK_FRAMES = 570;

const M = buildMotif({ w: CLOTH.w, h: CLOTH.h, seed: "tb" });

// jadwal (frame)
const T = {
  rewind: [40, 70],
  molani: [76, 166],
  pencil: [88, 158],
  nyanting: [166, 300],
  wax: [178, 290],
  celup: [300, 402],
  dip1: [312, 330, 338, 354],
  dip2: [360, 378, 384, 398],
  lorod: [402, 492],
  akhir: [492, 570],
};

const clampI = (f: number, a: number[], b: number[], ease = Easing.inOut(Easing.cubic)) =>
  interpolate(f, a, b, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

/** Permukaan cairan saat satu celupan (y lokal kain). */
const dipLevel = (f: number, d: number[]) => {
  if (f < d[0] || f > d[3]) return CLOTH.h + 200;
  if (f < d[1]) return clampI(f, [d[0], d[1]], [CLOTH.h + 200, -18]);
  if (f < d[2]) return -18 + Math.sin(f * 0.4) * 4;
  return clampI(f, [d[2], d[3]], [-18, CLOTH.h + 200], Easing.in(Easing.quad));
};
/** Batas pewarna: setinggi cairan pernah naik, ditambah rembesan kapiler. */
const floodOf = (f: number, d: number[]) => {
  if (f < d[0]) return CLOTH.h + 100;
  const top = f < d[1] ? clampI(f, [d[0], d[1]], [CLOTH.h + 200, -18]) : -18;
  return top - 30 * ramp(f, d[1], d[1] + 30);
};

const state = (f: number): ClothState => {
  if (f < T.molani[0]) {
    // pembuka: batik jadi, lalu "diputar mundur": warna surut, kain polos lagi
    const back = clampI(f, T.rewind, [-60, CLOTH.h + 120], Easing.in(Easing.cubic));
    return { pencil: 0, pencilAlpha: 0, wax: 1, waxTint: 0, flood1: back, flood2: back + 50, crackle: 1, ripple: 12, wet: 0 };
  }
  const pencil = ramp(f, T.pencil[0], T.pencil[1], Easing.linear);
  const wax = ramp(f, T.wax[0], T.wax[1], Easing.linear);
  const lor = ramp(f, T.lorod[0] + 14, T.lorod[0] + 60);
  const flood1 = floodOf(f, T.dip1);
  const flood2 = floodOf(f, T.dip2);
  const wet = Math.max(0, 1 - Math.max(0, f - T.dip2[3]) / 40) * (f > T.dip1[1] ? 1 : 0);
  return {
    pencil,
    pencilAlpha: 1 - lor,
    wax,
    waxTint: 1 - lor,
    flood1,
    flood2,
    crackle: 0.45 * ramp(f, T.dip1[1], T.dip1[3]) + 0.55 * ramp(f, T.dip2[1], T.dip2[3]),
    ripple: f > T.akhir[0] ? 12 : f > T.celup[0] && f < T.lorod[1] ? 9 : 5,
    wet,
  };
};

export const TahapBatik: React.FC = () => {
  const f = useCurrentFrame();
  const s = state(f);

  // kamera: kecil dan halus
  const zoom = interpolate(f, [0, 76, 166, 300, 402, 492, 570], [1.0, 1.0, 1.03, 1.05, 1.02, 1.03, 0.99], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });
  const cx = CLOTH.x + CLOTH.w / 2;
  const cy = CLOTH.y + CLOTH.h / 2;
  // kain sedikit terayun saat dipegang dan dicelup
  const bob = f >= T.celup[0] && f < T.lorod[0] ? Math.sin(f * 0.12) * 6 : f >= T.akhir[0] ? -14 * ramp(f, T.akhir[0], T.akhir[0] + 20) + Math.sin(f * 0.1) * 4 : 0;

  // tangan alat
  let toolHand: React.ReactNode = null;
  if (f >= T.molani[0] && f < T.molani[1] + 4) {
    const tip = smoothTip(f, (q) => pencilTip(M, q), T.pencil[0], T.pencil[1]);
    const o = slide(f, T.molani[0], T.molani[1] + 4);
    toolHand = <ToolHand tool="pensil" x={tip[0] + o * 700} y={tip[1] + o * 700} angle={40 + Math.sin(f * 0.2) * 2} />;
  } else if (f >= T.nyanting[0] && f < T.nyanting[1]) {
    const tip = smoothTip(f, (q) => tipAt(M, q), T.wax[0], T.wax[1]);
    const o = slide(f, T.nyanting[0], T.nyanting[1]);
    toolHand = <ToolHand tool="canting" x={tip[0] + o * 760} y={tip[1] + o * 760} angle={34 + Math.sin(f * 0.17) * 2} steam={1} frame={f} />;
  } else if (f >= T.lorod[0] && f < T.lorod[1]) {
    const o = slide(f, T.lorod[0], T.lorod[1]);
    const a = f * 0.16;
    toolHand = (
      <ToolHand tool="kayu" x={CLOTH.w * 0.62 + Math.cos(a) * 60 + o * 700} y={CLOTH.h * 0.5 + Math.sin(a) * 40 + o * 700} angle={30 + Math.sin(a) * 4} scale={0.85} />
    );
  }

  // tangan memegang tepi kain (pembuka, celup, penutup)
  const holdIn =
    f < T.molani[0]
      ? 1 - ramp(f, 56, 74)
      : f >= T.celup[0] && f < T.lorod[0]
        ? Math.min(ramp(f, T.celup[0], T.celup[0] + 12), 1 - ramp(f, T.lorod[0] - 6, T.lorod[0] + 6))
        : f >= T.akhir[0]
          ? ramp(f, T.akhir[0], T.akhir[0] + 14)
          : 0;
  const holdY = 70 + Math.sin(f * 0.12) * 3;
  const hands =
    holdIn > 0.001 ? (
      <>
        <HoldHand side="L" x={46 - (1 - holdIn) * 460} y={holdY} tilt={Math.sin(f * 0.1) * 2} />
        <HoldHand side="R" x={CLOTH.w - 46 + (1 - holdIn) * 460} y={holdY + 4} tilt={Math.sin(f * 0.1 + 1) * 2} />
      </>
    ) : null;

  // cairan
  const lv1 = dipLevel(f, T.dip1);
  const lv2 = dipLevel(f, T.dip2);
  const lvN = Math.min(lv1, lv2);
  const lvA =
    f >= T.lorod[0] && f < T.lorod[1]
      ? f < T.lorod[0] + 14
        ? clampI(f, [T.lorod[0], T.lorod[0] + 14], [CLOTH.h + 200, -10])
        : f < T.lorod[1] - 26
          ? -10 + Math.sin(f * 0.3) * 4
          : clampI(f, [T.lorod[1] - 26, T.lorod[1] - 8], [-10, CLOTH.h + 200], Easing.in(Easing.quad))
      : CLOTH.h + 300;

  // serpih malam yang luruh dan naik saat direbus
  const flakes: React.ReactNode[] = [];
  if (f > T.lorod[0] + 12 && f < T.lorod[1]) {
    for (let i = 0; i < 70; i++) {
      const st = M.strokes[Math.floor(random("fk" + i) * M.strokes.length)];
      const b = st.beads[Math.floor(random("fb" + i) * st.beads.length)];
      const t0 = T.lorod[0] + 14 + random("ft" + i) * 40;
      const p = (f - t0) / 40;
      if (p <= 0 || p >= 1) continue;
      const sz = 3 + random("fs" + i) * 6;
      flakes.push(
        <ellipse
          key={i}
          cx={b.x + Math.sin(p * 6 + i) * 10}
          cy={b.y - p * 180}
          rx={sz}
          ry={sz * 0.6}
          transform={`rotate(${i * 37} ${b.x} ${b.y - p * 180})`}
          fill={MALAM.wax}
          opacity={Math.sin(p * Math.PI) * 0.9}
        />,
      );
    }
  }

  // tetes pewarna jatuh dari tepi bawah kain sesudah tiap celupan
  const drips: React.ReactNode[] = [];
  for (const d of [T.dip1, T.dip2]) {
    for (let i = 0; i < 16; i++) {
      const t0 = d[2] + 8 + random("dt" + i + d[0]) * 14;
      const age = f - t0;
      if (age < 0 || age > 26) continue;
      const x = 30 + random("dx" + i + d[0]) * (CLOTH.w - 60);
      const y = CLOTH.h + 4 + age * age * 0.9;
      const r = 5 + random("dr" + i) * 4;
      drips.push(
        <g key={d[0] + "_" + i} opacity={1 - age / 26}>
          <path d={`M${x} ${y - r * 2.4}Q${x + r} ${y - r * 0.4} ${x} ${y + r}Q${x - r} ${y - r * 0.4} ${x} ${y - r * 2.4}Z`} fill={NILA.mid} stroke={KREM} strokeWidth={2} />
        </g>,
      );
    }
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#3B1E0D" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Backdrop idp="bd" />
        <g transform={`translate(${cx} ${cy}) scale(${zoom}) translate(${-cx} ${-cy})`}>
          <g transform={`translate(${CLOTH.x} ${CLOTH.y + bob})`}>
            <Cloth m={M} s={s} frame={f} idp="kc" />
            {lvN < CLOTH.h + 150 ? <Bath kind="nila" level={lvN} x0={-CLOTH.x - 10} x1={W - CLOTH.x + 10} bottom={H - CLOTH.y} frame={f} /> : null}
            {lvA < CLOTH.h + 150 ? <Bath kind="air" level={lvA} x0={-CLOTH.x - 10} x1={W - CLOTH.x + 10} bottom={H - CLOTH.y} frame={f} /> : null}
            {flakes}
            {drips}
            {hands}
            {toolHand}
          </g>
        </g>
      </svg>
      <Title t={f + 12} out={50} term="Gambar ini" desc="dibuat pakai *LILIN *panas, bukan cat." size={96} descSize={58} />
      <Title t={f - 44} out={30} term="Mundur dulu..." desc="Awalnya cuma kain putih polos." size={96} descSize={58} />
      <Title t={f - T.molani[0]} out={T.molani[1] - T.molani[0] - 6} num="1" term="Molani" desc="Pola digambar tipis pakai *pensil di kain mori." />
      <Title t={f - T.nyanting[0]} out={62} num="2" term="Nyanting" desc="*Malam (lilin batik) panas digoreskan pakai *canting, mengikuti garis pensil." />
      <Title t={f - (T.nyanting[0] + 70)} out={T.nyanting[1] - T.nyanting[0] - 76} num="2" instant term="Nyanting" desc="Titik dan garis kecil pengisi motif disebut *isen-isen." />
      <Title t={f - T.celup[0]} out={52} num="3" term="Pencelupan" desc="Kain dicelup ke pewarna *nila (medel), diulang sampai pekat." />
      <Title t={f - (T.celup[0] + 56)} out={T.celup[1] - T.celup[0] - 62} num="3" instant term="Pencelupan" desc="Bagian bermalam *menolak warna. Malam yang retak meninggalkan *urat halus." />
      <Title t={f - T.lorod[0]} out={T.lorod[1] - T.lorod[0] - 6} num="4" term="Nglorod" desc="Kain direbus di air mendidih. Malam *luruh, motif putih muncul." />
      <Title t={f - T.akhir[0]} out={999} term="Batik Tulis" desc="Diakui *UNESCO sebagai Warisan Budaya Takbenda Kemanusiaan, *2 Oktober 2009." />
    </AbsoluteFill>
  );
};
