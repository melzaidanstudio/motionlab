import React from "react";
import { C, DISPLAY, HAND, OUTLINE, SHADOW } from "./tokens";
import { EASE_OUT, EASE_POP, clamp01, span } from "./motion";

/**
 * "Foto bukti" ilustrasi yang menempel pada testimoni (pengganti foto asli; semua digambar kode).
 * Tiap jenis memperlihatkan PERISTIWANYA terjadi, bukan gambar diam:
 *  stain = noda di seragam larut oleh busa lalu berkilau
 *  fold  = baju terlipat jatuh satu per satu jadi tumpukan rapi, aroma wangi naik
 *  iron  = setrika meluncur, kerut di kerah hilang, uap mengepul
 *  night = malam, mobil antar berhenti di depan rumah, lampu teras menyala, jam 22.00
 * Tambah jenis baru untuk usaha lain (mis. "plate" untuk katering) dengan pola yang sama.
 */
export type ProofKind = "stain" | "fold" | "iron" | "night";

const Sparkle: React.FC<{ x: number; y: number; s: number; color?: string }> = ({ x, y, s, color = "#FFFFFF" }) =>
  s <= 0 ? null : (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 -16 C2 -4 4 -2 16 0 C4 2 2 4 0 16 C-2 4 -4 2 -16 0 C-4 -2 -2 -4 0 -16 Z"
      fill={color}
      stroke={C.ink}
      strokeWidth={2.2 / Math.max(0.3, s)}
      strokeLinejoin="round"
    />
  );

const Stain: React.FC<{ t: number }> = ({ t }) => {
  const clean = EASE_OUT(span(t, 14, 44));
  return (
    <g>
      <rect width={400} height={260} fill="#DCEBFF" />
      {/* seragam putih */}
      <g transform="translate(200 140)">
        <path d="M-70 -86 L-30 -100 Q0 -84 30 -100 L70 -86 L112 -46 L88 -18 L66 -38 L66 112 L-66 112 L-66 -38 L-88 -18 L-112 -46 Z" fill="#FFFFFF" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        <path d="M-30 -100 L0 -64 L30 -100" fill="none" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        <path d="M0 -64 L0 112" stroke={C.ink3} strokeWidth={3} />
        {[-36, -6, 24, 54, 84].map((y) => (
          <circle key={y} cx={0} cy={y} r={4} fill={C.ink3} />
        ))}
        <rect x={24} y={-34} width={30} height={30} rx={4} fill="none" stroke={C.ink3} strokeWidth={3} />
        {/* noda kecap */}
        <g opacity={1 - clean} transform={`scale(${1 - clean * 0.4}) translate(-36 10)`}>
          <path d="M0 -22 C18 -26 30 -10 24 6 C34 16 18 34 2 26 C-12 36 -30 22 -24 6 C-34 -6 -18 -26 0 -22 Z" fill="#6B3A1E" />
          <circle cx={30} cy={-24} r={6} fill="#6B3A1E" />
          <circle cx={-30} cy={30} r={4} fill="#6B3A1E" />
        </g>
      </g>
      {/* busa */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = span(t, 6 + i * 3, 20 + i * 3) * (1 - span(t, 34 + i * 2, 46 + i * 2));
        const x = 164 + Math.cos(i * 1.9) * 34;
        const y = 158 + Math.sin(i * 2.3) * 26;
        return a > 0 ? <circle key={i} cx={x} cy={y} r={10 + (i % 3) * 5} fill="rgba(255,255,255,0.9)" stroke={C.ink3} strokeWidth={2} opacity={a} /> : null;
      })}
      <Sparkle x={140} y={118} s={EASE_POP(span(t, 40, 52))} color={C.star} />
      <Sparkle x={196} y={176} s={EASE_POP(span(t, 46, 58)) * 0.7} color={C.star} />
      <Sparkle x={300} y={80} s={EASE_POP(span(t, 50, 62)) * 0.6} />
    </g>
  );
};

const Fold: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const cols = ["#9C7BE0", "#FFB21E", "#F4F0FF", "#EF8A7A", "#7FB3F0"];
  return (
    <g>
      <rect width={400} height={260} fill="#FFF0C8" />
      <rect x={70} y={226} width={260} height={14} rx={7} fill="rgba(47,31,59,0.15)" />
      {cols.map((c, i) => {
        const a = 6 + i * 7;
        const p = EASE_POP(span(t, a, a + 12));
        const y = 206 - i * 34;
        const dy = (1 - p) * -260;
        if (t < a) return null;
        return (
          <g key={i} transform={`translate(${200 + (i % 2 ? 4 : -4)} ${y + dy}) rotate(${(1 - p) * (i % 2 ? 10 : -10)})`}>
            <rect x={-110} y={-17} width={220} height={36} rx={9} fill={c} stroke={C.ink} strokeWidth={3.5} />
            <path d="M-110 2 L110 2" stroke="rgba(47,31,59,0.22)" strokeWidth={3} />
            <path d="M-20 -17 L0 -4 L20 -17" fill="none" stroke={C.ink} strokeWidth={3} />
          </g>
        );
      })}
      {/* aroma wangi */}
      {[0, 1, 2].map((i) => {
        const a = span(t, 44 + i * 4, 60 + i * 4);
        if (a <= 0) return null;
        const yy = 40 - ((frame * 0.8 + i * 14) % 30);
        return (
          <path
            key={i}
            d={`M${150 + i * 50} ${yy + 30} C ${140 + i * 50} ${yy + 16}, ${164 + i * 50} ${yy + 6}, ${152 + i * 50} ${yy - 8}`}
            stroke={C.brand}
            strokeWidth={4}
            fill="none"
            strokeLinecap="round"
            opacity={a * 0.8}
          />
        );
      })}
    </g>
  );
};

const Iron: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const x = -80 + EASE_OUT(span(t, 6, 44)) * 400;
  return (
    <g>
      <rect width={400} height={260} fill="#E3F0FA" />
      {/* kemeja: kerah dan kancing atas */}
      <path d="M30 260 L30 120 Q110 70 200 96 Q290 70 370 120 L370 260 Z" fill="#FFFFFF" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      <path d="M200 96 L132 70 L112 132 L200 150 Z" fill="#F7FBFF" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      <path d="M200 96 L268 70 L288 132 L200 150 Z" fill="#F7FBFF" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      <path d="M200 150 L200 260" stroke={C.ink3} strokeWidth={3} />
      <circle cx={200} cy={182} r={5} fill={C.ink3} />
      <circle cx={200} cy={226} r={5} fill={C.ink3} />
      {/* kerut: hilang saat setrika lewat */}
      {[
        [80, 180],
        [140, 120],
        [250, 116],
        [300, 190],
        [100, 230],
        [280, 236],
      ].map(([wx, wy], i) => (
        <path key={i} d={`M${wx - 24} ${wy} q8 -10 16 0 t16 0 t16 0`} stroke={C.ink3} strokeWidth={3} fill="none" opacity={x > wx ? 0 : 1} strokeLinecap="round" />
      ))}
      {/* setrika */}
      <g transform={`translate(${x} 150) rotate(-8)`}>
        <path d="M-70 30 L70 30 Q76 -6 40 -24 L-40 -24 Q-70 -10 -70 30 Z" fill={C.brand} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        <path d="M-30 -24 Q-30 -54 0 -54 L36 -54 Q48 -54 44 -36" fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        <rect x={-66} y={22} width={132} height={10} rx={4} fill="#D9D3E6" stroke={C.ink} strokeWidth={3} />
        {[0, 1, 2].map((i) => {
          const s = (frame * 0.06 + i * 0.33) % 1;
          return <circle key={i} cx={-40 + i * 34} cy={-60 - s * 50} r={8 + s * 10} fill="#FFFFFF" opacity={(1 - s) * 0.85 * (t < 50 ? 1 : 0.4)} />;
        })}
      </g>
      <Sparkle x={150} y={104} s={EASE_POP(span(t, 40, 52)) * 0.7} color={C.star} />
      <Sparkle x={262} y={110} s={EASE_POP(span(t, 46, 58)) * 0.6} color={C.star} />
    </g>
  );
};

const Night: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const vx = -170 + EASE_OUT(span(t, 4, 34)) * 300;
  const lit = span(t, 34, 40);
  const check = EASE_POP(span(t, 44, 56));
  return (
    <g>
      <rect width={900} height={260} fill="#3B2A57" />
      {[
        [80, 40],
        [210, 70],
        [380, 30],
        [520, 60],
        [840, 50],
      ].map(([sx, sy], i) => (
        <circle key={i} cx={sx} cy={sy} r={3} fill="#FFF3C4" opacity={0.5 + 0.5 * Math.sin(frame * 0.12 + i)} />
      ))}
      <circle cx={760} cy={64} r={34} fill="#FFF3C4" />
      <circle cx={776} cy={54} r={30} fill="#3B2A57" />
      {/* rumah */}
      <path d="M560 236 L560 130 L650 70 L740 130 L740 236 Z" fill="#6B5590" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      <rect x={588} y={160} width={46} height={76} rx={6} fill={lit > 0 ? "#FFD66B" : "#4A3A66"} stroke={C.ink} strokeWidth={4} />
      <rect x={662} y={150} width={50} height={42} rx={6} fill="#FFD66B" stroke={C.ink} strokeWidth={4} />
      <circle cx={611} cy={150} r={40 * lit} fill="#FFD66B" opacity={0.25 * lit} />
      <rect x={0} y={236} width={900} height={24} fill="#2A1D40" />
      {/* jam */}
      <g transform="translate(40 92)">
        <rect width={170} height={70} rx={16} fill="#2A1D40" stroke="#FFF3C4" strokeWidth={3} />
        <text x={85} y={50} textAnchor="middle" fontFamily={DISPLAY} fontSize={42} fill="#FFF3C4">
          {t < 30 ? "21.58" : "22.00"}
        </text>
      </g>
      {/* mobil */}
      <g transform={`translate(${vx + 220} 160) scale(0.6)`}>
        <path d="M8 104 L8 36 Q8 22 22 22 L136 22 Q150 22 156 34 L178 62 L204 70 Q214 74 214 86 L214 104 Z" fill={C.brandSoft} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <path d="M144 34 L166 62 L140 62 L140 34 Z" fill="#FFD66B" stroke={C.ink} strokeWidth={5} />
        <circle cx={52} cy={108} r={20} fill={C.ink} />
        <circle cx={170} cy={108} r={20} fill={C.ink} />
        <path d="M214 80 L300 64 L300 100 Z" fill="#FFF3C4" opacity={0.35} />
      </g>
      {/* centang tepat waktu */}
      <g transform={`translate(836 186) scale(${check})`}>
        <circle r={34} fill={C.star} stroke={C.ink} strokeWidth={4} />
        <path d="M-14 0 L-4 12 L16 -12" stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );
};

/**
 * Kartu "foto" bukti. `t` = frame lokal sejak kartu muncul. `wide` untuk strip lebar (night).
 * `caption` = keterangan tangan di bawah.
 */
export const ProofArt: React.FC<{ kind: ProofKind; t: number; frame: number; caption?: string; width?: number; rotate?: number }> = ({
  kind,
  t,
  frame,
  caption,
  width = 440,
  rotate = 2,
}) => {
  if (t < 0) return null;
  const wide = kind === "night";
  const vw = wide ? 900 : 400;
  const h = (width * 260) / vw;
  const p = EASE_POP(span(t, 0, 14));
  return (
    <div style={{ width, transform: `rotate(${rotate * p}deg) scale(${0.6 + 0.4 * p})`, opacity: clamp01(p * 2), transformOrigin: "top left" }}>
      <div style={{ border: OUTLINE, borderRadius: 30, overflow: "hidden", boxShadow: SHADOW, background: C.card, height: h }}>
        <svg width={width} height={h} viewBox={`0 0 ${vw} 260`} preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>
          {kind === "stain" ? <Stain t={t} /> : kind === "fold" ? <Fold t={t} frame={frame} /> : kind === "iron" ? <Iron t={t} frame={frame} /> : <Night t={t} frame={frame} />}
        </svg>
      </div>
      {caption ? <div style={{ fontFamily: HAND, fontSize: 34, color: C.ink2, marginTop: 10, marginLeft: 14 }}>{caption}</div> : null}
    </div>
  );
};
