import beatsJson from "./beats.json";
import voiceJson from "./voice.json";
import wordsJson from "./words.json";
import type { CaptionWord } from "../template/Caption";

/**
 * NEW STORY: replace beats.json, voice.json, words.json and the W table at the bottom.
 * Everything else in this file stays.
 *
 * The three JSON files are the same shapes the voice scripts write:
 *   beats.json   [{ id, scene, voice, text, pause?, hold? }]   pause is seconds before the line
 *   voice.json   { id: seconds }                               how long each recorded line is
 *   words.json   { id: [[word, start, end], ...] }             seconds from the start of that line
 *
 * The starter's numbers here are typed by hand, because it ships with no voice. Each
 * line has voice "silent", so make-voice.mjs skips it and no credits can be spent on it.
 * A real line has "narrator" or another voice name there.
 *
 * The whole film is timed from these files. Retiming a line moves its shots, captions
 * and acting with it, as long as they are written against W rather than raw frames.
 */

export const STORY_ID = "starter";

export const FPS = 30;

/** Seconds on the film's clock for an absolute frame number. */
export const F = (n: number) => n / FPS;

/** Picture before the first line, and after the last one, in seconds. */
const LEAD = 0.15;
const TAIL = 0.75;
/** The gap before a line that does not set its own `pause`. */
const DEFAULT_PAUSE = 0.15;
/** The picture fades to black over this many frames at the very end. */
export const FADE_FRAMES = 14;

type Beat = {
  readonly id: string;
  readonly scene: string;
  readonly voice: string;
  readonly text: string;
  readonly pause?: number;
  /** Length of a line with no recording, in seconds. */
  readonly hold?: number;
};
type WordTimes = Readonly<Record<string, readonly (readonly (string | number)[])[]>>;

const words = wordsJson as WordTimes;
const voice = voiceJson as Readonly<Record<string, number>>;

/** Each line starts where the one before ended, plus its pause. from and to are seconds. */
export const BEATS = (beatsJson as readonly Beat[]).reduce<readonly (Beat & { readonly from: number; readonly to: number })[]>((done, beat, i) => {
  const length = voice[beat.id] ?? beat.hold;
  if (length === undefined) throw new Error(`Line ${beat.id} has no length in voice.json and no hold`);
  const from = i === 0 ? LEAD : (done[i - 1].to + (beat.pause ?? DEFAULT_PAUSE));
  return [...done, { ...beat, from, to: from + length }];
}, []);

export const TOTAL_FRAMES = Math.round((BEATS[BEATS.length - 1].to + TAIL) * FPS);

/** The first frame of the fade to black. */
export const FADE_FROM = TOTAL_FRAMES - FADE_FRAMES;

/** The absolute frame a word starts on. Throws if the line or the word is not there. */
const w = (id: string, index: number) => {
  const beat = BEATS.find((b) => b.id === id);
  const word = words[id]?.[index];
  if (!beat || !word) throw new Error(`No word ${index} on line ${id}`);
  return Math.round((beat.from + (word[1] as number)) * FPS);
};

/** Every spoken word, then an empty card so the caption clears before the picture fades. */
export const CAPTION_WORDS: readonly CaptionWord[] = [
  ...BEATS.flatMap((beat) => (words[beat.id] ?? []).map((word) => ({ text: word[0] as string, at: beat.from + (word[1] as number) }))),
  { text: "", at: F(FADE_FROM) },
];

/**
 * NEW STORY: one name per word something happens on. Shots, acting and lights use these
 * names and never a raw frame, so a re-recorded line cannot leave anything behind.
 */
export const W = {
  pagi: w("a01", 0),
  jalan: w("a01", 2),
  sepi: w("a01", 4),
  dia: w("a02", 0),
  melambai: w("a02", 1),
  kejauhan: w("a02", 3),
  siang: w("b01", 0),
  itu: w("b01", 1),
  jendela: w("b01", 2),
  terbuka: w("b01", 3),
  lebar: w("b01", 4),
  angin: w("b02", 0),
  masuk: w("b02", 1),
  mereka: w("b02", 2),
  tertawa: w("b02", 3),
  lepas: w("b02", 4),
  malam: w("b03", 0),
  ruangan: w("b03", 1),
  ini: w("b03", 2),
  gelap: w("b03", 3),
  total: w("b03", 4),
  hanya: w("b04", 0),
  satu: w("b04", 1),
  senter: w("b04", 2),
  yang: w("b04", 3),
  menyala: w("b04", 4),
};
