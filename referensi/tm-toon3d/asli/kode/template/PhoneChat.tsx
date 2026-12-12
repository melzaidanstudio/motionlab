import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLOR, FONT } from "./theme";

export type ChatMessage = {
  readonly at: number;
  readonly from: "me" | "them";
  readonly text: string;
};

type Props = {
  readonly contact: string;
  readonly clock: string;
  readonly battery: string;
  readonly messages: ChatMessage[];
};

/** Frames a new bubble takes to push the others up. */
const ARRIVE = 9;
/** Seconds after your message before the dots start, when a reply is coming. */
const TYPING_AFTER = 1;
/** The phone's lower edge stays put, clear of the caption. Its top sits below the eyes in the room behind it. */
export const PHONE_BOTTOM = 1260;
const PHONE_HEIGHT = 600;
/** Night mode: the room is lit by one lamp, so the screen does not outshine it. */
const SCREEN = "#221D3A";
const SCREEN_TEXT = "#D9D2E6";
const THEIR_BUBBLE = "#C9B083";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = { ...clamp, easing: Easing.inOut(Easing.sin) };

/**
 * Grows a row from nothing to its full height, so the list above eases upward.
 * The row's content is not clipped: it rises from under the bottom of the screen.
 */
const Row: React.FC<{ readonly size: number; readonly mine: boolean; readonly children: React.ReactNode }> = ({
  size,
  mine,
  children,
}) => (
  <div style={{ display: "grid", gridTemplateRows: `${size}fr`, alignSelf: mine ? "flex-end" : "flex-start" }}>
    <div style={{ minHeight: 0 }}>{children}</div>
  </div>
);

/** A single tick, drawn so it can never read as two. It stays single in this episode. */
const Tick: React.FC = () => (
  <svg width={56} height={56} viewBox="0 0 46 46" style={{ marginLeft: 12, verticalAlign: "-10px" }}>
    <path
      d="M6 25 L18 37 L40 10"
      fill="none"
      stroke={COLOR.paper}
      strokeWidth={7}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Bubble: React.FC<{ readonly message: ChatMessage }> = ({ message }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = message.at * fps;
  const mine = message.from === "me";

  if (frame < start) return null;

  return (
    <Row size={interpolate(frame, [start, start + ARRIVE], [0, 1], ease)} mine={mine}>
      <div
        style={{
          maxWidth: 730,
          padding: "10px 26px 8px",
          borderRadius: 30,
          background: mine ? "#C93E29" : THEIR_BUBBLE,
          color: mine ? COLOR.paper : COLOR.ink,
          fontFamily: FONT.body,
          fontWeight: 800,
          fontSize: 64,
          lineHeight: 1.12,
          opacity: interpolate(frame, [start, start + 3], [0, 1], clamp),
        }}
      >
        {message.text}
        {mine ? <Tick /> : null}
      </div>
    </Row>
  );
};

/** Three dots in the slot the reply will take. They step, one lit at a time. */
const Typing: React.FC<{ readonly from: number; readonly until: number }> = ({ from, until }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = from * fps;
  const end = until * fps;

  if (frame < start || frame >= end + ARRIVE) return null;

  const size =
    interpolate(frame, [start, start + ARRIVE], [0, 1], ease) -
    interpolate(frame, [end, end + ARRIVE], [0, 1], ease);
  const lit = Math.floor((frame - start) / 6) % 3;

  return (
    <Row size={size} mine={false}>
      <div
        style={{
          display: "flex",
          gap: 14,
          padding: "26px 30px",
          borderRadius: 30,
          background: THEIR_BUBBLE,
          opacity: interpolate(frame, [end, end + 2], [1, 0], clamp),
        }}
      >
        {[0, 1, 2].map((dot) => (
          <div
            key={dot}
            style={{ width: 24, height: 24, borderRadius: 12, background: COLOR.ink, opacity: dot === lit ? 1 : 0.35 }}
          />
        ))}
      </div>
    </Row>
  );
};

/**
 * A paper-coloured chat screen inside a cut-out phone. The phone itself never
 * moves here: every push comes from the shot that holds it.
 */
export const PhoneChat: React.FC<Props> = ({ contact, clock, battery, messages }) => {
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: PHONE_BOTTOM - PHONE_HEIGHT }}>
      <div style={{ width: 860, height: PHONE_HEIGHT, padding: 16, borderRadius: 54, background: COLOR.ink }}>
        <div
          style={{
            height: "100%",
            borderRadius: 40,
            background: SCREEN,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "18px 36px 4px",
              fontFamily: FONT.body,
              fontWeight: 600,
              fontSize: 30,
              color: SCREEN_TEXT,
            }}
          >
            <span>{clock}</span>
            <span style={{ color: COLOR.ember }}>{battery}</span>
          </div>
          <div
            style={{
              padding: "4px 36px 14px",
              fontFamily: FONT.display,
              fontSize: 54,
              color: SCREEN_TEXT,
              borderBottom: "3px solid #4A4366",
            }}
          >
            {contact}
          </div>
          <div
            style={{
              flex: 1,
              minHeight: 0,
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              gap: 12,
              padding: "12px 26px 26px",
            }}
          >
            {messages.map((m, i) => {
              const before = messages[i - 1];
              const replying = before?.from === "me" && m.from === "them";
              return (
                <div key={m.text} style={{ display: "contents" }}>
                  {replying ? <Typing from={before.at + TYPING_AFTER} until={m.at} /> : null}
                  <Bubble message={m} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
