/**
 * Satu shot = satu lembar gambar. Kamera kecil ber-easing (dorong/geser), transisi "hapus lalu gambar":
 * shot lama memudar dan shot baru muncul bertahap on twos, seperti gambar lama dihapus dan yang baru ditebalkan.
 * Kertas dan gigi kertas TIDAK ikut kamera (kertasnya diam, gambarnya yang berubah).
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { beatOpacity, stepped } from "../../../core/ease";
import { MarkDefs } from "./marks";

export type Cam = readonly [scale: number, x: number, y: number];

type ShotProps = {
  from: number;
  to: number;
  fade?: number;
  first?: boolean;
  last?: boolean;
  /** kamera awal dan akhir: skala, geser x, geser y */
  cam?: readonly [Cam, Cam];
  /** kapan kamera mulai/selesai bergerak (relatif shot); default seluruh shot */
  camSpan?: readonly [number, number];
  children: (t: number) => React.ReactNode;
};

export const Shot: React.FC<ShotProps> = ({ from, to, fade = 14, first = false, last = false, cam = [[1, 0, 0], [1, 0, 0]], camSpan, children }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= to) return null;
  const t = frame - from;
  const op = beatOpacity(stepped(frame, 2), from, to, fade, first, last);
  const [c0, c1] = cam;
  const span = camSpan ?? [0, to - from];
  const k = interpolate(t, span, [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const s = c0[0] + (c1[0] - c0[0]) * k;
  const x = c0[1] + (c1[1] - c0[1]) * k;
  const y = c0[2] + (c1[2] - c0[2]) * k;
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <MarkDefs />
        {/* gigi kertas nada tengah: di luar kamera, jadi kertas diam saat gambar bergerak */}
        <g filter="url(#toothMid)">
          <g transform={`translate(${540 + x} ${960 + y}) scale(${s}) translate(-540 -960)`}>{children(t)}</g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
