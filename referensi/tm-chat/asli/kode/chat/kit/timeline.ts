import type { EmojiName } from "./Emoji";
import { readLength } from "./Emoji";
import type { Look, Mood } from "./Face";

/** Anggota grup. id "aku" = pemilik HP (gelembung kanan). */
export type Member = { id: string; name: string; color: string; look: Look };

export type Focus = "header" | "last" | "mid" | { x: number; y: number };

/** Efek kamera dan layar. Ditulis sebagai string di naskah. */
export type BaseEffect =
  | "shake" // getar layar
  | "zoom" // kamera mendekat ke `focus`, lalu kembali
  | "flash" // kilat merah di tepi layar
  | `burst:${EmojiName}`; // hujan emoji dari titik fokus

/** Efek, boleh diberi jeda sendiri: "burst:tawa@18" = 18 frame sesudah pesan muncul. */
export type Effect = BaseEffect | `${BaseEffect}@${number}`;

export type Reaction = { emoji: EmojiName; count: number; delay?: number };

type Common = {
  /** frame indikator mengetik sebelum pesan muncul (anggota lain: gelembung titik; aku: huruf muncul di kolom ketik) */
  typing?: number;
  /** frame tahan sesudah muncul. Kosong = dihitung dari panjang teks (kecepatan baca). */
  hold?: number;
  effects?: Effect[];
  /** jeda efek sesudah pesan muncul */
  effectDelay?: number;
  focus?: Focus;
  /** titik zoom bila beda dari focus (focus dipakai untuk semburan emoji) */
  zoomTo?: Focus;
  /** ekspresi kamera reaksi saat pesan muncul */
  face?: Mood;
  /** caption reaksi di pita atas saat pesan muncul. *kata* = sorot. */
  caption?: string;
  /** ekspresi/caption yang dipasang saat mulai mengetik (sebelum pesan muncul) */
  typingFace?: Mood;
  typingCaption?: string;
  /** emoji kecil yang menyembur dari kamera reaksi */
  camBurst?: EmojiName;
  /** ekspresi foto profil pengirim di gelembung ini */
  senderMood?: Mood;
  /** status kepala grup sesaat sebelum mengetik, misal "Pak Hendra online" */
  status?: string;
  statusFor?: number;
};

export type Step =
  | ({ kind: "text"; id?: string; from: string; text: string; time?: string; reactions?: Reaction[] } & Common)
  | ({ kind: "sticker"; id?: string; from: string; sticker: "ngakak" | "kabur" ; time?: string; reactions?: Reaction[] } & Common)
  | ({ kind: "voice"; id?: string; from: string; length: string; transcript: string; play: number; time?: string; reactions?: Reaction[] } & Common)
  /** pesan sistem di tengah; `rename` mengganti nama grup di kepala */
  | ({ kind: "system"; text: string; rename?: string } & Common)
  /** tarik pesan milik aku: lembar menu muncul `menu` frame, lalu pesan berubah jadi "ditarik" */
  | ({ kind: "delete"; target: string; menu?: number } & Common)
  /** momen reaksi tanpa pesan baru (zoom ke kepala grup, dsb.) */
  | ({ kind: "beat" } & Common);

/** Langkah sesudah dihitung waktunya. */
export type Timed = Step & { index: number; start: number; at: number; end: number };

/** Kecepatan baca: 18 frame dasar + 1,35 frame per huruf (sekitar 22 huruf per detik), minimal 34. */
export const readFrames = (text: string): number => Math.max(34, Math.round(18 + readLength(text) * 1.35));

const holdOf = (s: Step): number => {
  if (s.hold !== undefined) return s.hold;
  switch (s.kind) {
    case "text":
      return readFrames(s.text);
    case "system":
      return readFrames(s.text);
    case "voice":
      return s.play + 24;
    case "sticker":
      return 30;
    default:
      return 30;
  }
};

const typingOf = (s: Step): number => {
  if (s.typing !== undefined) return s.typing;
  if (s.kind === "delete") return s.menu ?? 24;
  if (s.kind === "system" || s.kind === "beat") return 0;
  return 14;
};

/** Hitung frame tiap langkah. `startAt` = frame langkah pertama mulai. */
export const buildTimeline = (script: Step[], startAt = 0): { steps: Timed[]; total: number } => {
  let cursor = startAt;
  const steps: Timed[] = script.map((s, index) => {
    const start = cursor;
    const at = start + typingOf(s);
    // Penonton tetap membaca selama indikator mengetik berikutnya, jadi waktu itu ikut dihitung.
    const next = script[index + 1];
    const auto = s.hold === undefined && (s.kind === "text" || s.kind === "system");
    const end = at + (auto ? Math.max(16, holdOf(s) - (next ? Math.min(typingOf(next), 14) : 0)) : holdOf(s));
    cursor = end;
    return { ...s, index, start, at, end } as Timed;
  });
  return { steps, total: cursor };
};

/** Nilai terakhir dari jalur [frame, nilai] yang sudah lewat. */
export const trackAt = <V,>(track: Array<[number, V]>, f: number, fallback: V): { value: V; since: number } => {
  let value = fallback;
  let since = -999;
  for (const [t, v] of track) {
    if (t <= f) {
      value = v;
      since = t;
    }
  }
  return { value, since };
};
