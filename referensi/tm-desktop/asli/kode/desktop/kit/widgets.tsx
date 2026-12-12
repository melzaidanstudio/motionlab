/**
 * Komponen siap pakai di atas Window: dialog galat, bilah muat, penjelajah folder, jendela chat, kolom ketik.
 * Satuan logis. Semua isi berubah dari nomor frame (f) yang kamu berikan.
 *
 *   <Dialog x={60} y={200} w={240} title="Galat" icon="error" lines={["Bilik 7 masih aktif."]} buttons={["OK"]} />
 *   <Progress x={20} y={60} w={200} p={ramp(f, 600, 660)} />
 *   <Explorer x={10} y={90} w={340} h={300} path="C:\\BILIK_7" items={[{ name: "a.jpg", icon: "image" }]} />
 *   <ChatWin f={f} x={20} y={160} w={320} h={300} title="..." msgs={[{ at: 420, from: "Penjaga_Malam", text: "halo" }]} />
 */
import React from "react";
import { Bitmap, ICON, IconName } from "./bitmap";
import { Bevel, Btn, Window } from "./os";
import { K, MONO, UI } from "./palette";

/** Teks yang sedang diketik: huruf muncul `cps` per detik mulai `from`. */
export const typed = (s: string, f: number, from: number, cps = 18) => s.slice(0, Math.max(0, Math.floor(((f - from) / 30) * cps)));

/** Pecah teks menjadi baris maksimal `n` huruf (per kata). */
export const wrap = (s: string, n: number): string[] => {
  const out: string[] = [];
  let cur = "";
  for (const w of s.split(" ")) {
    if ((cur + " " + w).trim().length > n && cur) {
      out.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  if (cur) out.push(cur);
  return out;
};

export const dialogHeight = (lines: number, size = 9) => 3 + 12 + 1 + 10 + Math.max(32, lines * size * 1.35) + 10 + 14 + 9 + 3;

/** Kotak dialog sistem: ikon besar 32x32, teks, tombol. pressed = indeks tombol yang sedang ditekan. */
export const Dialog: React.FC<{
  x: number;
  y: number;
  w: number;
  title: string;
  icon?: IconName;
  lines: string[];
  buttons?: string[];
  pressed?: number;
  active?: boolean;
  pop?: number;
  size?: number;
  id?: string;
}> = ({ x, y, w, title, icon = "error", lines, buttons = ["OK"], pressed = -1, active = true, pop = 1, size = 9, id }) => {
  const h = dialogHeight(lines.length, size);
  const bw = 44;
  const bx0 = w / 2 - (buttons.length * (bw + 6) - 6) / 2 - 3;
  const textH = Math.max(32, lines.length * size * 1.35);
  return (
    <Window x={x} y={y} w={w} h={h} title={title} active={active} pop={pop} id={id ?? `${title}${x}${y}`}>
      <Bitmap map={ICON[icon]} x={10} y={10} px={2} />
      {lines.map((l, i) => (
        <text key={i} x={50} y={10 + (textH - lines.length * size * 1.35) / 2 + size * 1.05 + i * size * 1.35} fontFamily={UI} fontSize={size} fill={K.ink} style={{ whiteSpace: "pre" }}>
          {l}
        </text>
      ))}
      {buttons.map((b, i) => (
        <Btn key={b} x={bx0 + i * (bw + 6)} y={10 + textH + 10} w={bw} label={b} pressed={pressed === i} focus={i === 0} />
      ))}
    </Window>
  );
};

/** Bilah muat bersegmen (kotak-kotak biru-hijau). p 0..1. Segmen bertambah satu-satu, bukan halus. */
export const Progress: React.FC<{ x: number; y: number; w: number; h?: number; p: number; color?: string }> = ({ x, y, w, h = 12, p, color = K.title0 }) => {
  const seg = 7;
  const n = Math.floor((w - 4) / (seg + 1));
  const on = Math.floor(Math.max(0, Math.min(1, p)) * n);
  return (
    <g shapeRendering="crispEdges">
      <Bevel x={x} y={y} w={w} h={h} kind="sunken" fill={K.field} />
      {Array.from({ length: on }).map((_, i) => (
        <rect key={i} x={x + 2 + i * (seg + 1)} y={y + 2} width={seg} height={h - 4} fill={color} />
      ))}
    </g>
  );
};

export type FileItem = { name: string; icon?: IconName; thumb?: React.ReactNode; sub?: string };

/**
 * Penjelajah folder: bilah alamat + daftar ikon (view="icons") atau gambar kecil (view="thumbs").
 * scroll = geser isi ke atas (logis). selected = indeks yang disorot. cols = jumlah kolom.
 */
export const Explorer: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  title?: string;
  path: string;
  items: FileItem[];
  view?: "icons" | "thumbs";
  cols?: number;
  scroll?: number;
  selected?: number;
  status?: string;
  pop?: number;
  active?: boolean;
}> = ({ x, y, w, h, title, path, items, view = "icons", cols = 4, scroll = 0, selected = -1, status, pop = 1, active = true }) => {
  const cw = (w - 6 - 8) / cols;
  const ch = view === "thumbs" ? cw * 0.75 + 16 : 40;
  return (
    <Window x={x} y={y} w={w} h={h} title={title ?? path.split("\\").pop() ?? path} icon="folder" menu status={status} pop={pop} active={active} id={`ex${title ?? path}`}>
      <text x={3} y={10} fontFamily={UI} fontSize={8} fill={K.ink}>
        Alamat
      </text>
      <Bevel x={32} y={2} w={w - 6 - 36} h={12} kind="field" />
      <Bitmap map={ICON.folder} x={35} y={4} px={0.5} />
      <text x={45} y={11.5} fontFamily={MONO} fontSize={11} fill={K.ink}>
        {path}
      </text>
      <Bevel x={0} y={17} w={w - 6} h={h - 16 - 18 - (status ? 12 : 0) - 14} kind="field" />
      <g transform={`translate(4 ${21 - scroll})`}>
        {items.map((it, i) => {
          const cx = (i % cols) * cw;
          const cy = Math.floor(i / cols) * ch;
          const sel = i === selected;
          if (view === "thumbs") {
            const tw = cw - 8;
            const th = tw * 0.75;
            return (
              <g key={i} transform={`translate(${cx + 4} ${cy})`}>
                <rect x={-1.5} y={-1.5} width={tw + 3} height={th + 3} fill={sel ? K.select : K.shade} shapeRendering="crispEdges" />
                <svg x={0} y={0} width={tw} height={th} viewBox={`0 0 ${tw} ${th}`} overflow="hidden">
                  {it.thumb}
                </svg>
                <rect x={-1} y={th + 2} width={tw + 2} height={10} fill={sel ? K.select : "transparent"} />
                <text x={tw / 2} y={th + 9.5} textAnchor="middle" fontFamily={MONO} fontSize={9.5} fill={sel ? K.light : K.ink}>
                  {it.name}
                </text>
              </g>
            );
          }
          return (
            <g key={i} transform={`translate(${cx + cw / 2} ${cy + 2})`}>
              <Bitmap map={ICON[it.icon ?? "doc"]} x={-12} y={0} px={1.5} />
              {sel && <Bitmap map={ICON[it.icon ?? "doc"]} x={-12} y={0} px={1.5} tint={K.select} opacity={0.5} />}
              <rect x={-cw / 2 + 2} y={25} width={cw - 4} height={10} fill={sel ? K.select : "transparent"} />
              <text x={0} y={32.5} textAnchor="middle" fontFamily={MONO} fontSize={9.5} fill={sel ? K.light : K.ink}>
                {it.name}
              </text>
            </g>
          );
        })}
      </g>
    </Window>
  );
};

export type Msg = { at: number; from: string; text: string; self?: boolean };

/**
 * Jendela pesan instan "Pesan Kilat". Pesan muncul di frame `at`. Untuk pesan milik kita (self), teks diketik dulu
 * di kolom bawah selama `typeLead` frame sebelum `at`. typingFrom/typingTo = tampilkan "X sedang mengetik...".
 * nudge = frame "getar" (jendela bergoyang kiri-kanan 10 frame).
 */
export const ChatWin: React.FC<{
  f: number;
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  msgs: Msg[];
  typing?: { from: string; start: number; end: number };
  nudge?: number;
  pop?: number;
  size?: number;
  typeLead?: number;
}> = ({ f, x, y, w, h, title, msgs, typing, nudge, pop = 1, size = 12, typeLead = 30 }) => {
  const nx = nudge !== undefined && f >= nudge && f < nudge + 12 ? (f % 2 ? 4 : -4) * (1 - (f - nudge) / 12) : 0;
  const lineH = size * 1.05;
  const chars = Math.floor((w - 20) / (size * 0.42));
  const shown = msgs.filter((m) => f >= m.at);
  const rows: { t: string; nick?: string; self?: boolean; age: number }[] = [];
  shown.forEach((m) => {
    rows.push({ t: "", nick: m.from, self: m.self, age: f - m.at });
    wrap(m.text, chars).forEach((t) => rows.push({ t, self: m.self, age: f - m.at }));
  });
  const logH = h - 3 - 12 - 1 - 3 - 40;
  const visible = Math.floor((logH - 8) / lineH);
  const first = Math.max(0, rows.length - visible);
  const pending = msgs.find((m) => m.self && f < m.at && f >= m.at - typeLead);
  const input = pending ? typed(pending.text, f, pending.at - typeLead, (pending.text.length * 30) / (typeLead - 4)) : "";
  const isTyping = typing && f >= typing.start && f < typing.end;
  return (
    <g transform={`translate(${nx} 0)`}>
      <Window x={x} y={y} w={w} h={h} title={title} icon="chat" pop={pop} id={`chat${title}`}>
        <Bevel x={0} y={0} w={w - 6} h={logH} kind="field" />
        {rows.slice(first).map((r, i) => (
          <text key={i} x={5} y={4 + lineH * (i + 1) - 2} fontFamily={MONO} fontSize={size} fill={r.nick ? (r.self ? K.blue : K.red) : K.ink} opacity={r.age < 2 ? 0.4 : 1}>
            {r.nick ? `${r.nick} :` : `  ${r.t}`}
          </text>
        ))}
        <text x={4} y={logH + 10} fontFamily={UI} fontSize={7.5} fill={K.shade}>
          {isTyping ? `${typing!.from} sedang mengetik${".".repeat(1 + (Math.floor(f / 6) % 3))}` : ""}
        </text>
        <Bevel x={0} y={logH + 13} w={w - 6 - 46} h={22} kind="field" />
        <text x={5} y={logH + 28} fontFamily={MONO} fontSize={size} fill={K.ink}>
          {input}
          {pending && Math.floor(f / 8) % 2 === 0 ? "_" : ""}
        </text>
        <Btn x={w - 6 - 42} y={logH + 13} w={42} h={22} label="Kirim" bold pressed={!!pending && f >= pending.at - 3} />
      </Window>
    </g>
  );
};

/** Kolom ketik satu baris dengan kursor teks berkedip. */
export const Field: React.FC<{ x: number; y: number; w: number; text: string; f: number; caret?: boolean; size?: number }> = ({ x, y, w, text, f, caret = true, size = 11 }) => (
  <g>
    <Bevel x={x} y={y} w={w} h={size + 5} kind="field" />
    <text x={x + 4} y={y + size} fontFamily={MONO} fontSize={size} fill={K.ink}>
      {text}
      {caret && Math.floor(f / 8) % 2 === 0 ? "_" : ""}
    </text>
  </g>
);
