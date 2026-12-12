import React from "react";
import { ChatCover, ChatScreen, ChatStory, Member, Reactions, Row, TextBubble, storyLength } from "../kit";

/**
 * Cerita contoh "Salah Grup": curhat soal bos terkirim ke grup kantor, panik, ditarik,
 * bos membalas, twist lucu di akhir. Semua nama fiktif.
 *
 * Untuk cerita baru cukup ganti `members` dan `script`. Waktu dihitung otomatis dari panjang teks
 * (kecepatan baca); pakai `typing` dan `hold` hanya untuk menekan atau memanjangkan momen.
 */
const members: Member[] = [
  {
    id: "aku",
    name: "Dimas",
    color: "#2D2B55",
    look: { skin: "#E6B188", hair: "acak", hairColor: "#1F1A1C", shirt: "#3D3A75", bg: "#FFD9C2", seed: 1 },
  },
  {
    id: "rina",
    name: "Rina",
    color: "#D6336C",
    look: { skin: "#F0C49C", hair: "hijab", hairColor: "#000", cloth: "#E8577F", shirt: "#E8577F", bg: "#FFE1EA", seed: 2 },
  },
  {
    id: "bayu",
    name: "Bayu",
    color: "#0F8F7E",
    look: { skin: "#B97E52", hair: "topi", hairColor: "#20160F", cloth: "#14A38F", shirt: "#F2B33D", bg: "#D7F5EE", seed: 3 },
  },
  {
    id: "sari",
    name: "Sari",
    color: "#3B6FD8",
    look: { skin: "#D9A17A", hair: "keriting", hairColor: "#3A2418", glasses: true, shirt: "#7FA6F5", bg: "#DCE7FF", seed: 4 },
  },
  {
    id: "hendra",
    name: "Pak Hendra",
    color: "#B7681F",
    look: { skin: "#E0AA80", hair: "botak", hairColor: "#8E8E8E", glasses: true, mustache: true, shirt: "#3C4A5E", bg: "#FFE9C7", seed: 5 },
  },
];

export const SALAH_GRUP: ChatStory = {
  group: { title: "Divisi Kreatif", size: 12, status: "12 anggota · 11 online", clock: "21.47", time: "21.47" },
  members,
  startTyped: 0.35,
  deletedLabel: "Kamu menarik pesan ini",
  tail: 6,
  history: [
    { kind: "text", from: "hendra", text: "Revisi klien masuk. Malam ini semua *lembur* ya.", time: "16.02", senderMood: "datar" },
    { kind: "text", from: "sari", text: "Baik Pak", time: "16.03" },
    { kind: "text", from: "bayu", text: "siap :keringat:", time: "16.03" },
    { kind: "text", from: "rina", text: "Siap Pak :api:", time: "16.04", senderMood: "senyum" },
  ],
  script: [
    {
      kind: "text",
      id: "curhat",
      from: "aku",
      text: "Rin, Pak Hendra tuh nyuruh lembur, dia sendiri pulang jam 4 :marah:",
      typing: 26,
      hold: 22,
      typingFace: "kesal",
      typingCaption: "Niatnya curhat ke *Rina*…",
      face: "licik",
    },
    {
      kind: "beat",
      hold: 40,
      effects: ["zoom", "shake", "flash"],
      focus: "header",
      status: "12 anggota · termasuk Pak Hendra",
      face: "kaget",
      caption: "…tapi kekirim ke *GRUP KANTOR* :kaget:",
      camBurst: "kaget",
    },
    { kind: "text", from: "rina", text: "DIMAS :nangis: INI GRUP KANTOR", typing: 12, face: "panik", senderMood: "kaget" },
    { kind: "sticker", from: "bayu", sticker: "ngakak", typing: 10, hold: 26, senderMood: "tawa" },
    { kind: "delete", target: "curhat", menu: 20, hold: 18, typingFace: "panik", typingCaption: "Tarik! *TARIK!*", face: "lega", caption: "Fiuh… *aman?*" },
    { kind: "text", from: "sari", text: "telat, udah dilihat 11 orang :kamera:", typing: 12, face: "hancur", caption: "*Nggak aman.*", senderMood: "licik" },
    {
      kind: "voice",
      from: "hendra",
      status: "Pak Hendra online",
      statusFor: 16,
      typing: 32,
      typingFace: "takut",
      typingCaption: "Pak Hendra *online*… lalu *merekam suara*",
      length: "0:04",
      transcript: "Dimas. Ke ruangan saya. Sekarang.",
      play: 44,
      hold: 56,
      effects: ["shake", "zoom"],
      effectDelay: 44,
      face: "takut",
      senderMood: "kesal",
    },
    { kind: "text", from: "aku", text: "Maaf Pak :mohon: salah kirim", typing: 14, face: "panik", caption: "Ketik *maaf* secepat kilat" },
    {
      kind: "text",
      from: "hendra",
      text: "Kamu benar. Mulai besok tidak ada lembur.",
      typing: 14,
      face: "lega",
      caption: "Lho… bosnya *baik?*",
      senderMood: "senyum",
      reactions: [
        { emoji: "pesta", count: 9, delay: 8 },
        { emoji: "hati", count: 6, delay: 14 },
      ],
      effects: ["burst:pesta"],
      effectDelay: 16,
    },
    {
      kind: "text",
      from: "hendra",
      text: "…kecuali kamu, Dimas :senyum:",
      typing: 14,
      hold: 40,
      effects: ["shake", "zoom", "flash"],
      face: "hancur",
      caption: "KECUALI *AKU?!*",
      camBurst: "kaget",
      senderMood: "licik",
      reactions: [{ emoji: "tawa", count: 11, delay: 12 }],
    },
    {
      kind: "system",
      text: "Pak Hendra mengganti nama grup jadi *Lembur Bareng Dimas*",
      rename: "Lembur Bareng Dimas",
      hold: 46,
      effects: ["zoom"],
      focus: "last",
      zoomTo: "header",
      camBurst: "nangis",
      face: "hancur",
      caption: "Grupnya *diganti nama* :nangis:",
    },
  ],
};

export const SALAH_GRUP_FRAMES = storyLength(SALAH_GRUP);

export const SalahGrup: React.FC<{ at?: number }> = ({ at }) => <ChatScreen story={SALAH_GRUP} at={at} />;

/** Sampul: wajah kaget, judul, tiga gelembung kunci (curhat, Rina panik, balasan bos). */
export const SalahGrupSampul: React.FC = () => {
  const m = (id: string) => members.find((x) => x.id === id)!;
  return (
    <ChatCover
      look={m("aku").look}
      mood="kaget"
      headline="Curhat soal bos… *kekirim ke grup kantor*"
      groupTitle="Divisi Kreatif"
      groupStatus="12 anggota · termasuk Pak Hendra"
      members={members.filter((x) => x.id !== "aku")}
    >
      <Row mine f={0} pop={1}>
        <TextBubble mine text="Rin, Pak Hendra tuh nyuruh lembur, dia sendiri pulang jam 4 :marah:" time="21.47" seen={11} />
      </Row>
      <Row mine={false} member={m("rina")} f={0} pop={1} mood="kaget">
        <TextBubble mine={false} member={m("rina")} text="DIMAS :nangis: INI GRUP KANTOR" time="21.47" />
      </Row>
      <Row mine={false} member={m("hendra")} f={0} pop={1} mood="licik">
        <TextBubble mine={false} member={m("hendra")} text="…kecuali kamu, Dimas :senyum:" time="21.48" />
      </Row>
      <Reactions mine={false} t={99} list={[{ emoji: "tawa", count: 11 }]} />
    </ChatCover>
  );
};
