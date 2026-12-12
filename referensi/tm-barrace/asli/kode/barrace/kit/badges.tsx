/**
 * Lencana bulat di ujung bar: bendera (digambar dengan kode, disederhanakan), ikon, atau inisial.
 * Semua digambar di lingkaran jari-jari r berpusat di (0,0), dipotong clipPath, dengan cincin putih tipis.
 *
 *   <Badge uid="idn-bar" r={36}><Flag code="IDN" /></Badge>
 *   <Badge uid="bakso" r={36} bg="#FDE7C8"><Icon kind="bowl" /></Badge>
 *   <Badge uid="x" r={36} bg="#334"><Initials text="AB" /></Badge>
 *
 * Isi (Flag/Icon/Initials) menggambar di kotak -50..50 (satuan lokal); Badge menskalakan ke r.
 */
import React from "react";
import { SANS } from "./palette";

export const Badge: React.FC<{ uid: string; r: number; bg?: string; ring?: string; ringW?: number; children: React.ReactNode }> = ({
  uid,
  r,
  bg = "#22294A",
  ring = "rgba(255,255,255,0.92)",
  ringW = 3.5,
  children,
}) => {
  const id = `bdg-${uid}`;
  return (
    <g>
      <clipPath id={id}>
        <circle cx={0} cy={0} r={r} />
      </clipPath>
      <circle cx={0} cy={2} r={r + 3} fill="rgba(0,0,0,0.45)" />
      <g clipPath={`url(#${id})`}>
        <circle cx={0} cy={0} r={r} fill={bg} />
        <g transform={`scale(${r / 50})`}>{children}</g>
        {/* kilau kaca halus */}
        <ellipse cx={-r * 0.25} cy={-r * 0.55} rx={r * 0.75} ry={r * 0.38} fill="rgba(255,255,255,0.14)" />
      </g>
      <circle cx={0} cy={0} r={r} fill="none" stroke={ring} strokeWidth={ringW} />
    </g>
  );
};

/** Bintang segi-n berpusat (0,0). */
export const star = (R: number, n = 5, inner = 0.42, rot = -90): string => {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const rr = i % 2 ? R * inner : R;
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    pts.push(`${(Math.cos(a) * rr).toFixed(2)},${(Math.sin(a) * rr).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
};

/** Bendera garis mendatar (atas ke bawah), tiap garis [warna, bobot tinggi]. Pola untuk negara lain. */
export const Stripes: React.FC<{ rows: [string, number][]; vertical?: boolean }> = ({ rows, vertical }) => {
  const total = rows.reduce((a, r) => a + r[1], 0);
  let acc = -50;
  return (
    <g>
      {rows.map(([c, w], i) => {
        const s = (w / total) * 100;
        const el = vertical ? <rect key={i} x={acc} y={-50} width={s + 0.6} height={100} fill={c} /> : <rect key={i} x={-50} y={acc} width={100} height={s + 0.6} fill={c} />;
        acc += s;
        return el;
      })}
    </g>
  );
};

export type FlagCode = "IDN" | "THA" | "SGP" | "PHL" | "MYS" | "VNM" | "JPN" | "IND" | "CHN" | "USA";

/** Bendera negara (disederhanakan untuk lencana bulat ~70 px). Tambah negara baru dengan pola yang sama. */
export const Flag: React.FC<{ code: FlagCode }> = ({ code }) => {
  switch (code) {
    case "IDN":
      return <Stripes rows={[["#E70011", 1], ["#FFFFFF", 1]]} />;
    case "THA":
      return <Stripes rows={[["#A51931", 1], ["#F4F5F8", 1], ["#2D2A4A", 2], ["#F4F5F8", 1], ["#A51931", 1]]} />;
    case "SGP":
      return (
        <g>
          <Stripes rows={[["#EF3340", 1], ["#FFFFFF", 1]]} />
          <circle cx={-24} cy={-25} r={15} fill="#FFFFFF" />
          <circle cx={-18} cy={-25} r={14} fill="#EF3340" />
          {[0, 1, 2, 3, 4].map((i) => {
            const a = ((-90 + i * 72) * Math.PI) / 180;
            return <path key={i} d={star(3.6)} transform={`translate(${-4 + Math.cos(a) * 8} ${-25 + Math.sin(a) * 8})`} fill="#FFFFFF" />;
          })}
        </g>
      );
    case "PHL":
      return (
        <g>
          <Stripes rows={[["#0038A8", 1], ["#CE1126", 1]]} />
          <path d="M -50 -50 L 18 0 L -50 50 Z" fill="#FFFFFF" />
          <circle cx={-26} cy={0} r={9} fill="#FCD116" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <rect key={i} x={-1.4} y={-17} width={2.8} height={6} fill="#FCD116" transform={`translate(-26 0) rotate(${i * 45})`} />
          ))}
          <path d={star(3.4)} transform="translate(-44 -36)" fill="#FCD116" />
          <path d={star(3.4)} transform="translate(-44 36)" fill="#FCD116" />
          <path d={star(3.4)} transform="translate(5 0)" fill="#FCD116" />
        </g>
      );
    case "MYS":
      return (
        <g>
          <Stripes rows={Array.from({ length: 14 }, (_, i) => [i % 2 ? "#FFFFFF" : "#CC0001", 1] as [string, number])} />
          <rect x={-50} y={-50} width={56} height={57} fill="#010066" />
          <circle cx={-26} cy={-21} r={15} fill="#FFCC00" />
          <circle cx={-21} cy={-21} r={13} fill="#010066" />
          <path d={star(9, 14, 0.45)} transform="translate(-4 -21)" fill="#FFCC00" />
        </g>
      );
    case "VNM":
      return (
        <g>
          <rect x={-50} y={-50} width={100} height={100} fill="#DA251D" />
          <path d={star(28)} transform="translate(0 3)" fill="#FFCD00" />
        </g>
      );
    case "JPN":
      return (
        <g>
          <rect x={-50} y={-50} width={100} height={100} fill="#FFFFFF" />
          <circle r={26} fill="#BC002D" />
        </g>
      );
    case "IND":
      return (
        <g>
          <Stripes rows={[["#FF9933", 1], ["#FFFFFF", 1], ["#138808", 1]]} />
          <circle r={10} fill="none" stroke="#000080" strokeWidth={2.5} />
        </g>
      );
    case "CHN":
      return (
        <g>
          <rect x={-50} y={-50} width={100} height={100} fill="#EE1C25" />
          <path d={star(16)} transform="translate(-20 -16)" fill="#FFFF00" />
        </g>
      );
    case "USA":
      return (
        <g>
          <Stripes rows={Array.from({ length: 13 }, (_, i) => [i % 2 ? "#FFFFFF" : "#B22234", 1] as [string, number])} />
          <rect x={-50} y={-50} width={52} height={54} fill="#3C3B6E" />
        </g>
      );
  }
};

/** Inisial di tengah lencana (untuk peserta tanpa bendera/ikon: merek fiktif, tim, orang). */
export const Initials: React.FC<{ text: string; color?: string }> = ({ text, color = "#FFFFFF" }) => (
  <text x={0} y={15} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={text.length > 2 ? 34 : 44} fill={color}>
    {text}
  </text>
);

export type IconKind = "bowl" | "cup" | "skewer" | "slice" | "cone" | "ball" | "book" | "phone" | "heart" | "note";

/**
 * Ikon sederhana dari bentuk dasar, untuk dataset non-negara (makanan, benda, hobi).
 * Ikon baru: gambar di kotak -50..50 dengan 2-3 bentuk rata + satu kilau, tanpa garis luar.
 */
export const Icon: React.FC<{ kind: IconKind; color?: string; accent?: string }> = ({ kind, color = "#F4F6FF", accent = "#FFB547" }) => {
  switch (kind) {
    case "bowl": // mangkuk + 3 bola (bakso)
      return (
        <g>
          <circle cx={-14} cy={-6} r={11} fill={accent} />
          <circle cx={8} cy={-10} r={12} fill={accent} />
          <circle cx={-2} cy={2} r={10} fill={accent} opacity={0.9} />
          <path d="M -36 2 L 36 2 Q 32 34 0 36 Q -32 34 -36 2 Z" fill={color} />
          <rect x={-38} y={-2} width={76} height={7} rx={3.5} fill={color} />
        </g>
      );
    case "cup": // gelas + sedotan
      return (
        <g>
          <rect x={6} y={-40} width={6} height={30} rx={3} fill={accent} transform="rotate(14)" />
          <path d="M -24 -16 L 24 -16 L 18 34 L -18 34 Z" fill={color} />
          <path d="M -21 0 L 21 0 L 18 34 L -18 34 Z" fill={accent} opacity={0.85} />
        </g>
      );
    case "skewer": // tusuk sate/cilok
      return (
        <g transform="rotate(-35)">
          <rect x={-46} y={-2.5} width={92} height={5} rx={2.5} fill={color} />
          {[-24, -2, 20].map((x) => (
            <circle key={x} cx={x} cy={0} r={11} fill={accent} />
          ))}
        </g>
      );
    case "slice": // potongan martabak/kue
      return (
        <g>
          <path d="M -34 26 L 34 26 L 0 -32 Z" fill={accent} />
          <path d="M -34 26 L 34 26 L 30 34 L -30 34 Z" fill={color} />
        </g>
      );
    case "cone": // es krim
      return (
        <g>
          <path d="M -18 0 L 18 0 L 0 42 Z" fill={accent} />
          <circle cx={0} cy={-12} r={20} fill={color} />
        </g>
      );
    case "ball":
      return (
        <g>
          <circle r={30} fill={color} />
          <path d={star(12)} fill={accent} />
        </g>
      );
    case "book":
      return (
        <g>
          <rect x={-30} y={-34} width={60} height={68} rx={5} fill={accent} />
          <rect x={-22} y={-34} width={52} height={68} rx={4} fill={color} />
        </g>
      );
    case "phone":
      return (
        <g>
          <rect x={-20} y={-36} width={40} height={72} rx={8} fill={color} />
          <rect x={-15} y={-28} width={30} height={50} rx={3} fill={accent} />
        </g>
      );
    case "heart":
      return <path d="M 0 30 C -50 0 -30 -38 0 -14 C 30 -38 50 0 0 30 Z" fill={accent} />;
    case "note":
      return (
        <g>
          <rect x={4} y={-34} width={7} height={52} fill={color} />
          <ellipse cx={-6} cy={20} rx={16} ry={12} fill={color} />
          <path d="M 11 -34 Q 34 -24 28 -4 Q 26 -18 11 -20 Z" fill={accent} />
        </g>
      );
  }
};
