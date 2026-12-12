/**
 * Antarmuka KENARI 2000: bevel, jendela, tombol, wallpaper, ikon desktop, taskbar.
 * Semua dalam satuan LOGIS (layar 360x640, 1 satuan = 3 px video). Pakai di dalam <Screen>.
 *
 *   <Wallpaper />
 *   <DesktopIcon x={10} y={60} icon="folder" label="BILIK_7" selected />
 *   <Window x={20} y={120} w={320} h={240} title="BILIK_7" icon="folder" menu>
 *     ...isi jendela, koordinat lokal mulai (0,0) di pojok kiri-atas area isi...
 *   </Window>
 *   <Taskbar clock="02:13" tasks={[{ label: "BILIK_7", icon: "folder", active: true }]} />
 */
import React from "react";
import { Bitmap, ICON, IconName } from "./bitmap";
import { K, LH, LW, MONO, UI } from "./palette";

const R: React.FC<{ x: number; y: number; w: number; h: number; c: string; o?: number }> = ({ x, y, w, h, c, o }) =>
  w > 0 && h > 0 ? <rect x={x} y={y} width={w} height={h} fill={c} opacity={o} /> : null;

export type BevelKind = "raised" | "sunken" | "button" | "pressed" | "field" | "thin";

/** Kotak berbevel 3D. raised = jendela/panel, button = tombol, pressed = tombol ditekan, sunken/field = kolom masuk ke dalam. */
export const Bevel: React.FC<{ x: number; y: number; w: number; h: number; kind?: BevelKind; fill?: string }> = ({ x, y, w, h, kind = "raised", fill }) => {
  const f = fill ?? (kind === "field" ? K.field : K.face);
  const up = kind === "raised" || kind === "button";
  const thin = kind === "thin";
  // [kiri-atas luar, kanan-bawah luar, kiri-atas dalam, kanan-bawah dalam]
  const c = up ? [K.light, K.dark, K.mid, K.shade] : kind === "pressed" ? [K.dark, K.light, K.shade, K.mid] : [K.shade, K.light, K.dark, K.mid];
  return (
    <g shapeRendering="crispEdges">
      <R x={x} y={y} w={w} h={h} c={f} />
      <R x={x} y={y} w={w} h={1} c={c[0]} />
      <R x={x} y={y} w={1} h={h} c={c[0]} />
      <R x={x} y={y + h - 1} w={w} h={1} c={c[1]} />
      <R x={x + w - 1} y={y} w={1} h={h} c={c[1]} />
      {!thin && (
        <>
          <R x={x + 1} y={y + 1} w={w - 2} h={1} c={c[2]} />
          <R x={x + 1} y={y + 1} w={1} h={h - 2} c={c[2]} />
          <R x={x + 1} y={y + h - 2} w={w - 2} h={1} c={c[3]} />
          <R x={x + w - 2} y={y + 1} w={1} h={h - 2} c={c[3]} />
        </>
      )}
    </g>
  );
};

/** Tombol dengan teks. pressed = sedang diklik (teks turun 1 piksel). focus = garis titik-titik di dalam. */
export const Btn: React.FC<{ x: number; y: number; w: number; h?: number; label: string; pressed?: boolean; focus?: boolean; size?: number; bold?: boolean }> = ({
  x,
  y,
  w,
  h = 14,
  label,
  pressed,
  focus,
  size = 9,
  bold,
}) => (
  <g>
    {focus && <rect x={x - 1} y={y - 1} width={w + 2} height={h + 2} fill={K.dark} />}
    <Bevel x={x} y={y} w={w} h={h} kind={pressed ? "pressed" : "button"} />
    {focus && <rect x={x + 3.5} y={y + 3.5} width={w - 7} height={h - 7} fill="none" stroke={K.dark} strokeWidth={0.5} strokeDasharray="1 1" />}
    <text x={x + w / 2 + (pressed ? 1 : 0)} y={y + h / 2 + size * 0.36 + (pressed ? 1 : 0)} textAnchor="middle" fontFamily={UI} fontWeight={bold ? 700 : 400} fontSize={size} fill={K.ink}>
      {label}
    </text>
  </g>
);

/** Tinggi bagian atas jendela (bingkai + judul), dan menu bila ada. */
export const TITLE_H = 12;
export const MENU_H = 11;
export const clientOf = (w: { x: number; y: number; w: number; h: number; menu?: boolean }) => {
  const top = 3 + TITLE_H + 1 + (w.menu ? MENU_H : 0);
  return { x: w.x + 3, y: w.y + top, w: w.w - 6, h: w.h - top - 3 };
};


/**
 * Jendela. Isi (children) digambar di koordinat lokal area isi (0,0 = kiri-atas) dan dipotong di tepinya.
 * id wajib unik bila ada dua jendela dengan judul sama.
 * pop 0..1 = animasi muncul bertangga (kotak garis lalu jendela utuh). shakeX = geser (getar/"nudge").
 */
export const Window: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  icon?: IconName;
  active?: boolean;
  menu?: boolean | string[];
  status?: string;
  pop?: number;
  id?: string;
  fill?: string;
  children?: React.ReactNode;
}> = ({ x, y, w, h, title, icon, active = true, menu, status, pop = 1, id, fill = K.face, children }) => {
  const cid = `win-${(id ?? title).replace(/[^a-zA-Z0-9]/g, "")}`;
  if (pop <= 0) return null;
  if (pop < 1) {
    // gaya lama: kotak garis membesar dari tengah, bertangga 4 langkah
    const s = Math.ceil(pop * 4) / 4;
    const cx = x + w / 2;
    const cy = y + h / 2;
    return (
      <g shapeRendering="crispEdges">
        {[s, s * 0.7, s * 0.45].map((k, i) => (
          <rect key={i} x={cx - (w / 2) * k} y={cy - (h / 2) * k} width={w * k} height={h * k} fill="none" stroke={K.dark} strokeWidth={1} opacity={1 - i * 0.3} strokeDasharray="2 1" />
        ))}
      </g>
    );
  }
  const menuItems = Array.isArray(menu) ? menu : ["Berkas", "Ubah", "Lihat", "Bantuan"];
  const c = clientOf({ x, y, w, h, menu: !!menu });
  const statusH = status ? 12 : 0;
  return (
    <g>
      <defs>
        <linearGradient id={`${cid}-t`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={active ? K.title0 : K.titleOff0} />
          <stop offset="1" stopColor={active ? K.title1 : K.titleOff1} />
        </linearGradient>
        <clipPath id={`${cid}-c`}>
          <rect x={c.x} y={c.y} width={c.w} height={c.h - statusH} />
        </clipPath>
      </defs>
      {/* bayangan keras di belakang jendela (bukan blur) */}
      <rect x={x + 3} y={y + 3} width={w} height={h} fill="#000" opacity={0.35} shapeRendering="crispEdges" />
      <Bevel x={x} y={y} w={w} h={h} kind="raised" fill={fill} />
      <rect x={x + 3} y={y + 3} width={w - 6} height={TITLE_H} fill={`url(#${cid}-t)`} shapeRendering="crispEdges" />
      {icon && <Bitmap map={ICON[icon]} x={x + 4} y={y + 3.5} px={0.7} />}
      <text x={x + (icon ? 17 : 6)} y={y + 12.2} fontFamily={UI} fontWeight={700} fontSize={8.5} fill={active ? K.titleText : K.mid}>
        {title}
      </text>
      {/* tiga tombol judul milik KENARI: titik (kecilkan), kotak (besarkan), silang (tutup) */}
      {[0, 1, 2].map((i) => {
        const bx = x + w - 3 - 11 * (3 - i) + (i === 2 ? 2 : 0);
        return (
          <g key={i}>
            <Bevel x={bx} y={y + 4.5} w={10} h={9} kind="button" />
            {i === 0 && <rect x={bx + 3} y={y + 9.5} width={4} height={1.5} fill={K.ink} />}
            {i === 1 && <rect x={bx + 2.5} y={y + 6.5} width={5} height={5} fill="none" stroke={K.ink} strokeWidth={1} />}
            {i === 2 && <path d={`M${bx + 2.5} ${y + 6.5} l5 5 M${bx + 7.5} ${y + 6.5} l-5 5`} stroke={K.ink} strokeWidth={1.3} />}
          </g>
        );
      })}
      {menu && (
        <g>
          {menuItems.map((m, i) => (
            <text key={m} x={x + 7 + i * 30} y={y + 3 + TITLE_H + 9.5} fontFamily={UI} fontSize={8} fill={K.ink}>
              {m}
            </text>
          ))}
        </g>
      )}
      <g clipPath={`url(#${cid}-c)`}>
        <g transform={`translate(${c.x} ${c.y})`}>{children}</g>
      </g>
      {status && (
        <g>
          <Bevel x={c.x} y={c.y + c.h - statusH + 1} w={c.w} h={statusH - 1} kind="thin" fill={K.face} />
          <text x={c.x + 4} y={c.y + c.h - 3} fontFamily={UI} fontSize={7.5} fill={K.ink}>
            {status}
          </text>
        </g>
      )}
    </g>
  );
};

/** Pola dither 2x2 (papan catur) dua warna, untuk wallpaper dan bayangan bergaya 256 warna. */
export const Dither: React.FC<{ id: string; a: string; b: string }> = ({ id, a, b }) => (
  <pattern id={id} width={2} height={2} patternUnits="userSpaceOnUse">
    <rect width={2} height={2} fill={a} />
    <rect width={1} height={1} fill={b} />
    <rect x={1} y={1} width={1} height={1} fill={b} />
  </pattern>
);

/**
 * Wallpaper KENARI 2000: senja ungu bergradasi bertangga + pita dither + logo burung besar samar.
 * Ganti warna lewat props untuk wallpaper lain (mis. hijau tua kantor).
 */
export const Wallpaper: React.FC<{ c0?: string; c1?: string; c2?: string; logo?: boolean }> = ({ c0 = K.wall0, c1 = K.wall1, c2 = K.wall2, logo = true }) => {
  const bands = [c0, c1, c2];
  const bh = LH / 3;
  return (
    <g shapeRendering="crispEdges">
      <defs>
        <Dither id="wd01" a={c0} b={c1} />
        <Dither id="wd12" a={c1} b={c2} />
      </defs>
      {bands.map((c, i) => (
        <rect key={i} x={0} y={i * bh} width={LW} height={bh + 1} fill={c} />
      ))}
      <rect x={0} y={bh - 14} width={LW} height={28} fill="url(#wd01)" />
      <rect x={0} y={2 * bh - 14} width={LW} height={28} fill="url(#wd12)" />
      {logo && (
        <g opacity={0.18}>
          <Bitmap map={ICON.kenari} x={LW / 2 - 48} y={LH / 2 - 60} px={6} tint="#FFFFFF" />
          <text x={LW / 2} y={LH / 2 + 52} textAnchor="middle" fontFamily={UI} fontWeight={700} fontSize={22} fill="#FFFFFF" letterSpacing={3}>
            KENARI 2000
          </text>
        </g>
      )}
    </g>
  );
};

/** Ikon desktop + label. selected = disorot biru-hijau (seperti sedang diklik). glitch 0..1 = ikon "muncul" bergetar. */
export const DesktopIcon: React.FC<{ x: number; y: number; icon: IconName; label: string; selected?: boolean; opacity?: number; dx?: number }> = ({
  x,
  y,
  icon,
  label,
  selected,
  opacity = 1,
  dx = 0,
}) => {
  const tw = label.length * 4.6 + 4;
  return (
    <g opacity={opacity} transform={`translate(${dx} 0)`}>
      <Bitmap map={ICON[icon]} x={x - 12} y={y} px={1.5} />
      {selected && <Bitmap map={ICON[icon]} x={x - 12} y={y} px={1.5} tint={K.select} opacity={0.5} />}
      <rect x={x - tw / 2} y={y + 26} width={tw} height={10} fill={selected ? K.select : "transparent"} shapeRendering="crispEdges" />
      {selected && <rect x={x - tw / 2 + 0.5} y={y + 26.5} width={tw - 1} height={9} fill="none" stroke={K.canary} strokeWidth={0.5} strokeDasharray="1 1" />}
      <text x={x + 0.6} y={y + 33.6} textAnchor="middle" fontFamily={UI} fontSize={8} fill="#000" opacity={selected ? 0 : 0.8}>
        {label}
      </text>
      <text x={x} y={y + 33} textAnchor="middle" fontFamily={UI} fontSize={8} fill={K.light}>
        {label}
      </text>
    </g>
  );
};

export type Task = { label: string; icon?: IconName; active?: boolean };

/** Taskbar bawah: tombol Mulai berlogo kenari, tombol tugas, baki jam. */
export const Taskbar: React.FC<{ clock: string; tasks?: Task[]; startPressed?: boolean }> = ({ clock, tasks = [], startPressed }) => {
  const y = LH - 17;
  return (
    <g>
      <Bevel x={0} y={y} w={LW} h={17} kind="raised" />
      <Bevel x={2} y={y + 2} w={46} h={13} kind={startPressed ? "pressed" : "button"} />
      <Bitmap map={ICON.kenari} x={4} y={y + 3} px={0.7} />
      <text x={17} y={y + 11.6} fontFamily={UI} fontWeight={700} fontSize={8.5} fill={K.ink}>
        Kenari
      </text>
      {tasks.map((t, i) => (
        <g key={t.label}>
          <Bevel x={51 + i * 74} y={y + 2} w={72} h={13} kind={t.active ? "pressed" : "button"} fill={t.active ? K.mid : K.face} />
          {t.icon && <Bitmap map={ICON[t.icon]} x={54 + i * 74} y={y + 3.5} px={0.6} />}
          <text x={65 + i * 74} y={y + 11.4} fontFamily={UI} fontWeight={t.active ? 700 : 400} fontSize={7.5} fill={K.ink}>
            {t.label.length > 12 ? t.label.slice(0, 11) + "…" : t.label}
          </text>
        </g>
      ))}
      <Bevel x={LW - 46} y={y + 2} w={44} h={13} kind="sunken" fill={K.face} />
      <rect x={LW - 42} y={y + 6} width={2} height={5} fill={K.green} shapeRendering="crispEdges" />
      <rect x={LW - 39} y={y + 4} width={2} height={7} fill={K.green} shapeRendering="crispEdges" />
      <text x={LW - 21} y={y + 12} textAnchor="middle" fontFamily={MONO} fontSize={11} fill={K.ink}>
        {clock}
      </text>
    </g>
  );
};
