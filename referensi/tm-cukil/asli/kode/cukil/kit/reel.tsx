import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { polyD, Pt, taper } from "./gouge";
import { INK, PAPER, PLATE, H, W } from "./palette";
import { InkLoad, onThrees, Paper, PaperTop, PencilMarks, PrintDefs, PrintShot } from "./print";

/** Lama transisi (frame). Shot berikutnya mulai TRANS frame sebelum shot ini selesai. */
export const TRANS = 18;

export type Shot = {
  id: string;
  from: number;
  dur: number;
  /** roller: rol tinta lewat dari atas ke bawah meninggalkan cetakan baru.
   *  press: lembar kertas baru masuk lalu ditekan, tinta muncul dari tipis ke penuh. */
  enter: "cut" | "roller" | "press";
  render: (f: number) => React.ReactNode;
};

/** Susun shot berurutan dengan tumpang TRANS frame. */
export const sequence = (items: { id: string; dur: number; enter: Shot["enter"]; render: Shot["render"] }[]): { shots: Shot[]; total: number } => {
  let t = 0;
  const shots = items.map((it, i) => {
    const s = { ...it, from: t };
    t += it.dur - (i < items.length - 1 ? TRANS : 0);
    return s;
  });
  return { shots, total: t };
};

/** Kamera kecil: skala dan geser pelan, dibulatkan ke kelipatan 3 frame (terasa dicetak). */
export const Cam: React.FC<{ f: number; dur: number; z0?: number; z1?: number; dx?: number; dy?: number; cx?: number; cy?: number; children: React.ReactNode }> = ({
  f,
  dur,
  z0 = 1,
  z1 = 1.05,
  dx = 0,
  dy = 0,
  cx = W / 2,
  cy = H / 2,
  children,
}) => {
  const t = interpolate(onThrees(f), [0, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });
  const z = z0 + (z1 - z0) * t;
  return <g transform={`translate(${cx + dx * t} ${cy + dy * t}) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>;
};

/**
 * Rol tinta (brayer) melintang selebar pelat: silinder karet bertinta indigo dengan tutup ujung
 * dan baut as, rangka besi berbentuk garpu dari kedua ujung as ke tengah, gagang kayu bubut merah
 * berserat dengan cincin logam. Garis kilap tinta basah tertinggal tepat di belakang rol.
 */
const Roller: React.FC<{ y: number; f: number }> = ({ y, f }) => {
  const P = PAPER.light;
  const K = INK.black;
  const r = 50;
  const xa = 30;
  const xb = W - 30;
  const spin = (onThrees(f, 2) * 11) % 46;
  // rusuk karet yang berputar: guratan miring tipis di badan rol
  let ribs = "";
  for (let k = -1; k < 26; k++) {
    const x = xa + 20 + k * 46 + spin;
    if (x < xa + 16 || x > xb - 16) continue;
    ribs += taper([[x - 6, y - r * 0.62], [x, y - r * 0.1], [x + 4, y + r * 0.5]], 5);
  }
  // rangka garpu: dari as kiri/kanan naik ke leher di tengah
  const neckY = y - 210;
  const fork = `M${xa} ${y}C${xa + 10} ${y - 120} ${W / 2 - 220} ${neckY + 10} ${W / 2 - 40} ${neckY}L${W / 2 + 40} ${neckY}C${W / 2 + 220} ${neckY + 10} ${xb - 10} ${y - 120} ${xb} ${y}`;
  // gagang kayu bubut: profil lonjong dengan leher
  const hx = W / 2;
  const h0 = neckY - 30;
  const prof: [number, number][] = [
    [0, 18],
    [20, 24],
    [40, 20],
    [70, 30],
    [130, 38],
    [190, 36],
    [230, 28],
    [250, 14],
  ];
  const handle = polyD([...prof.map(([d, w]) => [hx - w, h0 - d] as Pt), ...prof.slice().reverse().map(([d, w]) => [hx + w, h0 - d] as Pt)]);
  let grain = "";
  for (let i = 0; i < 4; i++) {
    const off = -18 + i * 12;
    grain += taper([[hx + off * 0.7, h0 - 60], [hx + off, h0 - 130], [hx + off * 0.8, h0 - 220]], 4.5);
  }
  const cap = (cx: number) => (
    <g>
      <ellipse cx={cx} cy={y} rx={16} ry={r + 4} fill={K} stroke={P} strokeWidth={5} />
      <circle cx={cx} cy={y} r={11} fill={P} />
      <circle cx={cx} cy={y} r={5} fill={K} />
    </g>
  );
  return (
    <g>
      {/* bayangan rol pada cetakan lama: tiga guratan hitam pendek di bawahnya */}
      <path d={taper([[xa, y + r + 16], [W / 2, y + r + 20], [xb, y + r + 16]], 14, 0.2) + taper([[xa + 40, y + r + 40], [W / 2, y + r + 44], [xb - 40, y + r + 40]], 7, 0.2)} fill={K} opacity={0.85} />
      {/* kilap tinta basah tepat di belakang rol */}
      <path d={taper([[xa + 30, y - r - 26], [W / 2, y - r - 30], [xb - 30, y - r - 26]], 9, 0.2)} fill={INK.indigo} />
      <path d={taper([[xa + 120, y - r - 30], [W / 2 - 100, y - r - 33]], 4) + taper([[W / 2 + 60, y - r - 32], [xb - 160, y - r - 29]], 4)} fill={P} />
      {/* rangka */}
      <path d={fork} fill="none" stroke={P} strokeWidth={30} strokeLinecap="round" />
      <path d={fork} fill="none" stroke={K} strokeWidth={18} strokeLinecap="round" />
      <path d={fork} fill="none" stroke={P} strokeWidth={3} strokeLinecap="round" strokeDasharray="60 40" transform="translate(0 -3)" />
      <path d={`M${W / 2 - 40} ${neckY}L${W / 2 + 40} ${neckY}L${W / 2 + 18} ${h0 + 6}L${W / 2 - 18} ${h0 + 6}Z`} fill={K} stroke={P} strokeWidth={5} paintOrder="stroke" />
      {/* gagang */}
      <path d={handle} fill={INK.red} stroke={P} strokeWidth={6} paintOrder="stroke" />
      <path d={grain} fill={K} opacity={0.75} />
      <rect x={hx - 26} y={h0 - 42} width={52} height={14} rx={4} fill={K} stroke={P} strokeWidth={4} />
      <rect x={hx - 20} y={h0 - 6} width={40} height={14} rx={4} fill={K} stroke={P} strokeWidth={4} />
      {/* silinder */}
      <rect x={xa} y={y - r} width={xb - xa} height={r * 2} rx={10} fill={K} stroke={P} strokeWidth={7} />
      <rect x={xa + 10} y={y - r * 0.15} width={xb - xa - 20} height={r * 0.95} rx={8} fill={INK.indigo} />
      <path d={ribs} fill={P} opacity={0.85} />
      <path d={taper([[xa + 20, y - r * 0.55], [W / 2, y - r * 0.62], [xb - 20, y - r * 0.55]], 9, 0.2)} fill={P} />
      {cap(xa)}
      {cap(xb)}
    </g>
  );
};

/** Bayangan tepi lembar kertas baru (guratan hitam tegak, bukan bayangan lembut). */
const SheetEdge: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <path d={taper([[x - 10, 0], [x - 12, H / 2], [x - 10, H]], 16, 0.15) + taper([[x - 32, 40], [x - 34, H / 2], [x - 32, H - 40]], 6, 0.2)} fill={INK.black} opacity={0.9} />
    <rect x={x - 4} y={0} width={8} height={H} fill={PAPER.light} />
  </g>
);

/**
 * Pemutar cetakan: menggambar shot yang aktif di dalam pelat, transisi rol/tekan,
 * lalu tekstur kertas dan tanda pensil di atasnya.
 */
export const PrintReel: React.FC<{ shots: Shot[]; id: string; title: string; edition: string }> = ({ shots, id, title, edition }) => {
  const frame = useCurrentFrame();
  const live = shots.filter((s) => frame >= s.from && frame < s.from + s.dur);
  const layers: React.ReactNode[] = [];
  const over: React.ReactNode[] = [];
  live.forEach((s) => {
    const f = frame - s.from;
    let content = (
      <PrintShot f={f} shot={s.id}>
        <rect x={0} y={0} width={W} height={H} fill={PAPER.light} />
        <g filter={`url(#${id}rough)`}>{s.render(f)}</g>
      </PrintShot>
    );
    if (s.enter === "roller" && f < TRANS) {
      const p = interpolate(onThrees(f, 2), [0, TRANS - 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
      const ry = PLATE.y0 - 60 + p * (PLATE.y1 - PLATE.y0 + 140);
      content = (
        <g>
          <clipPath id={`${id}${s.id}rc`}>
            <rect x={0} y={0} width={W} height={ry} />
          </clipPath>
          <g clipPath={`url(#${id}${s.id}rc)`}>{content}</g>
        </g>
      );
      over.push(<Roller key={s.id} y={ry} f={f} />);
    }
    if (s.enter === "press" && f < TRANS) {
      // lembar baru yang SUDAH bertinta diletakkan di atas cetakan lama dari kanan, lalu ditekan:
      // tinta lama terlihat sampai tertutup, tinta baru terlihat sejak frame pertama (tidak ada
      // frame kertas kosong). Bintik "cetakan pertama" tipis lalu hilang saat tekanan selesai.
      const slide = 12;
      const p = interpolate(onThrees(f, 2), [0, slide - 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
      const sx = W * 0.94 * (1 - p);
      const rot = (1 - p) * 2.2;
      const amt = interpolate(onThrees(f, 3), [0, TRANS - 3], [0.32, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const bump = f >= slide && f < slide + 4 ? 0.012 : 0;
      const z = 1 + bump;
      content = (
        <g transform={`translate(${sx} 0) rotate(${rot} 0 ${H})`}>
          <g transform={`translate(${W / 2} ${H / 2}) scale(${z}) translate(${-W / 2} ${-H / 2})`}>
            {content}
            <InkLoad id={`${id}${s.id}${Math.round(amt * 20)}`} amt={amt} seed={7} />
          </g>
          {p < 1 ? <SheetEdge x={0} /> : null}
        </g>
      );
    }
    layers.push(<g key={s.id}>{content}</g>);
  });
  return (
    <AbsoluteFill style={{ backgroundColor: PAPER.base }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <PrintDefs id={id} f={frame} />
        <Paper id={id} />
        <g clipPath={`url(#${id}plate)`}>
          {layers}
          {over}
        </g>
        <PaperTop id={id} />
        <PencilMarks title={title} edition={edition} />
      </svg>
    </AbsoluteFill>
  );
};
