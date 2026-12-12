import React from "react";
import { AbsoluteFill, Composition, Still, registerRoot } from "remotion";
import { Backdrop } from "./kit/Backdrop";
import { Cloth } from "./kit/Cloth";
import { ToolHand } from "./kit/Hand";
import { buildMotif, tipAt } from "./kit/motif";
import { CLOTH, FPS, H, W } from "./kit/palette";
import { Title } from "./kit/Title";
import { BATIK_FRAMES, TahapBatik } from "./stories/tahapBatik";

/** Sampul 4:5: kain separuh dicelup, canting sedang menggores malam. */
const SM = buildMotif({ w: CLOTH.w, h: CLOTH.h, seed: "tb" });
const Sampul: React.FC = () => {
  const p = 0.8;
  const tip = tipAt(SM, p - 0.002);
  return (
    <AbsoluteFill style={{ backgroundColor: "#3B1E0D" }}>
      <svg width={1080} height={1350} viewBox="0 0 1080 1350">
        <Backdrop idp="sbd" w={1080} h={1350} />
        <g transform={`translate(${CLOTH.x + 75} 525) scale(0.8)`}>
          <defs>
            <clipPath id="sc-a">
              <polygon points={`-40,-40 ${CLOTH.w * 0.78},-40 ${CLOTH.w * 0.18},${CLOTH.h + 40} -40,${CLOTH.h + 40}`} />
            </clipPath>
            <clipPath id="sc-b">
              <polygon points={`${CLOTH.w * 0.78},-40 ${CLOTH.w + 60},-40 ${CLOTH.w + 60},${CLOTH.h + 60} ${CLOTH.w * 0.18},${CLOTH.h + 60}`} />
            </clipPath>
          </defs>
          <g clipPath="url(#sc-b)">
            <Cloth m={SM} s={{ pencil: 1, pencilAlpha: 1, wax: p, waxTint: 1, flood1: 9999, flood2: 9999, crackle: 0, ripple: 8, wet: 0 }} frame={40} idp="skb" />
          </g>
          <g clipPath="url(#sc-a)">
            <Cloth m={SM} s={{ pencil: 0, pencilAlpha: 0, wax: 1, waxTint: 0, flood1: -80, flood2: -60, crackle: 1, ripple: 8, wet: 0 }} frame={40} idp="ska" />
          </g>
          <line x1={CLOTH.w * 0.78} y1={-10} x2={CLOTH.w * 0.18} y2={CLOTH.h + 10} stroke="#F4EAD3" strokeWidth={5} strokeDasharray="2 10" strokeLinecap="round" />
          <ToolHand tool="canting" x={tip[0]} y={tip[1]} angle={34} steam={1} frame={30} />
        </g>
      </svg>
      <Title t={200} out={9999} term="Membatik" desc="4 tahap dari kain *polos jadi *batik tulis." y={250} size={120} descSize={58} />
    </AbsoluteFill>
  );
};

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={TahapBatik} durationInFrames={BATIK_FRAMES} fps={FPS} width={W} height={H} />
    <Still id="Sampul" component={Sampul} width={1080} height={1350} />
  </>
);

registerRoot(Root);
