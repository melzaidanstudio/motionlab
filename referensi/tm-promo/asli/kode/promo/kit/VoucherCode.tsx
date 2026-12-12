import React from "react";
import { C, FONT, STROKE } from "./tokens";
import { clamp01, pop } from "./motion";
import { fitSize } from "./PriceTag";

/**
 * VoucherCode: tiket voucher dengan sobekan bergerigi. Kiri: potongan (stub) warna asam dengan nilai.
 * Kanan: kode yang "dicap" huruf demi huruf, lalu tombol SALIN ditekan dan berubah jadi TERSALIN.
 * `t` = frame sejak tiket muncul. Ukuran dasar 900x400; pakai `scale` induk untuk mengecilkan.
 */
export const VoucherCode: React.FC<{
  t: number;
  code: string;
  value: string;
  valueSub?: string;
  note: string;
  /** frame (relatif t) huruf pertama dicap */
  stampAt?: number;
  /** frame (relatif t) tombol SALIN ditekan; undefined = tidak pernah */
  copyAt?: number;
  w?: number;
  h?: number;
}> = ({ t, code, value, valueSub = "VOUCHER", note, stampAt = 10, copyAt, w = 900, h = 400 }) => {
  if (t < 0) return null;
  const stubW = 250;
  const r = 30;
  // bentuk tiket: lekuk setengah lingkaran di garis sobek atas dan bawah
  const shape = `M16 0 L${stubW - r} 0 A ${r} ${r} 0 0 0 ${stubW + r} 0 L${w - 16} 0 Q${w} 0 ${w} 16 L${w} ${h - 16} Q${w} ${h} ${w - 16} ${h} L${stubW + r} ${h} A ${r} ${r} 0 0 0 ${stubW - r} ${h} L16 ${h} Q0 ${h} 0 ${h - 16} L0 16 Q0 0 16 0 Z`;
  const pressed = copyAt !== undefined && t >= copyAt;
  const press = copyAt !== undefined ? clamp01(1 - Math.abs(t - copyAt - 2) / 4) : 0;
  const okPop = copyAt !== undefined ? pop(t - copyAt - 3, 8, 220) : 0;
  // huruf dicap satu-satu; ukuran dipilih supaya kode muat di kotak putus-putus
  const codeSize = fitSize(code, w - stubW - 88 - 60 - code.length * 4, 96);
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <clipPath id="voucher-stub">
            <rect x={0} y={0} width={stubW} height={h} />
          </clipPath>
        </defs>
        <path d={shape} fill={C.shadow} transform="translate(14 14)" />
        <path d={shape} fill={C.paper} />
        <path d={shape} fill={C.acid} clipPath="url(#voucher-stub)" />
        <path d={shape} fill="none" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
        <path d={`M${stubW} ${r + 8} L${stubW} ${h - r - 8}`} stroke={C.ink} strokeWidth={4} strokeDasharray="12 10" />
        {/* gunting kecil di garis sobek */}
        <g transform={`translate(${stubW} ${h - r - 30}) rotate(-90)`}>
          <circle cx={-10} cy={-8} r={7} fill="none" stroke={C.ink} strokeWidth={3} />
          <circle cx={-10} cy={8} r={7} fill="none" stroke={C.ink} strokeWidth={3} />
          <path d="M-4 -5 L16 6 M-4 5 L16 -6" stroke={C.ink} strokeWidth={3} />
        </g>
      </svg>
      {/* stub */}
      <div style={{ position: "absolute", left: 0, top: 0, width: stubW, height: h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: C.ink }}>
        <div style={{ fontFamily: FONT.label, fontWeight: 700, fontSize: 26, letterSpacing: 4 }}>{valueSub}</div>
        <div style={{ fontFamily: FONT.display, fontSize: fitSize(value, stubW - 50, 72), lineHeight: 1.1, marginTop: 8, whiteSpace: "nowrap" }}>{value}</div>
      </div>
      {/* kode */}
      <div style={{ position: "absolute", left: stubW + 50, top: 44, fontFamily: FONT.label, fontWeight: 700, fontSize: 26, letterSpacing: 4, color: C.inkSoft }}>
        KODE VOUCHER
      </div>
      <div
        style={{
          position: "absolute",
          left: stubW + 44,
          top: 100,
          width: w - stubW - 88,
          height: 130,
          border: `4px dashed ${C.ink}`,
          borderRadius: 12,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 4,
        }}
      >
        {[...code].map((ch, i) => {
          const s = pop(t - stampAt - i * 3, 8, 260);
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                fontFamily: FONT.display,
                fontSize: codeSize,
                lineHeight: 1,
                color: C.ink,
                transform: `scale(${s === 0 ? 0 : 0.6 + s * 0.4}) rotate(${(1 - s) * 18}deg)`,
                opacity: s > 0 ? 1 : 0,
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: stubW + 50, top: 244, right: 40, fontFamily: FONT.label, fontWeight: 700, fontSize: 34, color: C.ink, lineHeight: 1.25 }}>
        {note}
      </div>
      {/* tombol salin */}
      <div
        style={{
          position: "absolute",
          right: 40,
          bottom: 24,
          padding: "6px 18px",
          background: pressed ? C.ink : C.field,
          color: pressed ? C.acid : C.paper,
          border: `4px solid ${C.ink}`,
          borderRadius: 10,
          fontFamily: FONT.label,
          fontWeight: 700,
          fontSize: 28,
          letterSpacing: 2,
          transform: `translate(${press * 5}px, ${press * 5}px) scale(${pressed ? 0.9 + okPop * 0.1 : 1})`,
          boxShadow: `${6 - press * 5}px ${6 - press * 5}px 0 ${C.ink}`,
        }}
      >
        {pressed ? "TERSALIN ✓" : "SALIN"}
      </div>
    </div>
  );
};
