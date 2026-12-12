/**
 * QuizShow: sutradara satu video kuis. Terima array soal, hasilkan seluruh acara:
 * intro (kartu tantangan + ubin tertutup), tiap soal (kartu berputar masuk, ubin masuk, timer 3 detik,
 * jawaban dibuka dengan semburan), lalu kartu akhir "Berapa skor kamu?" + ringkasan + ajakan komentar.
 * Host, mood panggung, penonton, dan kamera otomatis mengikuti jadwal dari `quizTimeline`.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { C, LAYOUT } from "./tokens";
import { Mood, Stage } from "./Stage";
import { Host, HostKey } from "./Host";
import { QuestionCard } from "./QuestionCard";
import { AnswerTile, tileBox } from "./AnswerTile";
import { TimerRing } from "./TimerRing";
import { AnswerBadge, Burst, NoteRibbon, RaysBehind } from "./Reveal";
import { ScoreBar, ShowSign } from "./ScoreBar";
import { Bubble } from "./Bubble";
import { CommentCTA, EndCard, Recap } from "./EndCard";
import { BEAT, LETTERS, Question, questionState, quizTimeline } from "./quiz";

export type QuizShowProps = {
  questions: Question[];
  /** Kartu pembuka (hook). */
  introLabel?: string;
  introText?: string;
  introBubble?: string;
  endTitle?: string;
  endLine1?: string;
  endLine2?: string;
  intro?: number;
  endLen?: number;
};

/** Daftar pose host otomatis dari jadwal kuis. */
export const hostKeysFor = (count: number, intro = 30, endLen = 84): HostKey[] => {
  const tl = quizTimeline(count, intro, endLen);
  const keys: HostKey[] = [{ at: 0, pose: "wave" }];
  tl.starts.forEach((s) => {
    const revealAt = BEAT.timerStart + BEAT.timerLen;
    keys.push({ at: s - 4, pose: "present" });
    keys.push({ at: s + BEAT.timerStart + 2, pose: "think" });
    keys.push({ at: s + BEAT.timerStart + 60, pose: "nervous" });
    keys.push({ at: s + revealAt, pose: "pointDown" });
    keys.push({ at: s + revealAt + 14, pose: "cheer" });
  });
  keys.push({ at: tl.endAt + 8, pose: "pointRight" });
  keys.push({ at: tl.endAt + 52, pose: "cheer" });
  return keys;
};

export const QuizShow: React.FC<QuizShowProps> = ({
  questions,
  introLabel = "TANTANGAN",
  introText = "3 soal, 3 detik. Bisa jawab semua?",
  introBubble = "Siap?!",
  endTitle,
  endLine1,
  endLine2,
  intro = 30,
  endLen = 84,
}) => {
  const frame = useCurrentFrame();
  const tl = quizTimeline(questions.length, intro, endLen);
  const qi = tl.starts.findIndex((s) => frame >= s && frame < s + tl.L);
  const q = qi >= 0 ? questions[qi] : null;
  const st = qi >= 0 ? questionState(frame - tl.starts[qi]) : null;
  const t = qi >= 0 ? frame - tl.starts[qi] : 0;
  const inEnd = frame >= tl.endAt;
  const endT = frame - tl.endAt;

  // mood panggung
  let mood: Mood = "idle";
  let moodT = frame;
  let urgency = 0;
  let cheer = 0;
  let burstAt = { x: 540, y: 1200 };
  if (st && q) {
    const tb = tileBox(q.answer);
    burstAt = { x: tb.x + tb.w / 2, y: tb.y + tb.h / 2 };
    if (st.phase === "think") {
      mood = "tense";
      moodT = t - BEAT.timerStart;
      urgency = st.timer;
    } else if (st.phase === "reveal" || st.phase === "out") {
      mood = "correct";
      moodT = st.sinceReveal;
      cheer = interpolate(st.sinceReveal, [0, 5, 30, 46], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    }
  }
  if (inEnd) {
    mood = "party";
    cheer = interpolate(endT, [40, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  }

  // kamera: dorong pelan saat timer berjalan, hentak kecil saat jawaban dibuka, kembali halus
  let camS = 1;
  let camX = 0;
  let camY = 0;
  if (st && q) {
    const push = st.phase === "think" ? Easing.inOut(Easing.quad)(st.timer) : 0;
    const back = st.phase === "reveal" || st.phase === "out" ? interpolate(st.sinceReveal, [0, 4, 30], [1, 1.25, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }) : 0;
    camS = 1 + 0.035 * push + 0.03 * back;
    const tb = tileBox(q.answer);
    camX = (540 - (tb.x + tb.w / 2)) * 0.04 * back;
    camY = (900 - (tb.y + tb.h / 2)) * 0.04 * back;
  }

  const hostKeys = hostKeysFor(questions.length, intro, endLen);
  const fillAt = tl.starts.map((s) => s + BEAT.timerStart + BEAT.timerLen + 6);
  const current = inEnd ? questions.length : qi;

  // intro: kartu tantangan sudah setengah berputar di frame 0 supaya langsung bergerak
  const introEnter = interpolate(frame, [-8, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.3)) });
  const introExit = interpolate(frame, [intro - 10, intro], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });

  return (
    <AbsoluteFill style={{ backgroundColor: C.stageTop, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${camX}px, ${camY}px) scale(${camS})`, transformOrigin: "540px 960px" }}>
        <Stage frame={frame} mood={mood} moodT={moodT} urgency={urgency} burstAt={burstAt} cheer={cheer} />
        <ShowSign frame={frame} />
        <ScoreBar frame={frame} current={frame < intro ? -1 : current} total={questions.length} fillAt={fillAt} />
        <Host frame={frame} keys={hostKeys} x={LAYOUT.host.x} feetY={LAYOUT.host.feetY} scale={LAYOUT.host.scale} />

        {/* intro */}
        {frame < intro && (
          <>
            <QuestionCard frame={frame} enter={introEnter} exit={introExit} label={introLabel} text={introText} fontSize={72} />
            {LETTERS.map((L, i) => (
              <AnswerTile key={L} frame={frame} index={i} letter={L} text="?" t={frame + 12} enterAt={i * 3} state="idle" sinceReveal={-1} exit={introExit} />
            ))}
            <Bubble frame={frame} since={frame - 2} out={frame - (intro - 6)} text={introBubble} />
          </>
        )}

        {/* soal */}
        {q && st && (
          <>
            <QuestionCard
              frame={frame}
              enter={st.enter}
              exit={st.exit}
              label={`SOAL ${qi + 1}`}
              text={q.q}
              lights={st.phase === "reveal" || st.phase === "out" ? "gold" : st.phase === "think" && st.timer > 0.67 ? "alarm" : "chase"}
            />
            {(() => {
              const tb = tileBox(q.answer);
              return <RaysBehind frame={frame} since={st.sinceReveal} x={tb.x + tb.w / 2} y={tb.y + tb.h / 2} w={tb.w} h={tb.h} />;
            })()}
            {q.options.map((opt, i) => (
              <AnswerTile
                key={i}
                frame={frame}
                index={i}
                letter={LETTERS[i]}
                text={opt}
                t={t}
                enterAt={4 + i * 4}
                state={i === q.answer ? "correct" : "wrong"}
                sinceReveal={st.sinceReveal}
                exit={st.exit}
              />
            ))}
            <TimerRing
              frame={frame}
              progress={st.timer}
              secondsLeft={st.secondsLeft}
              appear={interpolate(t, [BEAT.timerStart - 10, BEAT.timerStart], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
              gone={interpolate(st.sinceReveal, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
              sinceStart={t - BEAT.timerStart}
            />
            <AnswerBadge frame={frame} since={st.sinceReveal} letter={LETTERS[q.answer]} gone={st.exit} />
            <NoteRibbon since={st.sinceReveal} text={q.note ?? ""} gone={st.exit} />
            <Bubble
              frame={frame}
              since={t - BEAT.timerStart - 6}
              out={st.sinceReveal}
              thought
              text={st.timer > 0.67 ? "Cepat!" : q.hostThink ?? "Hmm..."}
            />
            <Bubble frame={frame} since={st.sinceReveal - 12} out={t - st.outAt} text={q.hostCheer ?? "Benar!"} x={LAYOUT.bubble.x + 40} y={LAYOUT.bubble.y + 70} w={260} />
            <Burst frame={frame} since={st.sinceReveal} x={tileBox(q.answer).x + tileBox(q.answer).w / 2} y={tileBox(q.answer).y + tileBox(q.answer).h / 2} />
          </>
        )}

        {/* akhir */}
        {inEnd && (
          <>
            <EndCard frame={frame} t={endT} total={questions.length} title={endTitle} />
            <Recap frame={frame} t={endT} questions={questions} />
            <CommentCTA frame={frame} t={endT} line1={endLine1} line2={endLine2} />
          </>
        )}

      </AbsoluteFill>
    </AbsoluteFill>
  );
};
