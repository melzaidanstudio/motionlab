/**
 * Kanvas piksel: buffer nomor warna 180x320 + palet -> diperbesar 6x tanpa haluskan ke 1080x1920.
 * `render(frame)` harus murni dari nomor frame (tanpa Math.random / jam).
 */
import { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { H, type Pix, SCALE, W } from "./pix";

export type FrameOut = { readonly buf: Pix; readonly pal: Uint32Array };

const blit = (canvas: HTMLCanvasElement, f: FrameOut, rowFrom: number, rows: number): void => {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { buf, pal } = f;
  const cw = W * SCALE;
  const img = ctx.createImageData(cw, rows * SCALE);
  const u32 = new Uint32Array(img.data.buffer);
  const row = new Uint32Array(cw);
  for (let y = 0; y < rows; y++) {
    const sy = y + rowFrom;
    for (let x = 0; x < W; x++) row.fill(pal[buf.b[sy * W + x]], x * SCALE, x * SCALE + SCALE);
    for (let k = 0; k < SCALE; k++) u32.set(row, (y * SCALE + k) * cw);
  }
  ctx.putImageData(img, 0, 0);
};

export const PixelCanvas: React.FC<{ frame: number; render: (frame: number) => FrameOut; rowFrom?: number; rows?: number }> = ({
  frame,
  render,
  rowFrom = 0,
  rows = H,
}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    if (ref.current) blit(ref.current, render(frame), rowFrom, rows);
  }, [frame, render, rowFrom, rows]);
  return <canvas ref={ref} width={W * SCALE} height={rows * SCALE} style={{ display: "block", imageRendering: "pixelated" }} />;
};

/** Bingkai penuh dengan latar gelap (dipakai komposisi film dan sampul). */
export const PixelFrame: React.FC<{ frame: number; render: (frame: number) => FrameOut; rowFrom?: number; rows?: number; bg?: string }> = ({
  bg = "#07060f",
  ...rest
}) => (
  <AbsoluteFill style={{ backgroundColor: bg }}>
    <PixelCanvas {...rest} />
  </AbsoluteFill>
);
