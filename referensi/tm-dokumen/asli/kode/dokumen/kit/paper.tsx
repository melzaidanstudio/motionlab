/**
 * Kertas-kertas: inti gaya. Semua komponen berpusat di (x, y), diputar `rot` derajat, dan isi `children`
 * digambar di koordinat LOKAL dengan (0,0) = pojok KIRI ATAS kertas (mudah untuk menaruh baris ketikan).
 *
 *   <Sheet x={540} y={900} w={760} h={980} rot={-2} seed={3}>  ...isi... </Sheet>
 *   <Clipping x y w h paper="WARTA PAGI" date="..." headline={["BARIS 1","BARIS 2"]} photo={<Ilustrasi/>} />
 *   <Folder x y w h label="BERKAS 17/08" />          map manila
 *   <IndexCard x y w h>...</IndexCard>               kartu bergaris
 *   <Photo x y w h caption="...">gambar kode</Photo> foto polaroid berisi ilustrasi kode (BUKAN foto orang nyata)
 *
 * `lift` 0..1 = kertas terangkat (bayangan membesar, sedikit membesar). `drop` = jatuh ke meja dari atas.
 */
import React from "react";
import { D, HAND, HEAD, INK, MAST, TYPE } from "./palette";
import { hash, paperRect, tornEdge } from "./util";

type Base = { x: number; y: number; w: number; h: number; rot?: number; seed?: number; lift?: number; scale?: number; opacity?: number };

const place = ({ x, y, rot = 0, lift = 0, scale = 1 }: Base) =>
  `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${(scale * (1 + lift * 0.04)).toFixed(4)})`;

/** Lembar kertas. tone: paper | warm | old | news | white. holes = lubang map; fold = garis lipat; ring = noda gelas kopi. */
export const Sheet: React.FC<
  Base & { tone?: "paper" | "warm" | "old" | "news" | "white"; holes?: boolean; fold?: boolean; ring?: { x: number; y: number } | null; children?: React.ReactNode; torn?: boolean }
> = (p) => {
  const { w, h, seed = 1, lift = 0, tone = "paper", holes, fold, ring, children, torn, opacity = 1 } = p;
  const fill = { paper: D.paper, warm: D.paperWarm, old: D.paperOld, news: D.newsprint, white: D.index }[tone];
  const outline = torn
    ? `${tornEdge(-w / 2, w / 2, -h / 2, 5, 16, seed)} L${w / 2} ${h / 2} L${-w / 2} ${h / 2} Z`
    : paperRect(w, h, seed);
  return (
    <g transform={place(p)} opacity={opacity}>
      <path d={outline} fill={fill} filter={lift > 0.3 ? "url(#shL)" : lift > 0 ? "url(#shM)" : "url(#shS)"} />
      <path d={outline} fill="url(#grain)" opacity={0.9} />
      <path d={outline} fill="url(#age)" />
      <path d={outline} fill="url(#curl)" />
      {fold ? <line x1={-w / 2} y1={-h / 6} x2={w / 2} y2={-h / 6 + 3} stroke="#8B7350" strokeWidth={2} opacity={0.35} /> : null}
      {fold ? <line x1={-w / 2} y1={-h / 6 + 3} x2={w / 2} y2={-h / 6 + 6} stroke="#FFFFFF" strokeWidth={2} opacity={0.4} /> : null}
      {ring ? (
        <g opacity={0.35}>
          <circle cx={ring.x - w / 2} cy={ring.y - h / 2} r={58} fill="none" stroke="#7A4A1E" strokeWidth={7} strokeDasharray="160 14 60 9" />
          <circle cx={ring.x - w / 2} cy={ring.y - h / 2} r={52} fill="none" stroke="#9A6A36" strokeWidth={2} opacity={0.6} />
        </g>
      ) : null}
      {holes
        ? [0.2, 0.5, 0.8].map((t) => <circle key={t} cx={-w / 2 + 34} cy={-h / 2 + h * t} r={10} fill={D.desk0} opacity={0.85} />)
        : null}
      <g transform={`translate(${-w / 2} ${-h / 2})`}>{children}</g>
    </g>
  );
};

/** Baris "teks" palsu koran: batang abu-abu dengan panjang bervariasi (terbaca sebagai paragraf dari jauh). */
export const NewsLines: React.FC<{ x: number; y: number; w: number; rows: number; gap?: number; seed?: number; color?: string; thick?: number }> = ({
  x,
  y,
  w,
  rows,
  gap = 15,
  seed = 1,
  color = "#55524F",
  thick = 6,
}) => (
  <g opacity={0.75}>
    {Array.from({ length: rows }, (_, i) => {
      const last = (i + 1) % 7 === 0;
      const len = last ? w * (0.3 + hash(seed + i) * 0.4) : w * (0.9 + hash(seed + i) * 0.1);
      return <rect key={i} x={x} y={y + i * gap} width={len} height={thick} rx={1} fill={color} opacity={0.55 + hash(seed * 3 + i) * 0.35} />;
    })}
  </g>
);

/**
 * Kliping koran FIKTIF (nama koran karanganmu sendiri, jangan meniru koran nyata).
 * Tata letak: masthead, garis tanggal, judul 1-3 baris, foto raster (opsional), 2-3 kolom teks palsu, tepi sobek.
 */
export const Clipping: React.FC<
  Base & { paper: string; date: string; headline: string[]; deck?: string; photo?: React.ReactNode; photoH?: number; cols?: number; headSize?: number; children?: React.ReactNode }
> = (p) => {
  const { w, h, seed = 1, paper, date, headline, deck, photo, photoH = 0, cols = 3, headSize = 66, children, lift = 0, opacity = 1 } = p;
  const pad = 34;
  const top = -h / 2;
  const left = -w / 2;
  const bottom = tornEdge(left, -left, -top, 7, 18, seed + 9)
    .trim()
    .split(/ (?=[ML])/)
    .reverse()
    .map((s) => "L" + s.slice(1))
    .join(" ");
  const outline = `${tornEdge(left, -left, top, 6, 18, seed)} L${-left + 3} ${top + h * 0.5} ${bottom} Z`;
  const headY = top + 150;
  const textTop = headY + headline.length * headSize * 1.02 + (deck ? 70 : 30) + (photoH ? photoH + 24 : 0);
  const colW = (w - pad * 2 - (cols - 1) * 22) / cols;
  return (
    <g transform={place(p)} opacity={opacity}>
      <path d={outline} fill={D.newsprint} filter={lift > 0.3 ? "url(#shL)" : "url(#shM)"} />
      <path d={outline} fill="url(#grain)" />
      <path d={outline} fill="url(#age)" opacity={0.8} />
      <text x={0} y={top + 76} textAnchor="middle" fontFamily={MAST} fontWeight={700} fontSize={58} fill={D.ink} letterSpacing={2}>
        {paper}
      </text>
      <line x1={left + pad} y1={top + 96} x2={-left - pad} y2={top + 96} stroke={D.ink} strokeWidth={3} />
      <line x1={left + pad} y1={top + 102} x2={-left - pad} y2={top + 102} stroke={D.ink} strokeWidth={1} />
      <text x={0} y={top + 124} textAnchor="middle" fontFamily={INK} fontSize={20} fill={D.inkFade} letterSpacing={1}>
        {date}
      </text>
      {headline.map((l, i) => (
        <text key={i} x={0} y={headY + (i + 0.85) * headSize * 1.02} textAnchor="middle" fontFamily={HEAD} fontWeight={900} fontSize={headSize} fill={D.ink}>
          {l}
        </text>
      ))}
      {deck ? (
        <text x={0} y={headY + headline.length * headSize * 1.02 + 44} textAnchor="middle" fontFamily={HEAD} fontStyle="italic" fontWeight={700} fontSize={28} fill={D.inkFade}>
          {deck}
        </text>
      ) : null}
      {photoH ? (
        <g transform={`translate(${left + pad} ${textTop - photoH - 24})`}>
          <rect width={w - pad * 2} height={photoH} fill="#CFCAC0" />
          <svg width={w - pad * 2} height={photoH} viewBox={`0 0 ${w - pad * 2} ${photoH}`} overflow="hidden">
            {photo}
          </svg>
          <rect width={w - pad * 2} height={photoH} fill="url(#dotsFine)" opacity={0.18} />
          <rect width={w - pad * 2} height={photoH} fill="none" stroke={D.ink} strokeWidth={2} />
        </g>
      ) : null}
      {Array.from({ length: cols }, (_, c) => (
        <NewsLines key={c} x={left + pad + c * (colW + 22)} y={textTop} w={colW} rows={Math.max(0, Math.floor((-top - textTop - 30) / 15))} seed={seed * 10 + c} />
      ))}
      <g transform={`translate(${left} ${top})`}>{children}</g>
    </g>
  );
};

/** Map manila (berkas kasus) dengan tab berlabel. open 0..1 = sampul terbuka (dilipat ke atas). */
export const Folder: React.FC<Base & { label: string; sub?: string; children?: React.ReactNode }> = (p) => {
  const { w, h, label, sub, children, opacity = 1 } = p;
  return (
    <g transform={place(p)} opacity={opacity}>
      <path d={`M${-w / 2} ${-h / 2 + 30} L${-w / 2 + 40} ${-h / 2 + 30} L${-w / 2 + 70} ${-h / 2 - 20} L${-w / 2 + 330} ${-h / 2 - 20} L${-w / 2 + 360} ${-h / 2 + 30} L${w / 2} ${-h / 2 + 30} L${w / 2} ${h / 2} L${-w / 2} ${h / 2} Z`} fill={D.manila} filter="url(#shM)" />
      <path d={`M${-w / 2} ${-h / 2 + 30} L${w / 2} ${-h / 2 + 30} L${w / 2} ${h / 2} L${-w / 2} ${h / 2} Z`} fill="url(#grain)" />
      <rect x={-w / 2 + 90} y={-h / 2 - 10} width={230} height={34} fill="#F4EBD2" />
      <text x={-w / 2 + 205} y={-h / 2 + 15} textAnchor="middle" fontFamily={INK} fontSize={24} fill={D.ink}>
        {label}
      </text>
      {sub ? (
        <text x={0} y={h / 2 - 40} textAnchor="middle" fontFamily={INK} fontSize={34} fill={D.ink} opacity={0.75}>
          {sub}
        </text>
      ) : null}
      <line x1={-w / 2} y1={h / 2 - 4} x2={w / 2} y2={h / 2 - 4} stroke={D.manilaDark} strokeWidth={6} />
      <g transform={`translate(${-w / 2} ${-h / 2 + 30})`}>{children}</g>
    </g>
  );
};

/** Kartu indeks bergaris (catatan penyidik). */
export const IndexCard: React.FC<Base & { title?: string; children?: React.ReactNode }> = (p) => {
  const { w, h, seed = 2, title, children, opacity = 1 } = p;
  return (
    <g transform={place(p)} opacity={opacity}>
      <path d={paperRect(w, h, seed)} fill={D.index} filter="url(#shM)" />
      <path d={paperRect(w, h, seed)} fill="url(#grain)" opacity={0.6} />
      {Array.from({ length: Math.floor((h - 90) / 44) }, (_, i) => (
        <line key={i} x1={-w / 2} y1={-h / 2 + 100 + i * 44} x2={w / 2} y2={-h / 2 + 100 + i * 44} stroke={D.rule} strokeWidth={2} />
      ))}
      <line x1={-w / 2} y1={-h / 2 + 64} x2={w / 2} y2={-h / 2 + 64} stroke={D.ruleRed} strokeWidth={3} />
      {title ? (
        <text x={-w / 2 + 26} y={-h / 2 + 50} fontFamily={TYPE} fontWeight={700} fontSize={30} fill={D.ink}>
          {title}
        </text>
      ) : null}
      <g transform={`translate(${-w / 2} ${-h / 2})`}>{children}</g>
    </g>
  );
};

/**
 * Foto/polaroid berisi ILUSTRASI KODE (siluet, benda, tempat). Jangan pakai foto orang nyata.
 * children digambar di kotak foto (0,0)-(w-2*m, h-m-bottom). `sepia` = nada cokelat tua.
 */
export const Photo: React.FC<Base & { caption?: string; sepia?: boolean; children?: React.ReactNode }> = (p) => {
  const { w, h, caption, sepia = true, children, opacity = 1 } = p;
  const m = 22;
  const bottom = caption ? 86 : m;
  const iw = w - m * 2;
  const ih = h - m - bottom;
  return (
    <g transform={place(p)} opacity={opacity}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#F6F1E6" filter="url(#shM)" />
      <g transform={`translate(${-w / 2 + m} ${-h / 2 + m})`}>
        <rect width={iw} height={ih} fill={sepia ? "#8C7458" : "#5C6670"} />
        <svg width={iw} height={ih} viewBox={`0 0 ${iw} ${ih}`} overflow="hidden">
          {children}
        </svg>
        <rect width={iw} height={ih} fill={sepia ? "#704A1E" : "#20303F"} opacity={0.18} style={{ mixBlendMode: "multiply" }} />
        <rect width={iw} height={ih} fill="url(#grain)" />
      </g>
      {caption ? (
        <text x={0} y={h / 2 - 30} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={38} fill={D.inkBlue}>
          {caption}
        </text>
      ) : null}
    </g>
  );
};
