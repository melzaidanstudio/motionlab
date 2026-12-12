import React from "react";
import { Icon, IconName } from "./Icon";
import { C, UI } from "./tokens";

/*
 * Komponen UI aplikasi fiktif. Semuanya diposisikan ABSOLUT dalam koordinat desktop
 * (x, y, w, h), supaya kursor, sorotan, dan kamera tahu persis di mana tiap target.
 */

type Box = { x: number; y: number; w: number; h: number };
const abs = (b: Partial<Box>): React.CSSProperties => ({
  position: "absolute",
  left: b.x,
  top: b.y,
  width: b.w,
  height: b.h,
});

/** Wallpaper desktop di belakang jendela (ikut kamera). */
export const Wallpaper: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: -3000,
      top: -3000,
      width: 7000,
      height: 7000,
      background: `linear-gradient(135deg, ${C.wall} 0%, ${C.wall2} 55%, ${C.wall} 100%)`,
    }}
  />
);

/** Logo aplikasi fiktif: kotak membulat dengan struk. */
export const AppLogo: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.28,
      background: C.brand,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    }}
  >
    <Icon name="receipt" size={size * 0.64} color="#fff" stroke={2.2} />
  </div>
);

/** Jendela aplikasi desktop: bilah judul + isi. */
export const Window: React.FC<Box & { app: string; page: string; children: React.ReactNode }> = ({ app, page, children, ...b }) => (
  <div
    style={{
      ...abs(b),
      borderRadius: 16,
      background: C.appBg,
      overflow: "hidden",
      boxShadow: "0 30px 80px rgba(20,26,40,0.35), 0 0 0 1px rgba(20,26,40,0.12)",
      fontFamily: UI,
      color: C.ink,
    }}
  >
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: b.w,
        height: 56,
        background: C.surface,
        borderBottom: `1px solid ${C.line}`,
        display: "flex",
        alignItems: "center",
        padding: "0 20px",
        boxSizing: "border-box",
        gap: 12,
      }}
    >
      <AppLogo size={32} />
      <span style={{ fontWeight: 800, fontSize: 22 }}>{app}</span>
      <span style={{ fontSize: 20, color: C.ink3 }}>/ {page}</span>
      <div
        style={{
          marginLeft: "auto",
          marginRight: "auto",
          width: 340,
          height: 36,
          borderRadius: 18,
          background: C.appBg,
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "0 16px",
          boxSizing: "border-box",
          color: C.ink3,
          fontSize: 18,
        }}
      >
        <Icon name="search" size={18} />
        Cari transaksi…
      </div>
      {(["min", "max", "x"] as IconName[]).map((n) => (
        <Icon key={n} name={n} size={20} color={C.ink3} stroke={1.8} style={{ marginLeft: 14 }} />
      ))}
    </div>
    <div style={{ position: "absolute", left: 0, top: 56, width: b.w, height: b.h - 56 }}>{children}</div>
  </div>
);

export type NavItem = { label: string; icon: IconName };

/** Menu samping. `active` = indeks menu yang menyala. */
export const Sidebar: React.FC<Box & { items: NavItem[]; active: number; user: string; initials: string }> = ({
  items,
  active,
  user,
  initials,
  ...b
}) => (
  <div style={{ ...abs(b), background: C.side, borderRight: `1px solid ${C.line}`, boxSizing: "border-box", padding: "22px 14px" }}>
    {items.map((it, i) => {
      const on = i === active;
      return (
        <div
          key={it.label}
          style={{
            height: 56,
            borderRadius: 12,
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "0 14px",
            marginBottom: 6,
            background: on ? C.brandSoft : "transparent",
            color: on ? C.brand : C.ink2,
            fontWeight: on ? 700 : 500,
            fontSize: 21,
          }}
        >
          <Icon name={it.icon} size={24} />
          {it.label}
        </div>
      );
    })}
    <div style={{ position: "absolute", left: 14, right: 14, bottom: 22, display: "flex", alignItems: "center", gap: 12 }}>
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          background: "#F2D7B6",
          color: "#7A4A1C",
          fontWeight: 800,
          fontSize: 16,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {initials}
      </div>
      <div style={{ fontSize: 17, lineHeight: 1.2 }}>
        <div style={{ fontWeight: 700 }}>{user}</div>
        <div style={{ color: C.ink3 }}>Kasir</div>
      </div>
    </div>
  </div>
);

/** Kursor teks berkedip. */
export const Caret: React.FC<{ f: number; h?: number; color?: string }> = ({ f, h = 30, color = C.brand }) => (
  <span
    style={{
      display: "inline-block",
      width: 3,
      height: h,
      background: color,
      marginLeft: 2,
      verticalAlign: "middle",
      opacity: Math.floor(f / 14) % 2 === 0 ? 1 : 0.15,
    }}
  />
);

/**
 * Kolom isian. `focus` 0..1 menyalakan bingkai biru. `value` boleh berisi teks yang sedang diketik.
 * `ok` 0..1 memunculkan centang hijau di kanan.
 */
export const Field: React.FC<
  Box & {
    label?: string;
    value?: React.ReactNode;
    placeholder?: string;
    focus?: number;
    caret?: boolean;
    f?: number;
    chevron?: boolean;
    ok?: number;
    fontSize?: number;
  }
> = ({ label, value, placeholder, focus = 0, caret, f = 0, chevron, ok = 0, fontSize = 26, ...b }) => (
  <>
    {label ? (
      <div style={{ ...abs({ x: b.x, y: b.y - 32 }), fontSize: 19, fontWeight: 600, color: C.ink2, letterSpacing: 0.3 }}>{label}</div>
    ) : null}
    <div
      style={{
        ...abs(b),
        boxSizing: "border-box",
        borderRadius: 12,
        background: C.surface,
        border: `${1.5 + focus * 1.5}px solid ${focus > 0.05 ? C.brand : C.lineStrong}`,
        boxShadow: `0 0 0 ${focus * 6}px ${C.brandSoft}`,
        display: "flex",
        alignItems: "center",
        padding: "0 18px",
        fontSize,
        fontWeight: 500,
        color: C.ink,
        whiteSpace: "nowrap",
        overflow: "hidden",
      }}
    >
      {value ? <span>{value}</span> : <span style={{ color: C.ink3 }}>{caret ? "" : placeholder}</span>}
      {caret ? <Caret f={f} h={fontSize + 4} /> : null}
      <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
        {ok > 0 ? (
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 15,
              background: C.ok,
              transform: `scale(${ok})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name="check" size={20} color="#fff" stroke={3} />
          </div>
        ) : null}
        {chevron ? <Icon name="chev" size={24} color={C.ink3} /> : null}
      </div>
    </div>
  </>
);

/**
 * Tombol. `press` 0..1 menekan (mengecil + menggelap), `hover` 0..1 mengangkat.
 * variant: primary (biru), ghost (putih bergaris), link (teks biru).
 */
export const Button: React.FC<
  Box & { label: string; icon?: IconName; variant?: "primary" | "ghost" | "link"; press?: number; hover?: number; fontSize?: number }
> = ({ label, icon, variant = "primary", press = 0, hover = 0, fontSize = 22, ...b }) => {
  const primary = variant === "primary";
  const link = variant === "link";
  return (
    <div
      style={{
        ...abs(b),
        boxSizing: "border-box",
        borderRadius: 12,
        display: "flex",
        alignItems: "center",
        justifyContent: link ? "flex-start" : "center",
        gap: 10,
        padding: link ? "0 6px" : "0 18px",
        fontSize,
        fontWeight: 700,
        color: primary ? "#fff" : link ? C.brand : C.ink,
        background: primary ? (press > 0.3 ? C.brandDeep : C.brand) : link ? (hover > 0 ? `rgba(47,91,234,${0.08 * hover})` : "transparent") : C.surface,
        border: variant === "ghost" ? `1.5px solid ${C.lineStrong}` : "none",
        boxShadow: primary ? `0 ${4 + hover * 6 - press * 4}px ${10 + hover * 10}px rgba(47,91,234,${0.25 + hover * 0.15})` : "none",
        transform: `translateY(${-hover * 2 + press * 2}px) scale(${1 - press * 0.05})`,
      }}
    >
      {icon ? <Icon name={icon} size={fontSize + 2} stroke={2.4} /> : null}
      {label}
    </div>
  );
};

/** Label status kecil. */
export const Chip: React.FC<{ label: string; tone?: "ok" | "warn" | "brand"; fontSize?: number }> = ({ label, tone = "ok", fontSize = 18 }) => {
  const bg = tone === "ok" ? C.okSoft : tone === "warn" ? C.warnSoft : C.brandSoft;
  const fg = tone === "ok" ? C.ok : tone === "warn" ? C.warn : C.brand;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        height: fontSize * 1.7,
        padding: `0 ${fontSize * 0.7}px`,
        borderRadius: fontSize,
        background: bg,
        color: fg,
        fontWeight: 700,
        fontSize,
      }}
    >
      {label}
    </span>
  );
};

export type Col = { label: string; w: number; align?: "left" | "right" | "center" };
export type Row = { cells: React.ReactNode[]; appear?: number; highlight?: number };

/** Tabel data. Tiap baris boleh muncul (`appear` 0..1) dan disorot (`highlight` 0..1). */
export const Table: React.FC<{ x: number; y: number; cols: Col[]; rows: Row[]; rowH?: number; headH?: number; fontSize?: number }> = ({
  x,
  y,
  cols,
  rows,
  rowH = 66,
  headH = 52,
  fontSize = 22,
}) => {
  const w = cols.reduce((s, c) => s + c.w, 0);
  const cell = (c: Col): React.CSSProperties => ({
    width: c.w,
    flexShrink: 0,
    boxSizing: "border-box",
    padding: "0 20px",
    textAlign: c.align ?? "left",
    justifyContent: c.align === "right" ? "flex-end" : c.align === "center" ? "center" : "flex-start",
    display: "flex",
    alignItems: "center",
    whiteSpace: "nowrap",
  });
  return (
    <div style={{ ...abs({ x, y, w }), background: C.surface, borderRadius: 14, border: `1px solid ${C.line}`, overflow: "visible" }}>
      <div
        style={{
          display: "flex",
          height: headH,
          background: C.side,
          borderBottom: `1px solid ${C.line}`,
          borderRadius: "14px 14px 0 0",
          fontSize: fontSize - 5,
          fontWeight: 700,
          color: C.ink2,
          letterSpacing: 0.8,
          textTransform: "uppercase",
        }}
      >
        {cols.map((c) => (
          <div key={c.label} style={cell(c)}>
            {c.label}
          </div>
        ))}
      </div>
      {rows.map((r, i) => {
        const a = r.appear ?? 1;
        if (a <= 0) return null;
        return (
          <div
            key={i}
            style={{
              display: "flex",
              height: rowH * Math.min(1, a * 1.4),
              overflow: "visible",
              opacity: a,
              transform: `translateY(${(1 - a) * -10}px)`,
              borderBottom: i < rows.length - 1 ? `1px solid ${C.line}` : "none",
              background: r.highlight ? `rgba(47,91,234,${0.07 * r.highlight})` : "transparent",
              fontSize,
              position: "relative",
            }}
          >
            {r.cells.map((c, j) => (
              <div key={j} style={cell(cols[j])}>
                {c}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
};

/** Daftar pilihan yang membuka ke bawah. `open` 0..1, `active` = baris yang disorot. */
export const Dropdown: React.FC<{ x: number; y: number; w: number; options: React.ReactNode[]; open: number; active?: number; rowH?: number }> = ({
  x,
  y,
  w,
  options,
  open,
  active = -1,
  rowH = 64,
}) => {
  if (open <= 0) return null;
  return (
    <div
      style={{
        ...abs({ x, y, w }),
        boxSizing: "border-box",
        padding: 8,
        borderRadius: 14,
        background: C.surface,
        boxShadow: "0 18px 40px rgba(20,26,40,0.22), 0 0 0 1px rgba(20,26,40,0.08)",
        opacity: open,
        transformOrigin: "top",
        transform: `translateY(${(1 - open) * -8}px) scaleY(${0.9 + open * 0.1})`,
        zIndex: 5,
      }}
    >
      {options.map((o, i) => (
        <div
          key={i}
          style={{
            height: rowH,
            borderRadius: 10,
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "0 14px",
            fontSize: 24,
            background: i === active ? C.brandSoft : "transparent",
          }}
        >
          {o}
        </div>
      ))}
    </div>
  );
};

/** Avatar inisial untuk baris pelanggan. */
export const Initials: React.FC<{ text: string; hue: number; size?: number }> = ({ text, hue, size = 40 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      background: `hsl(${hue} 70% 88%)`,
      color: `hsl(${hue} 55% 32%)`,
      fontWeight: 800,
      fontSize: size * 0.4,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    }}
  >
    {text}
  </div>
);

/** Lembar kertas (pratinjau PDF, struk, laporan). */
export const Paper: React.FC<Box & { children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style, ...b }) => (
  <div
    style={{
      ...abs(b),
      background: "#FFFFFF",
      borderRadius: 6,
      boxShadow: "0 24px 60px rgba(10,14,24,0.35), 0 0 0 1px rgba(10,14,24,0.06)",
      overflow: "hidden",
      fontFamily: UI,
      color: C.ink,
      ...style,
    }}
  >
    {children}
  </div>
);
