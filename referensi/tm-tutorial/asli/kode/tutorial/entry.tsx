import React from "react";
import { AbsoluteFill, Composition, Still, registerRoot } from "remotion";
import { Invoice, INVOICE_FRAMES } from "./stories/invoice";
import { C, HEAD, StepBadge } from "./kit";

/**
 * Sampul 4:5: laptop dari frame langkah 2 (sorotan, dropdown, callout, kursor, tuts),
 * dengan judul sampul menggantikan baris kepala video.
 */
const SAMPUL_FRAME = 242;
const Sampul: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.desk, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: -212, width: 1080, height: 1920 }}>
      <Invoice at={SAMPUL_FRAME} />
    </div>
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1080,
        height: 304,
        background: C.desk,
        display: "flex",
        alignItems: "center",
        gap: 30,
        padding: "0 40px",
        boxSizing: "border-box",
      }}
    >
      <StepBadge n={4} size={150} />
      <div>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 64, color: C.text, lineHeight: 1.05 }}>Cara bikin invoice</div>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 86, color: C.marker, lineHeight: 1.05, letterSpacing: -1 }}>4 langkah aja</div>
      </div>
    </div>
  </AbsoluteFill>
);

const Root: React.FC = () => (
  <>
    <Composition id="Contoh" component={Invoice} durationInFrames={INVOICE_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Sampul" component={Sampul} width={1080} height={1350} />
  </>
);

registerRoot(Root);
