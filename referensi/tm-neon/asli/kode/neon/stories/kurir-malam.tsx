/**
 * Cerita contoh: "Paket Tanpa Alamat" — teaser misteri 18 detik, tanpa suara.
 * Kurir malam membawa paket terakhir tanpa alamat; paket berdetak; seseorang mengawasi dari seberang
 * dan tersenyum di bawah payung; nama penerima muncul: nama si kurir sendiri. BERSAMBUNG.
 *
 * Hanya memakai kit/. Pola untuk cerita baru: satu komponen per shot, daftar SHOTS, <Film>.
 * Akting kurir lewat POSE + mixPose: tiap shot punya sikap tubuh sendiri, bukan hanya wajah.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ramp } from "../../../core/ease";
import { NeonSign, Rain, Ripples } from "../kit/city";
import { pulse } from "../kit/flicker";
import { Glow, NeonDefs, Tube } from "../kit/glow";
import { Bokeh, Kota } from "../kit/kota";
import { camera, CRT, Pesan, ShotDef, ShotSvg, shotOpacity, transitionState } from "../kit/layar";
import { C } from "../kit/palette";
import { TikMark } from "../kit/props";
import { KurirDepan, KurirMotor, mixPose, Pengintai, Pose, POSE } from "../kit/tokoh";

export const FPS = 30;
export const DURASI = 540;
const FADE = 14;

/** Cahaya magenta dari paket yang menyapu wajah dan badan (blend screen). */
const Wash: React.FC<{ x: number; y: number; r: number; o: number; color?: string }> = ({ x, y, r, o, color = C.magenta }) =>
  o > 0.01 ? <ellipse cx={x} cy={y} rx={r} ry={r * 0.9} fill={color} opacity={o} filter="url(#nb-soft)" style={{ mixBlendMode: "screen" }} /> : null;

/** Satu "tik" tiap periode: kembalikan fase 0..1 sesudah detak, atau -1. */
const tikPhase = (f: number, period: number, from = 0): number => (f < from ? -1 : ((f - from) % period) / period);

// ---- 1. MELAJU (hook): skuter melesat masuk, paket di rak berdetak ----------------------------------
const scrollAt = (f: number): number => {
  if (f < 50) return 40 * f;
  if (f < 80) {
    const t = f - 50;
    return 2000 + 40 * t - (40 * t * t) / 60;
  }
  return 2600;
};

const Melaju: ShotDef["C"] = ({ f, dur }) => {
  const scroll = scrollAt(f);
  const sx = interpolate(f, [0, 22], [-40, 560], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const moving = 1 - ramp(f, 60, 82);
  const s = 1.25;
  const spin = ((scroll + sx) / (2 * Math.PI * 62 * s)) * 360;
  const toleh = ramp(f, 30, 40) * (1 - ramp(f, 72, 82));
  const tick = pulse(f, 30);
  const tp = tikPhase(f, 30, 3);
  const bob = Math.sin(f * 0.55) * 3 * moving;
  const boxX = sx + -262 * s;
  const boxY = 1660 + bob - 372 * s;
  return (
    <ShotSvg>
      <g transform={camera(f, dur, { x: 540, y: 1000, z: 1.0 }, { x: 560, y: 1040, z: 1.06 })}>
        <Kota frame={f} id="melaju" horizon={1080} slide={scroll} />
        <Rain frame={f} seed="r1" count={110} />
        {/* garis kecepatan */}
        <g opacity={moving * 0.8}>
          {Array.from({ length: 12 }, (_, i) => {
            const y = 640 + ((i * 263) % 1100);
            const len = 200 + ((i * 97) % 220);
            const x = 1400 - ((f * 70 + i * 337) % 1900);
            return <path key={i} d={`M${x} ${y}h${len}`} stroke={i % 2 ? C.cyan : C.pink} strokeWidth={i % 3 ? 2.5 : 4} opacity={0.45} strokeLinecap="round" />;
          })}
        </g>
        <Wash x={boxX} y={boxY} r={230} o={0.25 + 0.4 * tick} />
        <g transform={`translate(${sx} ${1660 + bob}) scale(${s})`}>
          <KurirMotor f={f} spin={spin} toleh={toleh} lirik={toleh > 0.4 ? -1 : 1} ekspresi={toleh > 0.4 ? "heran" : "tenang"} paket={{ glow: 1, tick }} />
        </g>
        {tp >= 0 ? <TikMark x={boxX + 30} y={boxY - 200} t={tp} size={118} ring={{ x: boxX, y: boxY - 20, r: 150 }} /> : null}
        <Rain frame={f} seed="r1n" count={24} near />
      </g>
      <Pesan f={f} lines={["02.13 — paket terakhir.", "Tanpa alamat."]} head="ORDER #0213 · KURIR RAKA" y={310} start={2} cps={1.6} />
    </ShotSvg>
  );
};

// ---- 2. LABEL: membolak-balik paket, tidak ada alamat di mana pun, lalu angkat bahu ------------------
const Label: ShotDef["C"] = ({ f, dur }) => {
  const putar = interpolate(f, [4, 30, 40, 58], [0, 180, 180, 360], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });
  const toShrug = ramp(f, 60, 74, Easing.inOut(Easing.cubic));
  const periksa: Pose = { ...POSE.periksa, box: { ...POSE.periksa.box!, balik: putar % 360 } };
  const pose = mixPose(periksa, POSE.angkatBahu, toShrug);
  const tick = pulse(f + 10, 30) * 0.6;
  return (
    <ShotSvg>
      <g transform={camera(f, dur, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 1000, z: 1.07 })}>
        <Kota frame={f + 200} id="label" horizon={1290} zoom={1.5} slide={900} dim={0.25} />
        <Rain frame={f} seed="r2" count={90} opacity={0.8} />
        <g transform="translate(540 2240) scale(1.5)">
          <KurirDepan
            f={f}
            pose={pose}
            ekspresi={toShrug > 0.5 ? "heran" : "curiga"}
            gx={toShrug > 0.5 ? -0.15 : 0.35}
            gy={toShrug > 0.5 ? 0 : 1}
            paket={{ glow: 0.25, tick }}
          />
        </g>
        <Wash x={560} y={1300} r={240} o={0.12 + 0.12 * tick} />
        <Rain frame={f} seed="r2n" count={20} near />
      </g>
      <Pesan f={f} lines={["Pengirim: kosong.", "Penerima: kosong."]} head="DETAIL PAKET" y={300} start={8} />
    </ShotSvg>
  );
};

// ---- 3. DETAK: menunduk mendengarkan, lalu tersentak dan menarik paket ke dada ----------------------
const Detak: ShotDef["C"] = ({ f, dur }) => {
  const kaget = ramp(f, 16, 23, Easing.out(Easing.back(1.6)));
  const intip = ramp(f, 62, 84);
  const period = f < 50 ? 30 : 20;
  const tick = pulse(f, period);
  const tp = tikPhase(f, period, 0);
  const glow = interpolate(f, [0, 70], [0.4, 1], { extrapolateRight: "clamp" });
  const s = 1.65;
  const lirik: Pose = { ...POSE.sentak, head: { turn: -0.2, tilt: 4, dy: -10 } };
  const pose = mixPose(mixPose(POSE.dengar, POSE.sentak, kaget), lirik, intip);
  const by = 2400 + (pose.box?.y ?? -560) * s;
  const bx = 540 + (pose.box?.x ?? 0) * s;
  return (
    <ShotSvg>
      <g transform={camera(f, dur, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 1000, z: 1.06 })}>
        <Bokeh frame={f} seed="bk3" y0={300} y1={1700} />
        <Rain frame={f} seed="r3" count={80} opacity={0.7} />
        <g transform={`translate(540 2400) scale(${s})`}>
          <KurirDepan
            f={f}
            pose={pose}
            ekspresi={kaget > 0.3 ? (intip > 0.5 ? "takut" : "kaget") : "heran"}
            gx={kaget > 0.3 ? (intip > 0.5 ? 0.1 : -0.6) : 0}
            gy={kaget > 0.3 ? (intip > 0.5 ? 1 : 0) : 1}
            gemetar={kaget * 0.8}
            paket={{ glow, tick }}
          />
        </g>
        <Wash x={bx} y={by} r={340} o={(0.25 + 0.35 * tick) * glow} />
        <Wash x={540} y={by - 640} r={220} o={0.18 * tick * glow} />
        {tp >= 0 ? <TikMark x={Math.floor(f / period) % 2 ? 900 : 180} y={by - 260} t={tp} size={104} ring={{ x: bx, y: by, r: 260 }} /> : null}
        <Rain frame={f} seed="r3n" count={18} near />
      </g>
      <Pesan f={f} lines={["Lalu paketnya", "mulai berdetak..."]} head="PERINGATAN" color={C.red} y={300} start={10} />
    </ShotSvg>
  );
};

// ---- 4a. TOLEH: Raka menoleh lewat bahu, ada sosok di seberang jalan --------------------------------
const Toleh: ShotDef["C"] = ({ f, dur }) => {
  const notice = ramp(f, 8, 22, Easing.out(Easing.cubic));
  const tick = pulse(f, 20) * 0.8;
  const pose = mixPose(POSE.bawa, POSE.tolehBahu, notice);
  return (
    <ShotSvg>
      <g transform={camera(f, dur, { x: 560, y: 1080, z: 1.0 }, { x: 610, y: 1080, z: 1.06 })}>
        <Kota frame={f + 400} id="intai" horizon={900} base={1390} slide={300} />
        <Rain frame={f} seed="r4" count={120} />
        <g transform="translate(790 1420) scale(0.62)">
          <Pengintai f={f} senyum={0.2} tilt={4} />
        </g>
        <g transform="translate(0 2840) scale(1 -1)" opacity={0.3} filter="url(#nb-refl)">
          <g transform="translate(790 1420) scale(0.62)">
            <Pengintai f={f} senyum={0.2} tilt={4} />
          </g>
        </g>
        <g transform="translate(300 2160) scale(1.4)">
          <KurirDepan f={f} pose={pose} ekspresi={notice > 0.5 ? "takut" : "heran"} gx={f < 6 ? 0 : 1} gy={-0.2} gemetar={notice * 0.4} paket={{ glow: 0.8, tick }} />
        </g>
        <Wash x={270} y={1300} r={220} o={0.3 * tick} />
        <Rain frame={f} seed="r4n" count={22} near />
      </g>
      <Pesan f={f} lines={["Dari seberang jalan,", "ada yang mengawasi."]} head="?" color={C.pink} y={300} start={8} cps={1.6} />
    </ShotSvg>
  );
};

// ---- 4b. SENYUM: sosok berpayung dari dekat, mengangkat topi, tersenyum pelan; pantulannya di genangan --
const Senyum: ShotDef["C"] = ({ f, dur }) => {
  const angkat = ramp(f, 4, 24, Easing.inOut(Easing.cubic));
  const senyum = ramp(f, 16, 46, Easing.inOut(Easing.sin));
  const curb = 1350;
  const sosok = (
    <g transform="translate(560 1850) scale(1.5)">
      <Pengintai f={f} angkat={angkat} senyum={senyum} tilt={-3 + 5 * senyum} tetes />
    </g>
  );
  return (
    <ShotSvg>
      <g transform={camera(f, dur, { x: 540, y: 960, z: 1.0 }, { x: 556, y: 900, z: 1.08 })}>
        <Kota frame={f + 520} id="senyum" horizon={1150} zoom={1.35} slide={520} dim={0.4} />
        <NeonSign x={880} y={560} text="HOTEL" size={70} color={C.pink} frame={f} seed="ht" box={C.pink} />
        <Rain frame={f} seed="r4b" count={90} opacity={0.8} />
        {sosok}
        {/* jalan basah di depan trotoar menutup kaki; genangan memantulkan sosok dan papan */}
        <defs>
          <linearGradient id="genangan-bg" x1="0" y1={curb} x2="0" y2={1920} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#2a0a3a" />
            <stop offset="0.5" stopColor="#12062a" />
            <stop offset="1" stopColor="#07041a" />
          </linearGradient>
          <clipPath id="genangan-clip">
            <rect x={-200} y={curb} width={1480} height={900} />
          </clipPath>
        </defs>
        <rect x={-200} y={curb} width={1480} height={900} fill="url(#genangan-bg)" />
        {/* pantulan dimampatkan (skala tegak 0,45) supaya payung, wajah, dan papan masuk ke genangan */}
        <g clipPath="url(#genangan-clip)">
          <g opacity={0.9} filter="url(#nb-refl)">
            <g transform={`translate(0 ${curb}) scale(1 -0.45) translate(0 ${-curb})`}>
              <Kota frame={f + 520} id="senyum-r" horizon={1150} zoom={1.35} slide={520} dim={0.4} />
              <NeonSign x={880} y={560} text="HOTEL" size={70} color={C.pink} frame={f} seed="ht" box={C.pink} />
              {sosok}
            </g>
          </g>
          <rect x={-200} y={curb} width={1480} height={900} fill="#07041a" opacity={0.25} />
        </g>
        {/* kilau basah: garis cahaya mendatar di permukaan genangan */}
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M${-100 + ((i * 317 + f * 2) % 900)} ${curb + 60 + i * 95}h${180 + i * 40}`} stroke={i % 2 ? C.pink : C.cyan} strokeWidth={3} opacity={0.35} strokeLinecap="round" />
        ))}
        <Ripples frame={f} seed="rp-gen" y0={curb + 30} y1={1900} color={C.red} count={18} />
        <Glow size="s">
          <Tube d={`M-200 ${curb}H1280`} color={C.magenta} w={4} />
        </Glow>
        <Rain frame={f} seed="r4bn" count={16} near />
      </g>
    </ShotSvg>
  );
};

// ---- 5. NAMA: nama penerima muncul sendiri di label, Raka mundur selangkah --------------------------
const Nama: ShotDef["C"] = ({ f, dur }) => {
  const NAME = "RAKA";
  const typed = Math.max(0, Math.min(NAME.length, Math.floor((f - 18) / 5)));
  const done = typed >= NAME.length;
  const shock = ramp(f, 40, 50, Easing.out(Easing.back(1.4)));
  const tick = pulse(f, 20);
  const s = 1.9;
  const feet = 2620;
  const lihat: Pose = { ...POSE.dengar, head: { turn: 0, tilt: 8, dy: 10 }, box: { x: 0, y: -575, rot: 0, balik: 0, s: 1 } };
  const mundur: Pose = { ...POSE.mundur, box: { ...POSE.mundur.box!, y: -560, s: 1.22 } };
  const pose = mixPose(lihat, mundur, shock);
  const by = feet + (pose.box?.y ?? -540) * s;
  return (
    <ShotSvg>
      <g transform={camera(f, dur, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 1000, z: 1.05 })}>
        <Bokeh frame={f} seed="bk5" y0={250} y1={1700} />
        <Rain frame={f} seed="r5" count={70} opacity={0.6} />
        <g transform={`translate(${540 + 30 * shock} ${feet - 70 * shock}) scale(${s - 0.16 * shock})`}>
          <KurirDepan
            f={f}
            pose={pose}
            ekspresi={shock > 0.3 ? "kaget" : "takut"}
            gx={0}
            gy={shock > 0.3 ? 0.6 : 1}
            gemetar={1}
            paket={{ glow: 1, tick, kepada: NAME.slice(0, typed), inkColor: C.red }}
          />
        </g>
        <Wash x={540} y={by} r={300} o={0.3 * tick + (done ? 0.12 : 0)} color={C.red} />
        <Rain frame={f} seed="r5n" count={16} near />
      </g>
      <Pesan f={f} lines={["Penerima: RAKA. Dia sendiri."]} head="NAMA DITEMUKAN" color={C.red} y={290} start={44} size={52} />
    </ShotSvg>
  );
};

// ---- 6. BERSAMBUNG ------------------------------------------------------------------------------
const Bersambung: ShotDef["C"] = ({ f, dur }) => {
  const word = "BERSAMBUNG";
  const reveal = word.split("").map((_, i) => {
    const a = 10 + i * 3;
    const r = ramp(f, a, a + 6);
    // satu huruf (huruf ke-6) sempat ragu: redup sebentar, lalu nyala
    return i === 5 ? r * (1 - 0.7 * Math.exp(-(((f - 48) / 2.5) ** 2))) : r;
  });
  return (
    <ShotSvg>
      <g transform={camera(f, dur, { x: 540, y: 960, z: 1.04 }, { x: 540, y: 960, z: 1.0 })}>
        <Kota frame={f + 600} id="sambung" horizon={1250} slide={1400} dim={0.45} fasad={[]} />
        <Rain frame={f} seed="r6" count={100} />
        <NeonSign x={540} y={720} text="PAKET TANPA ALAMAT" size={58} color={C.cyan} frame={f} seed="judul" box={null} glow="s" />
        <NeonSign x={540} y={930} text={word} size={150} color={C.magenta} frame={f} seed="bs" flick={false} reveal={reveal} glow="l" spacing={0.02} />
        <g opacity={ramp(f, 40, 56)}>
          <Glow size="s">
            <path d="M190 990H890" stroke={C.magenta} strokeWidth={4} />
          </Glow>
        </g>
        <g transform="translate(540 1680) scale(0.5)">
          <Pengintai f={f} angkat={0.9 * ramp(f, 34, 64)} senyum={1} tilt={-4 + 8 * ramp(f, 34, 64)} tetes />
        </g>
        <Rain frame={f} seed="r6n" count={18} near />
      </g>
      <Pesan f={f} lines={["Siapa pengirimnya?"]} head="BALAS DI KOMENTAR" y={300} start={30} size={58} color={C.magenta} />
    </ShotSvg>
  );
};

export const SHOTS: ShotDef[] = [
  { id: "melaju", from: 0, to: 104, C: Melaju },
  { id: "label", from: 90, to: 196, C: Label },
  { id: "detak", from: 182, to: 290, C: Detak },
  { id: "toleh", from: 276, to: 342, C: Toleh },
  { id: "senyum", from: 328, to: 392, C: Senyum },
  { id: "nama", from: 378, to: 470, C: Nama },
  { id: "sambung", from: 456, to: DURASI, C: Bersambung },
];

export const KurirMalam: React.FC = () => {
  const frame = useCurrentFrame();
  const { trans, ca } = transitionState(frame, SHOTS, FADE);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <NeonDefs ca={ca} frame={frame} />
      {SHOTS.map((s, i) =>
        frame >= s.from && frame < s.to ? (
          <AbsoluteFill key={s.id} style={{ opacity: shotOpacity(frame, s.from, FADE, i === 0) }}>
            <s.C f={frame - s.from} dur={s.to - s.from} frame={frame} />
          </AbsoluteFill>
        ) : null,
      )}
      <CRT frame={frame} trans={trans} />
    </AbsoluteFill>
  );
};

/** Sampul 1080x1350: Raka memeluk paket berlabel namanya sendiri, pengintai tersenyum di seberang, judul neon. */
export const SampulKurir: React.FC = () => {
  const f = 40;
  const pose: Pose = { ...POSE.tolehBahu, head: { turn: 0.55, tilt: -4, dy: -6 }, turn: 0.3, box: { x: -10, y: -560, rot: -4, balik: 0, s: 1.05 } };
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <NeonDefs ca={2.5} frame={f} />
      <svg viewBox="0 0 1080 1350" width={1080} height={1350} style={{ position: "absolute", inset: 0 }}>
        <g filter="url(#nb-ca)">
          <rect width={1080} height={1350} fill={C.ink} />
          <g transform="translate(0 -330)">
            <Kota frame={f} id="sampul" horizon={900} base={1300} slide={300} />
            <g transform="translate(840 1400) scale(0.7)">
              <Pengintai f={f} angkat={1} senyum={1} tilt={6} />
            </g>
            <Rain frame={f} seed="rs" count={100} />
            <g transform="translate(350 2040) scale(1.32)">
              <KurirDepan f={f} pose={pose} ekspresi="takut" gx={1} gy={-0.2} paket={{ glow: 1, tick: 0.9, kepada: "RAKA", inkColor: C.red }} />
            </g>
            <Wash x={340} y={1300} r={260} o={0.35} />
            <Rain frame={f} seed="rsn" count={14} near />
          </g>
          <NeonSign x={540} y={150} text="PAKET" size={110} color={C.magenta} frame={f} seed="sp1" flick={false} glow="l" />
          <NeonSign x={540} y={250} text="TANPA ALAMAT" size={70} color={C.cyan} frame={f} seed="sp2" flick={false} />
        </g>
      </svg>
      <CRT frame={f} />
    </AbsoluteFill>
  );
};
