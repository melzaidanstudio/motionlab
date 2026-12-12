import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { CAPTION, COLOR, FONT } from "./theme";

/** A spoken word, at seconds on the clock of the Caption that shows it. Empty text clears the screen. */
export type CaptionWord = { readonly text: string; readonly at: number };

/** Words that lean on their neighbour, so one card can carry both. */
export type CaptionJoin = { readonly trailing?: readonly string[]; readonly leading?: readonly string[] };

type Style = {
  /** Words that join the card before or after them. Default Indonesian function words. */
  readonly join?: CaptionJoin;
  /** Flat green with a wide stroke: the word box plus 16 px, for checking text never covers a figure. */
  readonly mask?: boolean;
};

type Props = Style &
  (
  | {
      /** Every word of the film, from timing.CAPTION_WORDS. Mount once, outside any Sequence. */
      readonly words: readonly CaptionWord[];
    }
  | {
      /** Stopgap with no word timing: one word per card, evenly spaced. */
      readonly text: string;
      readonly durationInFrames: number;
    }
  );

/** Frames a card appears before its word. */
const LEAD = 3;
const MAX_CHARACTERS = 16;
const MAX_SYLLABLES = 4;
/** A leading word only joins if its noun follows this soon, so the noun does not land early. */
const JOIN_GAP = 0.25;

/** These lean on the word before them. */
const TRAILING = ["ini", "itu"];
/** These lean on the word after them. */
const LEADING = ["di", "ke", "dari", "yang"];

const closed = (text: string) => /[.,?!]$/.test(text);
const bare = (text: string) => text.toLowerCase().replace(/[.,?!]/g, "");
const syllables = (text: string) => (text.match(/ai|au|oi|[aiueo]/gi) ?? []).length;
const fits = (a: string, b: string) => {
  const joined = `${a} ${b}`;
  return joined.length <= MAX_CHARACTERS && syllables(joined) <= MAX_SYLLABLES;
};

/** One word per card, except a function word that fits with its noun. Never across punctuation. */
const joinWords = (words: readonly CaptionWord[], join: CaptionJoin) => {
  const after = new Set(join.trailing ?? TRAILING);
  const before = new Set(join.leading ?? LEADING);
  const trailing: CaptionWord[] = [];
  for (const word of words) {
    const last = trailing[trailing.length - 1];
    if (last && !closed(last.text) && after.has(bare(word.text)) && fits(last.text, word.text)) {
      trailing[trailing.length - 1] = { text: `${last.text} ${word.text}`, at: last.at };
    } else {
      trailing.push(word);
    }
  }

  const cards: CaptionWord[] = [];
  for (let i = 0; i < trailing.length; i++) {
    const word = trailing[i];
    const next = trailing[i + 1];
    const joins =
      next &&
      before.has(bare(word.text)) &&
      !closed(word.text) &&
      next.at - word.at <= JOIN_GAP &&
      fits(word.text, next.text);
    cards.push(joins ? { text: `${word.text} ${next.text}`, at: word.at } : word);
    if (joins) i++;
  }
  return cards;
};

type Card = { readonly text: string; readonly from: number };

/** Each card starts just before its word and stays until the next one replaces it. */
const cardsOf = (words: readonly CaptionWord[], fps: number, join: CaptionJoin): Card[] =>
  joinWords(words, join).map((card, i) => ({
    text: card.text,
    from: i === 0 ? 0 : Math.round(card.at * fps) - LEAD,
  }));

const evenCards = (text: string, durationInFrames: number): Card[] => {
  const words = text.replace(/\*/g, "").split(" ");
  return words.map((word, i) => ({ text: word, from: Math.round((i * durationInFrames) / words.length) }));
};

/**
 * White words on one fixed baseline. A card swaps in a single frame, with no fade,
 * scale or slide. SVG text so the baseline is exact whatever the font's metrics.
 */
export const Caption: React.FC<Props> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cards = "words" in props ? cardsOf(props.words, fps, props.join ?? {}) : evenCards(props.text, props.durationInFrames);
  const mask = props.mask === true;

  let shown = "";
  for (const card of cards) {
    if (card.from > frame) break;
    shown = card.text;
  }
  if (!shown) return null;

  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <text
          x={540}
          y={1376}
          textAnchor="middle"
          fill={mask ? "#00FF00" : CAPTION.fill}
          stroke={mask ? "#00FF00" : COLOR.ink}
          strokeWidth={mask ? 32 : CAPTION.stroke}
          strokeLinejoin="round"
          paintOrder="stroke fill"
          style={{
            fontFamily: FONT.body,
            fontWeight: CAPTION.weight,
            fontSize: CAPTION.size,
            filter: mask ? undefined : "drop-shadow(0 3px 5px rgba(0, 0, 0, 0.35))",
          }}
        >
          {shown}
        </text>
      </svg>
    </AbsoluteFill>
  );
};
