/**
 * Teks besar untuk VO, label merek, dan kartu penutup. Koordinat VIDEO (1080x1920): taruh di prop `hud` milik <Screen>
 * supaya tidak ikut kamera, tapi tetap kena garis pindai dan bloom monitor.
 *
 *   hud={<>
 *     <Caption f={f} from={0} to={68} lines={[words("Jam dua pagi.", [0, 7, 14]), words("Warnet sudah tutup.", [40, 52, 58])]} />
 *     <Brand f={f} />
 *   </>}
 */
import React from "react";
import { Bitmap, ICON } from "./bitmap";
import { Bevel, Btn, Window } from "./os";
import { K, MONO, U, UI, W } from "./palette";

export type Word = { w: string; at: number };
/** "Kalimat tiga kata" + [frame kata1, frame kata2, frame kata3] -> kata bertimestamp. */
export const words = (s: string, ats: number[]): Word[] => s.split(" ").map((w, i) => ({ w, at: ats[Math.min(i, ats.length - 1)] }));

/**
 * Catatan kuning bersudut piksel. Kata muncul tepat saat diucapkan (tanpa fade, gaya mesin ketik), kotak muncul
 * bertangga 3 frame. Maks 2-3 baris x ~20 huruf pada size 70. y = tengah kotak (video). Teks harus di y 300-1450.
 * accent = indeks kata (urutan global) yang diwarnai merah. preview = seluruh kalimat sudah tampil redup sejak `from`
 * (kata menebal saat diucapkan): pakai untuk HOOK supaya teks terbaca sejak frame 0.
 */
export const Caption: React.FC<{ f: number; from: number; to: number; lines: Word[][]; y?: number; size?: number; accent?: number[]; tone?: "note" | "dark"; preview?: boolean }> = ({
  f,
  from,
  to,
  lines,
  y = 430,
  size = 70,
  accent = [],
  tone = "note",
  preview = false,
}) => {
  // kotak baru muncul saat kata pertama diucapkan (tidak ada kotak kosong menunggu VO)
  const start = preview ? from : Math.max(from, Math.min(...lines.flat().map((x) => x.at)));
  if (f < start || f >= to) return null;
  const k = f - start;
  const s = preview || k >= 2 ? 1 : k === 0 ? 0.7 : 0.9;
  const lh = size * 1.12;
  const widest = Math.max(...lines.map((l) => l.map((x) => x.w).join(" ").length));
  const bw = Math.min(1000, widest * size * 0.55 + 80);
  const bh = lines.length * lh + 48;
  const n = 9; // takik sudut piksel
  const x0 = -bw / 2;
  const y0 = -bh / 2;
  const poly = `M${x0 + n} ${y0} H${-x0 - n} V${y0 + n} H${-x0} V${-y0 - n} H${-x0 - n} V${-y0} H${x0 + n} V${-y0 - n} H${x0} V${y0 + n} H${x0 + n}Z`;
  const bg = tone === "dark" ? "#101410" : K.tooltip;
  const ink = tone === "dark" ? K.phosphor : K.ink;
  let gi = 0;
  return (
    <g transform={`translate(${W / 2} ${y}) scale(${s})`}>
      <path d={poly} transform="translate(12 12)" fill="#000" opacity={0.55} />
      <path d={poly} fill={bg} stroke={K.dark} strokeWidth={6} />
      {lines.map((line, li) => (
        <text key={li} x={0} y={y0 + 24 + lh * (li + 0.8)} textAnchor="middle" fontFamily={UI} fontWeight={700} fontSize={size} fill={ink}>
          {line.map((wd, wi) => {
            const idx = gi++;
            return (
              <tspan key={wi} opacity={f >= wd.at ? 1 : preview ? 0.45 : 0} fill={accent.includes(idx) ? K.red : undefined}>
                {(wi ? " " : "") + wd.w}
              </tspan>
            );
          })}
        </text>
      ))}
    </g>
  );
};

/** Label kecil merek: kotak gelap, tulisan hijau fosfor, kursor kedip. Default di y 1420 (area aman). */
export const Brand: React.FC<{ f: number; x?: number; y?: number; text?: string }> = ({ f, x = W / 2, y = 1420, text = "TypeMotion" }) => {
  const w = text.length * 22 + 70;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2 + 6} y={-26} width={w} height={56} fill="#000" opacity={0.5} />
      <rect x={-w / 2} y={-32} width={w} height={56} fill="#0E120F" stroke={K.phosphor} strokeWidth={3} />
      <text x={-w / 2 + 22} y={7} fontFamily={MONO} fontSize={44} fill={K.phosphor}>
        {`> ${text}${Math.floor(f / 10) % 2 ? "_" : " "}`}
      </text>
    </g>
  );
};

/**
 * Kartu penutup bergaya dialog KENARI (minimal 3,5 detik = 105 frame). Digambar di hud (koordinat video),
 * isi dialog di satuan logis (diperbesar U). from = frame mulai. Cursor kecil menunjuk tombol "Komen MAU".
 */
export const CtaCard: React.FC<{ f: number; from: number; big?: string[]; action?: string[]; small?: string }> = ({
  f,
  from,
  big = ["Mau bikin video", "kayak gini", "dari ketikan?"],
  action = ["Komen MAU, link", "aku kirim ke DM"],
  small = "Dibuat dari 1 cerita yang diketik · TypeMotion",
}) => {
  if (f < from) return null;
  const k = f - from;
  const pop = Math.min(1, k / 8);
  const wx = 14;
  const wy = 108;
  const ww = 332;
  const wh = 352;
  const showAct = k >= 16;
  const cx = Math.round(wx + ww / 2 + 60 + Math.max(0, 40 - k) * 2);
  const cy = Math.round(wy + 268 + Math.max(0, 40 - k) * 1.5);
  return (
    <g transform={`scale(${U})`}>
      <Window x={wx} y={wy} w={ww} h={wh} title="TypeMotion" icon="kenari" pop={pop} id="cta">
        {big.map((l, i) => (
          <text key={i} x={(ww - 6) / 2} y={36 + i * 27} textAnchor="middle" fontFamily={UI} fontWeight={700} fontSize={23} fill={K.ink}>
            {l}
          </text>
        ))}
        {showAct && (
          <g>
            <rect x={14} y={128} width={ww - 34} height={66} fill={K.dark} />
            <Bevel x={12} y={126} w={ww - 34} h={66} kind="button" fill={K.canary} />
            {action.map((l, i) => (
              <text key={i} x={(ww - 6) / 2 - 2} y={154 + i * 24} textAnchor="middle" fontFamily={UI} fontWeight={700} fontSize={19.5} fill={K.ink}>
                {l}
              </text>
            ))}
          </g>
        )}
        <Bitmap map={ICON.kenari} x={14} y={214} px={1.4} />
        <text x={(ww - 6) / 2 + 10} y={232} textAnchor="middle" fontFamily={UI} fontSize={10.5} fill={K.ink}>
          {small}
        </text>
        <Btn x={(ww - 6) / 2 - 30} y={250} w={60} h={16} label="OK" focus />
      </Window>
      {k >= 16 && (
        <g transform={`translate(${cx} ${cy}) scale(1.4)`}>
          <Bitmap map={ICON.cursor} />
        </g>
      )}
    </g>
  );
};
