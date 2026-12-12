import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { DeletedBubble, DeleteSheet, Poof, Reactions, Row, Slot, StickerBubble, SystemPill, TextBubble, TypingBubble, VoiceBubble } from "./Bubbles";
import { EmojiName, tokens, typeLength } from "./Emoji";
import type { Mood } from "./Face";
import { EASE_OUT, bump, clamp01, decay, span } from "./motion";
import { Header, InputBar, Keyboard, PhoneFrame, StatusBar, Wallpaper } from "./Phone";
import { Burst, ReaderCam, RingBurst } from "./ReaderCam";
import { Focus, Member, Step, Timed, buildTimeline, trackAt } from "./timeline";
import { C, L, UI } from "./tokens";

export type Group = {
  title: string;
  /** jumlah anggota total (untuk "dilihat N") */
  size: number;
  /** status kepala bawaan, misal "12 anggota · 11 online" */
  status: string;
  /** jam di bilah status */
  clock: string;
  /** jam di gelembung bila langkah tidak menulis `time` */
  time: string;
};

export type ChatStory = {
  group: Group;
  /** anggota; satu harus ber-id "aku" (pemilik HP) */
  members: Member[];
  script: Step[];
  /** bagian pesan pertama yang sudah terketik di frame 0 (0..1), supaya frame pertama sudah beraksi */
  startTyped?: number;
  /** label pesan yang ditarik (dari sisi pemilik HP) */
  deletedLabel?: string;
  /** pesan lama yang sudah ada di utas sejak frame 0 (konteks cerita) */
  history?: Step[];
  /** frame tahan di akhir sesudah langkah terakhir */
  tail?: number;
};

export const storyLength = (story: ChatStory): number => buildTimeline(story.script).total + (story.tail ?? 0);

const SCREEN_TOP = L.phoneY + L.bezel; // y kanvas tepi atas layar
/** semburan emoji untuk pesan terbaru menyembur dari kolom ketik ke atas, tidak menutupi pesan yang sedang dibaca */
const burstFrom = { x: 540, y: L.chatBottom + 60 };
const CHAT_TOP = L.statusH + L.headerH; // y layar
const CHAT_BOTTOM = L.chatBottom - SCREEN_TOP;

const focusPoint = (focus: Focus | undefined): { x: number; y: number } => {
  if (!focus || focus === "last") return { x: 540, y: L.chatBottom - 90 };
  if (focus === "header") return { x: 420, y: SCREEN_TOP + L.statusH + L.headerH / 2 };
  if (focus === "mid") return { x: 540, y: 1000 };
  return focus;
};

type Fx = { frame: number; type: string; focus: { x: number; y: number }; key: string };

export const ChatScreen: React.FC<{ story: ChatStory; at?: number }> = ({ story, at }) => {
  const frame = useCurrentFrame();
  const f = at ?? frame;
  const { steps } = buildTimeline(story.script);
  const hist: Timed[] = story.history ? buildTimeline(story.history, -900).steps.map((s) => ({ ...s, index: s.index + 1000 })) : [];
  const thread = [...hist, ...steps];
  const byId = new Map(story.members.map((m) => [m.id, m]));
  const me = byId.get("aku")!;
  const others = story.members.filter((m) => m.id !== "aku");

  // ---------- jalur ekspresi, caption, efek ----------
  const moods: Array<[number, Mood]> = [];
  const caps: Array<[number, string]> = [];
  const fx: Fx[] = [];
  const deletes = new Map<string, Timed>();
  const renames: Array<[number, string]> = [];
  steps.forEach((s) => {
    if (s.typingFace) moods.push([s.start, s.typingFace]);
    if (s.typingCaption !== undefined) caps.push([s.start, s.typingCaption]);
    if (s.face) moods.push([s.at, s.face]);
    if (s.caption !== undefined) caps.push([s.at, s.caption]);
    const fp = focusPoint(s.focus);
    const zp = focusPoint(s.zoomTo ?? s.focus);
    (s.effects ?? []).forEach((raw, i) => {
      const [e, d] = raw.split("@");
      fx.push({ frame: s.at + (d !== undefined ? Number(d) : (s.effectDelay ?? 0)), type: e, focus: e === "zoom" ? zp : e.startsWith("burst:") && (s.focus ?? "last") === "last" ? burstFrom : fp, key: `${s.index}-${i}` });
    });
    if (s.camBurst) fx.push({ frame: s.at, type: `cam:${s.camBurst}`, focus: fp, key: `${s.index}-cam` });
    if (s.kind === "delete") deletes.set(s.target, s);
    if (s.kind === "system" && s.rename) renames.push([s.at, s.rename]);
  });
  const mood = trackAt(moods, f, "datar" as Mood);
  const cap = trackAt(caps, f, "");

  // ---------- kamera: getar + zoom ----------
  let shakeX = 0;
  let shakeY = 0;
  let zoom = 0;
  let zoomAmt = 0.2;
  let origin = { x: 540, y: 960 };
  let flash = 0;
  fx.forEach((e) => {
    if (e.type === "shake") {
      const d = decay(f, e.frame, 20);
      shakeX += d * 26 * Math.sin((f - e.frame) * 2.1);
      shakeY += d * 16 * Math.cos((f - e.frame) * 2.7);
    }
    if (e.type === "zoom") {
      const z = bump(f, e.frame, e.frame + 44, 9, 14);
      if (z > zoom) {
        zoom = z;
        origin = e.focus;
        // kepala grup boleh dekat; pesan bawah cukup sedikit supaya utas tetap terbaca
        zoomAmt = e.focus.y < 600 ? 0.22 : 0.1;
      }
    }
    if (e.type === "flash") flash = Math.max(flash, bump(f, e.frame, e.frame + 16, 3, 12));
  });
  const scale = 1 + zoomAmt * zoom;

  // ---------- kepala grup ----------
  const rename = trackAt(renames, f, "");
  const prevTitle = renames.filter(([t]) => t < rename.since).pop()?.[1] ?? story.group.title;
  let status = story.group.status;
  let statusHot = false;
  steps.forEach((s) => {
    // status khusus langkah (misal "Pak Hendra online"), bawaan: sepanjang langkah untuk beat/sistem
    const sf = s.statusFor ?? (s.kind === "beat" || s.kind === "system" ? s.end - s.start : 14);
    if (s.status && f >= s.start && f < s.start + sf) {
      status = s.status;
      statusHot = true;
      return;
    }
    if (s.kind === "delete" || s.kind === "system" || s.kind === "beat") return;
    if (s.from === "aku") return;
    const name = byId.get(s.from)?.name ?? s.from;
    if (f >= s.start && f < s.at) {
      status = s.kind === "voice" ? `${name} sedang merekam suara…` : `${name} sedang mengetik…`;
      statusHot = true;
    }
  });

  // ---------- kolom ketik (aku) ----------
  let inputText = "";
  let inputChars = 0;
  let typing = false;
  let sendPulse = 0;
  let press: string | null = null;
  let pressT = 0;
  steps.forEach((s) => {
    if (s.kind !== "text" || s.from !== "aku") return;
    const len = typeLength(s.text);
    const pre = s.index === 0 ? (story.startTyped ?? 0) : 0;
    if (f >= s.start && f < s.at) {
      typing = true;
      inputText = s.text;
      const p = pre + (1 - pre) * clamp01((f - s.start) / Math.max(1, s.at - s.start - 3));
      inputChars = Math.floor(p * len);
      // huruf terakhir yang diketik -> tombol menyala
      const flat = tokens(s.text)
        .map((t) => (t.t === "e" ? "☺" : t.v))
        .join("");
      const ch = flat[Math.max(0, inputChars - 1)]?.toLowerCase() ?? null;
      press = ch;
      pressT = 0;
    }
    sendPulse = Math.max(sendPulse, bump(f, s.at - 2, s.at + 10, 3, 9));
  });

  // ---------- utas ----------
  const items: React.ReactNode[] = [];
  thread.forEach((s) => {
    if (f < s.start) return;
    if (s.kind === "delete" || s.kind === "beat") return;
    const t = f - s.at;
    if (s.kind === "system") {
      if (t < 0) return;
      items.push(
        <Slot key={s.index} grow={EASE_OUT(span(f, s.at, s.at + 9))}>
          <SystemPill text={s.text} pop={span(f, s.at, s.at + 10)} />
        </Slot>,
      );
      return;
    }
    const mine = s.from === "aku";
    const member = byId.get(s.from);
    // gelembung titik mengetik untuk anggota lain
    if (!mine && s.at > s.start) {
      const g = span(f, s.start, s.start + 8) * (1 - span(f, s.at, s.at + 8));
      if (g > 0)
        items.push(
          <Slot key={`${s.index}t`} grow={EASE_OUT(g)}>
            <Row mine={false} member={member} f={f} pop={span(f, s.start, s.start + 8)} mood={s.kind === "voice" ? "kesal" : "ketik"}>
              <TypingBubble f={f} member={member} mode={s.kind === "voice" ? "rekam" : "ketik"} />
            </Row>
          </Slot>,
        );
    }
    if (t < 0) return;
    const grow = EASE_OUT(span(f, s.at, s.at + 9));
    const pop = span(f, s.at, s.at + 10);
    const time = s.time ?? story.group.time;
    const memberMood: Mood = s.senderMood ?? "datar";
    const del = s.id ? deletes.get(s.id) : undefined;
    let body: React.ReactNode;
    if (s.kind === "text") {
      if (del && f >= del.at) {
        body = (
          <div style={{ position: "relative" }}>
            <DeletedBubble mine={mine} time={time} label={story.deletedLabel ?? "Kamu menarik pesan ini"} />
            <Poof t={f - del.at} />
          </div>
        );
      } else {
        const seen = mine ? Math.max(0, Math.min(story.group.size - 1, Math.floor((t - 6) / 2.2))) : 0;
        const hl = del ? span(f, del.start, del.start + 6) : 0;
        body = <TextBubble text={s.text} mine={mine} member={member} time={time} seen={seen} highlight={hl} />;
      }
    } else if (s.kind === "voice") {
      body = <VoiceBubble member={member!} t={t} play={s.play} length={s.length} transcript={s.transcript} time={time} />;
    } else {
      body = <StickerBubble name={s.sticker} t={t} member={member!} time={time} />;
    }
    items.push(
      <Slot key={s.index} grow={grow}>
        <Row mine={mine} member={member} f={f} pop={pop} mood={memberMood}>
          {body}
        </Row>
        {s.reactions && <Reactions list={s.reactions} t={t} mine={mine} />}
      </Slot>,
    );
  });

  // lembar menu tarik pesan
  const del = steps.find((s) => s.kind === "delete" && f >= s.start && f < s.at + 12);
  const sheet =
    del && del.kind === "delete" ? (
      <DeleteSheet
        p={span(f, del.start, del.start + 8) * (1 - span(f, del.at, del.at + 10))}
        tap={f >= del.at - 7 ? span(f, del.at - 7, del.at + 6) : 0}
        preview={(steps.find((x) => x.kind === "text" && x.id === del.target) as { text: string } | undefined)?.text ?? ""}
      />
    ) : null;

  return (
    <AbsoluteFill style={{ background: C.canvas, overflow: "hidden" }}>
      {/* cahaya latar */}
      <div style={{ position: "absolute", left: -200, top: 500, width: 1480, height: 1400, background: `radial-gradient(closest-side, rgba(255,106,61,0.30), rgba(255,106,61,0))` }} />
      <div style={{ position: "absolute", left: 500, top: -300, width: 900, height: 800, background: `radial-gradient(closest-side, rgba(139,79,216,0.30), rgba(139,79,216,0))` }} />

      {/* lapisan HP dipotong di y 300 supaya zoom tidak menimpa pita kamera reaksi */}
      <div style={{ position: "absolute", inset: 0, clipPath: "inset(300px 0 0 0)" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shakeX}px, ${shakeY}px) scale(${scale})`, transformOrigin: `${origin.x}px ${origin.y}px` }}>
        <PhoneFrame>
          <Wallpaper />
          {/* utas: kolom rata bawah, slot baru mendorong pesan lama ke atas */}
          <div style={{ position: "absolute", left: 0, right: 0, top: CHAT_TOP, height: CHAT_BOTTOM - CHAT_TOP, overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "flex-end", paddingBottom: 18 }}>
            <div style={{ display: "flex", justifyContent: "center", padding: "10px 0 6px" }}>
              <div style={{ background: C.pill, color: C.pillInk, fontFamily: UI, fontWeight: 700, fontSize: 26, borderRadius: 20, padding: "4px 20px" }}>Hari ini</div>
            </div>
            {items}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0 }}>
            <StatusBar time={story.group.clock} />
            <Header
              title={rename.value && f >= rename.since ? prevTitle : story.group.title}
              newTitle={rename.value || undefined}
              rename={rename.value ? span(f, rename.since, rename.since + 14) : 0}
              status={status}
              statusHot={statusHot}
              members={others}
              f={f}
            />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: CHAT_BOTTOM }}>
            <InputBar text={inputText} chars={inputChars} typing={typing} sendPulse={sendPulse} f={f} />
            <Keyboard press={press} pressT={pressT} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: CHAT_BOTTOM + 10 }}>{sheet}</div>
        </PhoneFrame>
        {/* emoji burst dari titik fokus */}
        {fx
          .filter((e) => e.type.startsWith("burst:"))
          .map((e) => (
            <Burst key={e.key} emoji={e.type.slice(6) as EmojiName} t={f - e.frame} x={e.focus.x} y={e.focus.y} seed={e.key} />
          ))}
      </div>
      </div>

      {/* kilat merah */}
      {flash > 0 && <div style={{ position: "absolute", inset: 0, boxShadow: `inset 0 0 260px 40px rgba(229,56,59,${0.5 * flash})` }} />}

      <div style={{ position: "absolute", inset: 0, transform: `translate(${shakeX * 0.4}px, ${shakeY * 0.4}px)` }}>
        <ReaderCam look={me.look} mood={mood.value} moodSince={mood.since} caption={cap.value} capSince={cap.since} f={f} />
        {fx
          .filter((e) => e.type.startsWith("cam:"))
          .map((e) => (
            <RingBurst key={e.key} emoji={e.type.slice(4) as EmojiName} t={f - e.frame} x={54 + L.camSize / 2} y={L.camTop + L.camSize / 2} seed={e.key} />
          ))}
      </div>
    </AbsoluteFill>
  );
};

export type { Step, Member };
