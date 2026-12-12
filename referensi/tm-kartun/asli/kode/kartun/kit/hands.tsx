import React from "react";
import { C } from "./palette";
import { Stroke } from "./rig";
import { Blob, capsule, Piece, rrect } from "./shapes";

/**
 * Pose tangan. Ruang lokal: pergelangan di (0,0), tangan memanjang ke +y (searah lengan bawah),
 * sisi ibu jari = +x (depan tokoh). Ukuran telapak ~30 satuan.
 *
 * - fist    kepalan (tos, memegang setang dari samping)
 * - grip    menggenggam batang yang menembus layar di (0,20): kepalan dengan lubang
 * - open    telapak terbuka santai
 * - spread  jari mengembang (kaget, melambai)
 * - point   telunjuk lurus (menunjuk, "sst")
 * - pinch   ibu jari + telunjuk menjepit tepi benda (kaca helm, gagang kacamata)
 */
export type HandPose = "fist" | "grip" | "open" | "spread" | "point" | "pinch";

const S = (d: string): Piece => ({ d, fill: C.skin, shade: C.skinShade, rim: C.skinRim, shadeW: 6 });

export const Hand: React.FC<{ pose: HandPose }> = ({ pose }) => {
  switch (pose) {
    case "fist":
    case "grip":
      return (
        <Blob pieces={[S(rrect(-16, -2, 32, 33, 13)), S(capsule(14, 8, 8, 24, 7, 6))]}>
          <Stroke d="M-8 22 Q-6 27 -2 22 M-1 24 Q2 29 6 23" w={2.6} />
          {pose === "grip" ? <Stroke d="M-12 12 Q0 9 12 12" w={2.6} /> : null}
        </Blob>
      );
    case "point":
      return (
        <Blob pieces={[S(rrect(-15, -2, 30, 30, 12)), S(capsule(8, 18, 9, 58, 6.5, 6)), S(capsule(14, 6, 10, 22, 6.5, 6))]}>
          <Stroke d="M-8 22 Q-5 27 -1 22" w={2.6} />
        </Blob>
      );
    case "pinch":
      return (
        <Blob pieces={[S(rrect(-15, -2, 30, 28, 12)), S(capsule(6, 18, 10, 44, 6, 5.5)), S(capsule(14, 6, 16, 38, 6, 5.5))]}>
          <Stroke d="M-8 20 Q-5 25 -1 20" w={2.6} />
        </Blob>
      );
    case "spread":
      return (
        <Blob
          pieces={[
            S(rrect(-16, -2, 32, 30, 13)),
            S(capsule(-11, 20, -18, 50, 6, 5.5)),
            S(capsule(-3, 22, -4, 56, 6, 5.5)),
            S(capsule(5, 22, 9, 55, 6, 5.5)),
            S(capsule(12, 18, 20, 46, 5.5, 5)),
            S(capsule(15, 6, 30, 16, 6.5, 6)),
          ]}
        />
      );
    case "open":
    default:
      return (
        <Blob pieces={[S(rrect(-15, -2, 30, 32, 12)), S(rrect(-14, 18, 26, 30, 11)), S(capsule(14, 6, 22, 24, 6.5, 6))]}>
          <Stroke d="M-5 34 L-5 44 M3 34 L3 45" w={2.4} opacity={0.7} />
        </Blob>
      );
  }
};
