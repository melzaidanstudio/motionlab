/**
 * Teks layar: kalimat besar per kata (mengikuti waktu ucapan), judul grafik, sumber data, label merek, kartu penutup.
 *
 *   <Caption f={f} from={0} to={146} lines={[words("Tahun 1990,", [2, 11]), words("Vietnam paling buncit", [50, 68, 82], ["buncit"])]} />
 * Kata yang belum diucapkan tampil redup (tata letak tidak bergeser); kata di daftar `hi` berwarna kuning.
 */
import React from "react";
import { Easing } from "remotion";
import { ramp } from "../../../core/ease";
import { C, H, NUM, SANS, W } from "./palette";

export type Word = { w: string; at: number; hi?: boolean };

/** Pecah kalimat per spasi, beri frame mulai per kata. Kata yang ada di `hi` (tanpa tanda baca) disorot. */
export const words = (s: string, ats: number[], hi: string[] = []): Word[] =>
  s.split(" ").map((w, i) => ({ w, at: ats[Math.min(i, ats.length - 1)], hi: hi.includes(w.replace(/[.,!?…]/g, "")) }));

/** Kalimat VO besar. y = baris pertama (baseline). Maks 3 baris x ~24 huruf pada size 68. */
export const Caption: React.FC<{ f: number; from: number; to: number; lines: Word[][]; y?: number; size?: number; color?: string }> = ({
  f,
  from,
  to,
  lines,
  y = 380,
  size = 68,
  color = C.ink,
}) => {
  if (f < from - 1 || f > to + 1) return null;
  const inn = ramp(f, from, from + 6, Easing.out(Easing.cubic));
  const out = 1 - ramp(f, to - 5, to);
  const lh = size * 1.14;
  return (
    <g opacity={Math.min(inn, out)} transform={`translate(${W / 2} ${y + 18 * (1 - inn)})`}>
      {lines.map((line, li) => (
        <text
          key={li}
          x={0}
          y={li * lh}
          textAnchor="middle"
          fontFamily={SANS}
          fontWeight={900}
          fontSize={size}
          letterSpacing={-0.5}
          stroke="#050814"
          strokeWidth={12}
          strokeLinejoin="round"
          paintOrder="stroke"
        >
          {line.map((wd, wi) => {
            const a = ramp(f, wd.at - 2, wd.at + 3);
            return (
              <tspan key={wi} fill={wd.hi ? C.hi : color} opacity={0.22 + 0.78 * a}>
                {(wi ? " " : "") + wd.w}
              </tspan>
            );
          })}
        </text>
      ))}
    </g>
  );
};

/** Judul grafik kiri atas + subjudul, dan label merek kanan atas. */
export const Header: React.FC<{ title: string; sub: string; brand?: string; y?: number }> = ({ title, sub, brand = "TypeMotion", y = 196 }) => (
  <g>
    <text x={60} y={y} fontFamily={SANS} fontWeight={900} fontSize={40} letterSpacing={2} fill={C.ink}>
      {title}
    </text>
    <text x={60} y={y + 44} fontFamily={SANS} fontWeight={600} fontSize={28} fill={C.ink2}>
      {sub}
    </text>
    <Brand x={1020} y={y - 12} text={brand} />
  </g>
);

/** Label merek kecil berbentuk pil, rata kanan di (x,y). */
export const Brand: React.FC<{ x: number; y: number; text?: string }> = ({ x, y, text = "TypeMotion" }) => {
  const w = text.length * 17 + 56;
  return (
    <g transform={`translate(${x - w} ${y - 26})`}>
      <rect x={0} y={0} width={w} height={48} rx={24} fill="rgba(255,255,255,0.08)" stroke={C.cardLine} strokeWidth={2} />
      <rect x={18} y={16} width={16} height={16} rx={4} fill={C.hi} />
      <text x={44} y={33} fontFamily={SANS} fontWeight={800} fontSize={27} fill={C.ink}>
        {text}
      </text>
    </g>
  );
};

/** Sumber data, kecil, di bawah linimasa. Wajib untuk data asli; untuk data contoh tulis "Data ilustrasi". */
export const Source: React.FC<{ text: string; y?: number }> = ({ text, y = 1462 }) => (
  <text x={W / 2} y={y} textAnchor="middle" fontFamily={SANS} fontWeight={600} fontSize={26} fill={C.ink3}>
    {text}
  </text>
);

/**
 * Kartu penutup (CTA) standar TypeMotion. p 0..1 = masuk. Tampilkan minimal 3,5 detik (105 frame).
 * Latar di belakangnya digelapkan oleh kartu ini sendiri.
 */
export const CtaCard: React.FC<{ f: number; from: number; lines?: string[]; cta?: string; small?: string }> = ({
  f,
  from,
  lines = ["Mau bikin video", "kayak gini", "dari ketikan?"],
  cta = "Komen MAU, link aku kirim ke DM",
  small = "Dibuat dari 1 cerita yang diketik · TypeMotion",
}) => {
  const t = f - from;
  if (t < 0) return null;
  const bg = ramp(t, 0, 10);
  const a = ramp(t, 2, 12, Easing.out(Easing.back(1.6)));
  const b = ramp(t, 12, 22, Easing.out(Easing.back(2)));
  const c = ramp(t, 20, 30);
  const ctaW = cta.length * 26 + 80;
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#050814" opacity={0.88 * bg} />
      <g opacity={a} transform={`translate(${W / 2} ${560 + 30 * (1 - a)})`}>
        {lines.map((l, i) => (
          <text key={i} x={0} y={i * 96} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={84} fill={i === lines.length - 1 ? C.hi : C.ink}>
            {l}
          </text>
        ))}
      </g>
      <g opacity={b} transform={`translate(${W / 2} ${560 + lines.length * 96 + 90}) scale(${0.85 + 0.15 * b})`}>
        <rect x={-ctaW / 2} y={-52} width={ctaW} height={92} rx={46} fill={C.hi} />
        <text x={0} y={14} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={46} fill="#0B0F1E">
          {cta}
        </text>
      </g>
      <text x={W / 2} y={560 + lines.length * 96 + 230} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={34} fill={C.ink2} opacity={c}>
        {small}
      </text>
    </g>
  );
};

/** Angka besar berdiri sendiri (mis. hitungan "×73" di tengah layar). */
export const BigNumber: React.FC<{ text: string; x?: number; y?: number; size?: number; color?: string; op?: number }> = ({ text, x = W / 2, y = 960, size = 200, color = C.hi, op = 1 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={NUM} fontWeight={800} fontSize={size} fill={color} opacity={op}>
    {text}
  </text>
);
