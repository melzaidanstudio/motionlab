import React from "react";
import { MONO } from "./fonts";
import { ellD, Glow, rectD, Tube } from "./glow";
import { C, mix } from "./palette";

export type PaketProps = {
  /** 0..1 cahaya dari dalam kotak (celah tutup, aura). */
  glow?: number;
  /** 0..1 denyut detak saat ini (pakai pulse()). */
  tick?: number;
  /** Isi baris KEPADA, diketik (substring). Kosong = garis kosong. */
  kepada?: string;
  /** Isi baris ALAMAT. */
  alamat?: string;
  /** Warna tulisan nama yang muncul. */
  inkColor?: string;
  /** Lebar dan tinggi muka depan (satuan lokal). */
  w?: number;
  h?: number;
  /** Perbesar huruf label (1 = bawaan). Untuk paket kecil di layar, mis. di rak skuter, pakai 1,3-1,5. */
  labelK?: number;
  /**
   * Kotak diputar di sumbu tegak (derajat): 0 = muka depan berlabel, 90 = sisi samping, 180 = muka belakang
   * (polos, hanya selotip). Dipakai untuk adegan "membolak-balik paket mencari alamat".
   */
  balik?: number;
};

/**
 * Paket kardus tampak depan sedikit dari atas, titik (0,0) di tengah muka depan.
 * Garis tepi tabung oranye, selotip di tengah, label kertas, LED detak, cahaya bocor dari celah tutup.
 * Dengan `balik` kotak berputar seperti benda 3D: muka depan menyempit, sisi samping melebar.
 */
export const Paket: React.FC<PaketProps> = ({ glow = 0, tick = 0, kepada = "", alamat = "", inkColor = C.red, w = 230, h = 180, labelK = 1, balik = 0 }) => {
  const hh = h / 2;
  const depth = w * 0.62;
  const th = (balik * Math.PI) / 180;
  const cs = Math.cos(th);
  const sn = Math.sin(th);
  const wa = w * Math.abs(cs); // muka depan/belakang
  const ws = depth * Math.abs(sn); // sisi samping
  const total = wa + ws;
  const x0 = -total / 2;
  // sisi samping di kanan bila sin > 0, di kiri bila sin < 0
  const faceX = sn >= 0 ? x0 : x0 + ws;
  const sideX = sn >= 0 ? x0 + wa : x0;
  const front = cs >= 0;
  const leak = glow * (0.55 + 0.45 * tick);
  const lw = w * 0.74;
  const lx = -lw / 2 - w * 0.02;
  const ly = -hh * 0.2;
  const lh = h * 0.58;
  const fs = h * 0.125 * labelK;
  const top = `M${x0} ${-hh}L${x0 + 20} ${-hh - 30}L${x0 + total - 20} ${-hh - 30}L${x0 + total} ${-hh}Z`;
  const outline = rectD(x0, -hh, total, h, 6);
  const faceCx = faceX + wa / 2;
  return (
    <g>
      {/* aura di belakang kotak */}
      {leak > 0.01 ? <path d={ellD(0, -10, w * 1.05, h * 1.05)} fill={C.magenta} opacity={0.36 * leak} filter="url(#nb-soft)" /> : null}
      <path d={top} fill={C.boxTop} />
      {wa > 1 ? <path d={rectD(faceX, -hh, wa, h, 4)} fill={C.box} /> : null}
      {ws > 1 ? <path d={rectD(sideX, -hh, ws, h, 4)} fill={mix(C.box, C.ink, 0.35)} /> : null}
      {/* selotip di tengah muka (ikut menyempit) */}
      {wa > 8 ? (
        <path d={`M${faceCx - wa * 0.08} ${-hh - 30}H${faceCx + wa * 0.08}V${hh}H${faceCx - wa * 0.08}Z`} fill={mix(C.boxTop, C.paperDim, 0.25)} opacity={0.8} />
      ) : null}
      {/* celah tutup bercahaya */}
      <Glow size="m" opacity={leak}>
        <path d={`M${x0 + 10} ${-hh}H${x0 + total - 10}`} stroke={C.pink} strokeWidth={5} strokeLinecap="round" />
        <path d={`M${x0 + 30} ${-hh}H${x0 + total - 30}`} stroke={C.white} strokeWidth={2} strokeLinecap="round" />
      </Glow>
      <Glow size="s">
        <Tube d={outline} color={C.amber} w={4} />
        <Tube d={`M${x0} ${-hh}L${x0 + 20} ${-hh - 30}L${x0 + total - 20} ${-hh - 30}L${x0 + total} ${-hh}`} color={C.amber} w={4} />
        {ws > 2 && wa > 2 ? <Tube d={`M${sideX + (sn >= 0 ? 0 : ws)} ${-hh}V${hh}`} color={C.amber} w={3} /> : null}
      </Glow>
      {/* label kertas: hanya di muka depan, menyempit mengikuti putaran */}
      {front && wa > 20 ? (
        <g transform={`translate(${faceCx} 0) scale(${Math.abs(cs)} 1)`}>
          <path d={rectD(lx, ly, lw, lh, 4)} fill={mix(C.paper, C.pink, leak * 0.25)} />
          <path d={rectD(lx, ly, lw, lh, 4)} fill="none" stroke={C.paperDim} strokeWidth={2} />
          <text x={lx + lw * 0.05} y={ly + lh * 0.38} fontFamily={MONO} fontSize={fs} fill="#2a1840">
            KEPADA:
          </text>
          <text x={lx + lw * 0.05} y={ly + lh * 0.82} fontFamily={MONO} fontSize={fs} fill="#2a1840">
            ALAMAT:
          </text>
          <path
            d={`M${lx + lw * 0.05 + fs * 4.1} ${ly + lh * 0.42}H${lx + lw * 0.95}M${lx + lw * 0.05 + fs * 4.1} ${ly + lh * 0.86}H${lx + lw * 0.95}`}
            stroke="#6b5a80"
            strokeWidth={2.5}
            strokeDasharray="6 5"
          />
          {kepada ? (
            <text x={lx + lw * 0.05 + fs * 4.2} y={ly + lh * 0.39} fontFamily={MONO} fontSize={fs * 1.2} fill={inkColor} fontWeight={700}>
              {kepada}
            </text>
          ) : null}
          {alamat ? (
            <text x={lx + lw * 0.05 + fs * 4.2} y={ly + lh * 0.82} fontFamily={MONO} fontSize={fs} fill={inkColor}>
              {alamat}
            </text>
          ) : null}
        </g>
      ) : null}
      {/* muka belakang: polos, hanya selotip silang (tidak ada alamat di mana pun) */}
      {!front && wa > 20 ? (
        <path d={`M${faceCx - wa * 0.42} ${-hh * 0.1}H${faceCx + wa * 0.42}`} stroke={mix(C.boxTop, C.paperDim, 0.25)} strokeWidth={h * 0.12} opacity={0.75} />
      ) : null}
      {/* LED detak di muka depan */}
      {front && wa > 40 ? (
        <g>
          <circle cx={faceX + wa - 20 * Math.abs(cs)} cy={-hh + 20} r={8} fill="#3a1020" />
          <Glow size="m" opacity={Math.max(0.15, tick)}>
            <circle cx={faceX + wa - 20 * Math.abs(cs)} cy={-hh + 20} r={8} fill={C.red} />
          </Glow>
        </g>
      ) : null}
    </g>
  );
};

/**
 * Tanda bunyi "tik" yang muncul dari paket lalu memudar, dengan cincin gelombang yang melebar.
 * t = 0..1 dalam satu detak. Huruf diberi tepi gelap supaya terbaca di atas lampu kota.
 * Ukuran minimal 90 di frame 1080 supaya terbaca di ponsel.
 */
export const TikMark: React.FC<{ x: number; y: number; t: number; size?: number; color?: string; text?: string; ring?: { x: number; y: number; r: number } }> = ({
  x,
  y,
  t,
  size = 96,
  color = C.red,
  text = "tik",
  ring,
}) => {
  if (t <= 0 || t >= 1) return null;
  const sc = 0.75 + 0.45 * Math.min(1, t * 5);
  const op = t < 0.1 ? t / 0.1 : 1 - Math.max(0, t - 0.35) / 0.65;
  return (
    <g>
      {ring ? (
        <Glow size="s" opacity={(1 - t) * 0.9}>
          <ellipse cx={ring.x} cy={ring.y} rx={ring.r * (0.6 + t * 1.2)} ry={ring.r * (0.6 + t * 1.2) * 0.8} fill="none" stroke={color} strokeWidth={6 * (1 - t) + 1.5} />
        </Glow>
      ) : null}
      <g transform={`translate(${x} ${y - t * 50}) scale(${sc}) rotate(-6)`} opacity={op}>
        <text x={0} y={0} fontFamily={MONO} fontSize={size} fill="none" stroke={C.ink} strokeWidth={size * 0.2} strokeLinejoin="round" textAnchor="middle" letterSpacing={4}>
          {text}
        </text>
        <Glow size="m">
          <text x={0} y={0} fontFamily={MONO} fontSize={size} fill={color} stroke={color} strokeWidth={size * 0.04} textAnchor="middle" letterSpacing={4}>
            {text}
          </text>
        </Glow>
        <text x={0} y={0} fontFamily={MONO} fontSize={size} fill={mix(color, "#ffffff", 0.55)} textAnchor="middle" letterSpacing={4}>
          {text}
        </text>
      </g>
    </g>
  );
};
