/**
 * Film uji gaya Piksel 16-bit (adegan Bu Sari, komposisi "Gaya").
 * Alur per frame: adegan -> buffer nomor warna 180x320 -> larut dither antar-beat -> kotak dialog ->
 * palet sesuai jam (palette swap) -> diperbesar 6x tanpa haluskan ke kanvas 1080x1920.
 */
import { useCurrentFrame } from "remotion";
import { BEATS, COVER_FRAME } from "../../../core/scenario";
import { C, PAL } from "./palette";
import { Pix } from "../kit/pix";
import { drawBuka, drawDatang, drawTuang, lightAt } from "./scenes";
import { composeShots, type Shot } from "../kit/transitions";
import { dialogBox, ICON_CUP, type Ui } from "../kit/dialog";
import { PixelFrame, type FrameOut } from "../kit/canvas";

const DRAW = [drawBuka, drawTuang, drawDatang];
const FADE = 12;

const SHOTS: Shot[] = BEATS.map((b, i) => ({ from: b.from, to: b.to, draw: DRAW[i], enter: { kind: "dissolve" } }));
const UI: Ui = { bg: C.UIBG, bg2: C.UIBG2, border: C.UIBD, text: C.UITX, shadow: C.UISH, accent: C.UIRED };
const CAPTIONS = BEATS.map((b) => ({ from: b.from === 0 ? 6 : b.from + FADE / 2, text: b.caption }));

const bufA = new Pix(undefined, undefined, PAL);
const bufB = new Pix(undefined, undefined, PAL);
const out = new Pix(undefined, undefined, PAL);

const render = (frame: number, withDialog: boolean): FrameOut => {
  const { bright } = composeShots(out, bufA, bufB, frame, SHOTS);
  if (withDialog) dialogBox(out, frame, { ui: UI, captions: CAPTIONS, icon: ICON_CUP });
  return { buf: out, pal: PAL.at(lightAt(frame), bright) };
};
const renderFull = (f: number) => render(f, true);

export const Film: React.FC = () => <PixelFrame frame={useCurrentFrame()} render={renderFull} />;

/** Sampul 4:5 adegan uji: potongan 180x225 dari frame terbaik (tawa + elus kucing). */
export const SampulGaya: React.FC = () => <PixelFrame frame={COVER_FRAME} render={renderFull} rowFrom={58} rows={225} />;
