/**
 * PILOT (9 detik, tanpa VO): pola paling sederhana gaya ini. SATU poster (CityPoster) + judul tetap (TitleLine)
 * + dua caption kata demi kata (Caption). Beat 1 (0-135): Bulan mendekat dan membesar. Beat 2 (135-270): malam
 * makin terang, pasang naik. Bagus untuk disalin sebagai titik awal cerita 1 poster.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { lerp, ramp } from "../../../core/ease";
import { CityPoster } from "../kit/kota";
import { CREAM, GOLD, SANS } from "../kit/palette";
import { Caption, TitleLine } from "../kit/text";

export const PILOT_FRAMES = 270;

export const PilotBulan: React.FC = () => {
  const f = useCurrentFrame();
  // Bulan sudah bergerak di frame 0
  const near = interpolate(f, [0, 200], [0, 1], { extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.25, 0.4, 1) });
  const bright = ramp(f, 120, 210);
  const tide = ramp(f, 140, 230);
  const push = interpolate(f, [0, PILOT_FRAMES], [0, 1]);
  const mr = lerp(290, 430, near);
  const my = lerp(1040, 930, near);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1A0D24" }}>
      <CityPoster f={f} mr={mr} my={my} bright={bright} dark={0} push={push} flare={0} waterTop={lerp(1268, 1238, tide)} tide={tide} />

      <div style={{ position: "absolute", left: 0, right: 0, top: 282, transform: `scale(${1 + push * 0.025})` }}>
        <TitleLine text="GIMANA KALAU BULAN" size={58} f={f} delay={0} grad={CREAM} weight={700} spacing={0.12} />
        <div style={{ height: 14 }} />
        <TitleLine text="DUA KALI" size={142} f={f} delay={5} grad={GOLD} weight={700} spacing={0.06} />
        <TitleLine text="LEBIH DEKAT?" size={104} f={f} delay={10} grad={GOLD} weight={700} spacing={0.05} />
      </div>

      <Caption lines={["Bulan akan tampak", "dua kali lebih besar"]} f={f} from={34} to={132} />
      <Caption lines={["Malam jauh lebih terang,", "pasang laut makin tinggi."]} f={f} from={146} to={PILOT_FRAMES + 20} />

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 236,
          textAlign: "center",
          fontFamily: SANS,
          fontWeight: 600,
          fontSize: 20,
          letterSpacing: "0.5em",
          color: "#F3DDC8",
          opacity: 0.7 * ramp(f, 20, 50),
          textShadow: "0 2px 8px rgba(20,0,20,0.9)",
        }}
      >
        TYPEMOTION
      </div>
    </AbsoluteFill>
  );
};
