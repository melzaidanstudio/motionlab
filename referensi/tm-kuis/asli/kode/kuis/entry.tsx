import React from "react";
import { AbsoluteFill, Composition, Still, registerRoot } from "remotion";
import { Pengetahuan, PENGETAHUAN_FRAMES, QUESTIONS } from "./stories/pengetahuan";
import { AnswerTile, Bubble, C, Host, LAYOUT, LETTERS, QuestionCard, ScoreBar, ShowSign, Stage, TimerRing } from "./kit";

/** Sampul 4:5: soal 1 di tengah timer (belum dijawab), host berpikir, ubin A-D. Dipotong dari panggung 1080x1920. */
const Sampul: React.FC = () => {
  const f = 50;
  const q = QUESTIONS[0];
  return (
    <AbsoluteFill style={{ backgroundColor: C.stageTop, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: "translateY(-150px)" }}>
        <Stage frame={f} mood="tense" moodT={8} urgency={0.35} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: "translateY(-146px) scale(0.97)", transformOrigin: "540px 820px" }}>
        <ShowSign frame={f} />
        <ScoreBar frame={f} current={0} total={3} fillAt={[9999, 9999, 9999]} />
        <Host frame={f} keys={[{ at: 0, pose: "think" }]} x={LAYOUT.host.x} feetY={LAYOUT.host.feetY} scale={LAYOUT.host.scale} />
        <QuestionCard frame={f} enter={1} exit={0} label="SOAL 1" text={q.q} />
        {q.options.map((o, i) => (
          <AnswerTile key={i} frame={f} index={i} letter={LETTERS[i]} text={o} t={100} enterAt={0} state="idle" sinceReveal={-1} exit={0} />
        ))}
        <TimerRing frame={f} progress={0.36} secondsLeft={2} appear={1} gone={0} sinceStart={40} />
        <Bubble frame={f} since={20} thought text="Kamu tahu?" />
      </div>
    </AbsoluteFill>
  );
};

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={Pengetahuan} durationInFrames={PENGETAHUAN_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={Sampul} width={1080} height={1350} />
  </>
);

registerRoot(Root);
