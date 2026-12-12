import React from "react";
import { BRAND, C, RADIUS, SANS, SERIF, SHADOW } from "./tokens";
import { EASE_OUT, clamp01, prog } from "./motion";
import { Icon } from "./Icons";
import { Expr, Person, TeamPortrait } from "./TeamPortrait";

/**
 * Kartu nilai budaya: ubin ikon tergambar, judul, satu kalimat, potret kecil yang bereaksi.
 * `active` 0..1 = kartu yang sedang dibahas (garis merek di kiri, latar tint).
 */
export const ValueCard: React.FC<{
  f: number;
  icon: string;
  title: string;
  body: string;
  active: number;
  draw: number;
  person?: Person;
  expr?: Expr;
  nod?: number;
  width?: number;
  height?: number;
  /** false bila MorphBlock yang menjadi garis aktifnya */
  showBar?: boolean;
}> = ({ f, icon, title, body, active, draw, person, expr = "smile", nod = 0, width = 936, height = 250, showBar = true }) => (
  <div
    style={{
      position: "relative",
      width,
      height,
      borderRadius: RADIUS,
      background: active > 0.01 ? `color-mix(in srgb, ${BRAND.tint} ${active * 100}%, ${C.card})` : C.card,
      boxShadow: SHADOW,
      overflow: "hidden",
      display: "flex",
      alignItems: "center",
      gap: 34,
      padding: "0 36px",
      boxSizing: "border-box",
    }}
  >
    {showBar && <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 10, background: BRAND.color, transform: `scaleY(${active})`, transformOrigin: "top" }} />}
    <div style={{ width: 132, height: 132, borderRadius: 18, background: BRAND.soft, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      <Icon name={icon} size={84} color={BRAND.deep} draw={draw} width={2.4} />
    </div>
    <div style={{ flex: 1, paddingRight: person ? 170 : 0 }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 50, letterSpacing: -1.2, color: C.ink, lineHeight: 1.05 }}>{title}</div>
      <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 34, lineHeight: 1.25, color: C.ink2, marginTop: 10 }}>{body}</div>
    </div>
    {person && (
      <div style={{ position: "absolute", right: -6, bottom: -26 }}>
        <TeamPortrait p={person} f={f} size={196} expr={expr} nod={nod} look={-0.6} />
      </div>
    )}
  </div>
);

/** Kotak centang yang terisi warna merek lalu centangnya tergambar. */
export const CheckBox: React.FC<{ t: number; size?: number }> = ({ t, size = 46 }) => {
  const fill = clamp01(t * 2);
  const tick = clamp01(t * 2 - 1);
  return (
    <svg width={size} height={size} viewBox="0 0 46 46" style={{ flexShrink: 0 }}>
      <rect x={2} y={2} width={42} height={42} rx={10} fill={BRAND.color} opacity={fill} />
      <rect x={2} y={2} width={42} height={42} rx={10} fill="none" stroke={fill > 0.5 ? BRAND.color : C.ink3} strokeWidth={3} />
      <path d="M12 23.5 L20 31 L34 15" fill="none" stroke="#FFFFFF" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tick} />
    </svg>
  );
};

/** Daftar syarat: tiap baris masuk dari kiri lalu dicentang, berurutan tiap `step` frame. */
export const Checklist: React.FC<{ f: number; at: number; items: string[]; step?: number; size?: number }> = ({ f, at, items, step = 11, size = 40 }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
    {items.map((it, i) => {
      const t0 = at + i * step;
      const inn = prog(f, t0, t0 + 12);
      const chk = prog(f, t0 + 6, t0 + 18, EASE_OUT);
      return (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 24, opacity: inn, transform: `translateX(${(1 - inn) * -40}px)` }}>
          <CheckBox t={chk} />
          <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: size, lineHeight: 1.2, color: C.ink }}>{it}</div>
        </div>
      );
    })}
  </div>
);

/** Ilustrasi kecil "alat pena": kurva bezier tergambar dengan titik jangkar dan gagang. */
export const PenCurve: React.FC<{ f: number; at: number; w?: number; h?: number; color?: string }> = ({ f, at, w = 260, h = 160, color = "#FFFFFF" }) => {
  const t = prog(f, at, at + 26);
  const handle = prog(f, at + 18, at + 30);
  // pena mengikuti ujung kurva
  const px = 20 + t * (w - 40);
  const py = h - 30 - Math.sin(t * Math.PI) * (h - 60);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: "visible" }}>
      <path d={`M20 ${h - 30} C ${w * 0.3} ${-10}, ${w * 0.7} ${-10}, ${w - 20} ${h - 30}`} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
      <g opacity={handle} stroke={color} strokeWidth={2}>
        <line x1={20} y1={h - 30} x2={w * 0.3} y2={-10 + 40} />
        <line x1={w - 20} y1={h - 30} x2={w * 0.7} y2={-10 + 40} />
        <circle cx={w * 0.3} cy={30} r={7} fill={color} />
        <circle cx={w * 0.7} cy={30} r={7} fill={color} />
      </g>
      <rect x={10} y={h - 40} width={20} height={20} fill={BRAND.deep} stroke={color} strokeWidth={3} />
      <rect x={w - 30} y={h - 40} width={20} height={20} fill={t > 0.98 ? BRAND.deep : "none"} stroke={color} strokeWidth={3} opacity={t > 0.9 ? 1 : 0} />
      <g transform={`translate(${px} ${py - 4}) rotate(-35)`} opacity={t < 0.995 ? 1 : 1 - handle}>
        <path d="M0 0 L-9 -28 L9 -28 Z" fill={color} />
        <rect x={-9} y={-52} width={18} height={24} rx={3} fill={color} opacity={0.8} />
      </g>
    </svg>
  );
};

/**
 * Kartu posisi: kepala (judul + label kecil + tag) dan badan putih berisi anak (mis. Checklist).
 * `bareHeader` = kepala tanpa latar, karena MorphBlock sudah menjadi latarnya.
 */
export const JobCard: React.FC<{
  f: number;
  at: number;
  kicker: string;
  title: string;
  tags: string[];
  width?: number;
  headerH?: number;
  bareHeader?: boolean;
  hideHeader?: boolean;
  art?: React.ReactNode;
  children?: React.ReactNode;
}> = ({ f, at, kicker, title, tags, width = 936, headerH = 300, bareHeader, hideHeader, art, children }) => {
  const h = prog(f, at, at + 16);
  return (
    <div style={{ width, borderRadius: RADIUS, overflow: "hidden", boxShadow: bareHeader ? undefined : SHADOW }}>
      <div style={{ position: "relative", height: headerH, background: bareHeader ? "transparent" : BRAND.color, padding: "40px 44px", boxSizing: "border-box", visibility: hideHeader ? "hidden" : undefined }}>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: 3, textTransform: "uppercase", color: C.onBrand2, opacity: h }}>{kicker}</div>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: 92,
            letterSpacing: -3,
            lineHeight: 1,
            color: C.onBrand,
            marginTop: 14,
            opacity: h,
            transform: `translateY(${(1 - h) * 30}px)`,
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 26, flexWrap: "wrap" }}>
          {tags.map((t, i) => {
            const o = prog(f, at + 8 + i * 4, at + 20 + i * 4);
            return (
              <div
                key={i}
                style={{
                  fontFamily: SANS,
                  fontWeight: 600,
                  fontSize: 30,
                  color: C.onBrand,
                  border: "2px solid rgba(255,255,255,0.55)",
                  borderRadius: 999,
                  padding: "6px 20px",
                  opacity: o,
                  transform: `scale(${0.9 + o * 0.1})`,
                }}
              >
                {t}
              </div>
            );
          })}
        </div>
        {art && <div style={{ position: "absolute", right: 34, top: 30 }}>{art}</div>}
      </div>
      {children && <div style={{ background: C.card, padding: "40px 44px 44px", boxShadow: bareHeader ? SHADOW : undefined }}>{children}</div>}
    </div>
  );
};

/** Ubin benefit: ikon tergambar + judul + keterangan. */
export const BenefitTile: React.FC<{ f: number; at: number; icon: string; title: string; sub: string; width?: number; height?: number }> = ({
  f,
  at,
  icon,
  title,
  sub,
  width = 444,
  height = 270,
}) => {
  const o = prog(f, at, at + 14);
  return (
    <div
      style={{
        width,
        height,
        boxSizing: "border-box",
        padding: "30px 32px",
        borderRadius: RADIUS,
        background: C.card,
        boxShadow: SHADOW,
        opacity: o,
        transform: `translateY(${(1 - o) * 40}px) scale(${0.96 + 0.04 * o})`,
      }}
    >
      <Icon name={icon} size={72} color={BRAND.color} draw={prog(f, at + 4, at + 26)} />
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 44, letterSpacing: -1, color: C.ink, marginTop: 20, lineHeight: 1.05 }}>{title}</div>
      <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 32, color: C.ink2, marginTop: 8, lineHeight: 1.2 }}>{sub}</div>
    </div>
  );
};

export type Step = { title: string; sub: string; icon: string };

/**
 * Strip langkah melamar: lingkaran bernomor dihubungkan garis yang tergambar,
 * langkah aktif terisi warna merek, ikon di atas, judul + keterangan di bawah.
 */
export const ApplySteps: React.FC<{ f: number; at: number; steps: Step[]; width?: number; step?: number }> = ({ f, at, steps, width = 936, step = 14 }) => {
  const n = steps.length;
  const colW = width / n;
  return (
    <div style={{ position: "relative", width, height: 380 }}>
      {steps.slice(0, -1).map((_, i) => {
        const t = prog(f, at + i * step + 6, at + (i + 1) * step);
        return (
          <div key={i} style={{ position: "absolute", left: colW * i + colW / 2 + 46, top: 44, width: (colW - 92) * t, height: 4, background: BRAND.color, borderRadius: 2 }} />
        );
      })}
      {steps.map((s, i) => {
        const t0 = at + i * step;
        const o = prog(f, t0, t0 + 12);
        const fill = prog(f, t0 + 4, t0 + 12);
        return (
          <div key={i} style={{ position: "absolute", left: colW * i, top: 0, width: colW, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", opacity: o, transform: `translateY(${(1 - o) * 24}px)` }}>
            <div
              style={{
                width: 92,
                height: 92,
                borderRadius: 46,
                border: `4px solid ${BRAND.color}`,
                background: fill > 0.5 ? BRAND.color : C.card,
                color: fill > 0.5 ? C.onBrand : BRAND.color,
                fontFamily: SANS,
                fontWeight: 700,
                fontSize: 44,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxSizing: "border-box",
                transform: `scale(${1 + fill * (1 - fill) * 0.5})`,
              }}
            >
              {i + 1}
            </div>
            <div style={{ marginTop: 22 }}>
              <Icon name={s.icon} size={60} color={C.ink} draw={prog(f, t0 + 4, t0 + 24)} />
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 38, color: C.ink, marginTop: 14, lineHeight: 1.1, padding: "0 10px" }}>{s.title}</div>
            <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 33, color: C.ink2, marginTop: 8, lineHeight: 1.22, padding: "0 8px" }}>{s.sub}</div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * Kartu kontak di atas bidang merek: email diketik huruf demi huruf, lalu batas waktu.
 * Pakai domain .example untuk contoh supaya tidak ada alamat sungguhan.
 */
export const ContactCard: React.FC<{ f: number; at: number; label: string; email: string; deadlineLabel: string; deadline: string; width?: number }> = ({
  f,
  at,
  label,
  email,
  deadlineLabel,
  deadline,
  width = 936,
}) => {
  const typed = Math.round(prog(f, at + 6, at + 30, (x) => x) * email.length);
  const caret = typed < email.length || Math.floor(f / 8) % 2 === 0;
  const d = prog(f, at + 26, at + 40);
  // email terpanjang harus muat: kecilkan huruf bila perlu
  const size = Math.min(56, (width - 100) / (email.length * 0.56));
  return (
    <div style={{ width, padding: "40px 44px", boxSizing: "border-box", color: C.onBrand }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, opacity: prog(f, at, at + 10) }}>
        <Icon name="mail" size={50} color="#FFFFFF" draw={prog(f, at, at + 18)} />
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: 3, textTransform: "uppercase", color: C.onBrand2 }}>{label}</div>
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: size, letterSpacing: -1, marginTop: 18, whiteSpace: "nowrap" }}>
        {email.slice(0, typed)}
        <span style={{ display: "inline-block", width: 4, height: size * 0.9, marginLeft: 4, background: "#FFFFFF", verticalAlign: "-8%", opacity: caret ? 1 : 0 }} />
      </div>
      <div style={{ height: 2, background: "rgba(255,255,255,0.35)", margin: "30px 0 26px", width: `${d * 100}%` }} />
      <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: d, transform: `translateY(${(1 - d) * 16}px)` }}>
        <Icon name="calendar" size={50} color="#FFFFFF" draw={prog(f, at + 26, at + 44)} />
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 34, color: C.onBrand2 }}>{deadlineLabel}</div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 50, marginLeft: "auto" }}>{deadline}</div>
      </div>
    </div>
  );
};
