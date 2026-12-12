/**
 * PILOT (3,7 dtk): Matahari goyah lalu lenyap, cincin kejut, Bulet di Bumi kecil kaget. Mengunci tampilan gaya.
 * Dipakai ulang sebagai adegan pembuka cerita contoh (HookScene).
 */
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { lerp, ramp } from "../../../core/ease";
import { Burst, Earth, Glow, LightPacket, Planet, ShockRing, Sun } from "../kit/bodies";
import { BODY } from "../kit/palette";
import { Bulet, autoBlink } from "../kit/bulet";
import { Stage, cam, shake } from "../kit/camera";
import { SpaceBg } from "../kit/space";
import { BigText, Brand, w } from "../kit/text";

export const PILOT_FRAMES = 110;
export const POP = 16; // frame Matahari lenyap (±0,5 dtk)

export const SUN_AT: [number, number] = [600, 1040];
export const EARTH_AT: [number, number] = [270, 1660];

export const HookScene: React.FC<{ f: number }> = ({ f }) => {
  const z = lerp(1.0, 1.1, ramp(f, 0, 110, Easing.linear));
  const collapse = ramp(f, POP - 10, POP, Easing.in(Easing.cubic));
  const wob = (1 - ramp(f, POP - 4, POP)) * Math.sin(f * 0.9) * 0.06 * (0.7 + 0.3 * ramp(f, 0, POP - 10));
  const sunR = f < POP ? 215 * (1 + wob) * lerp(1, 0.08, collapse) : 0;
  const after = ramp(f, POP, POP + 40, Easing.out(Easing.cubic));
  const sh = f >= POP && f < POP + 14 ? shake(f, 10 * (1 - (f - POP) / 14)) : "";
  const scared = f >= POP + 3;
  const jump = scared ? Math.sin(Math.min(1, (f - POP - 3) / 10) * Math.PI) : 0;
  return (
    <Stage>
      <g transform={`${sh} ${cam([540, 1000], z, [540, 1000])}`}>
        <SpaceBg f={f} drift={f * 0.6} warm={1 - after} glowAt={SUN_AT} />
        <Planet f={f} x={150 - f * 0.3} y={820} r={46} c={BODY.lila} ring id="hk-pl" lightAng={-0.3} />
        <Planet f={f} x={930} y={1560 + f * 0.2} r={30} c={BODY.mint} id="hk-pl2" lightAng={-2.4} />
        {/* inti putih sebelum meletus */}
        {f < POP && <Glow x={SUN_AT[0]} y={SUN_AT[1]} r={260 + 140 * collapse} kind="white" o={0.3 + 0.7 * collapse} />}
        <Sun f={f * 3} x={SUN_AT[0]} y={SUN_AT[1]} r={sunR} glow={1 + collapse} />
        {/* kilat + cincin kejut */}
        {f >= POP && f < POP + 20 && <Glow x={SUN_AT[0]} y={SUN_AT[1]} r={lerp(500, 900, ramp(f, POP, POP + 20))} kind="white" o={1 - ramp(f, POP, POP + 20)} />}
        <ShockRing x={SUN_AT[0]} y={SUN_AT[1]} t={ramp(f, POP, POP + 34, Easing.out(Easing.quad))} r1={1100} />
        <ShockRing x={SUN_AT[0]} y={SUN_AT[1]} t={ramp(f, POP + 6, POP + 46, Easing.out(Easing.quad))} r1={800} color="#FF9FC8" w={14} />
        <Burst x={SUN_AT[0]} y={SUN_AT[1]} t={ramp(f, POP, POP + 30)} n={18} dist={430} />
        {/* bekas tempat Matahari: lingkaran putus-putus */}
        {f >= POP + 10 && (
          <circle cx={SUN_AT[0]} cy={SUN_AT[1]} r={215} fill="none" stroke="#FFE7A8" strokeWidth={6} strokeDasharray="6 22" strokeLinecap="round" opacity={0.55 * ramp(f, POP + 10, POP + 26)} transform={`rotate(${f * 0.4} ${SUN_AT[0]} ${SUN_AT[1]})`} />
        )}
        {/* cahaya terakhir masih dalam perjalanan ke Bumi */}
        <LightPacket f={f} a={[SUN_AT[0] - 180, SUN_AT[1] + 130]} b={[EARTH_AT[0] + 60, EARTH_AT[1] - 120]} t={lerp(0.25, 0.75, ramp(f, 0, 110, Easing.linear))} />
        <Earth f={f} x={EARTH_AT[0]} y={EARTH_AT[1]} r={150} lightAng={Math.atan2(SUN_AT[1] - EARTH_AT[1], SUN_AT[0] - EARTH_AT[0])} id="hook" />
        <Bulet
          f={f}
          x={EARTH_AT[0] + 8}
          y={EARTH_AT[1] - 146 - jump * 50}
          s={0.8}
          color="persik"
          mood={f >= POP + 45 ? "bingung" : scared ? "kaget" : "senang"}
          armL={f >= POP + 45 ? 60 : scared ? 150 : 30}
          armR={scared ? 150 : 120 + Math.sin(f * 0.5) * 30}
          look={f >= POP + 45 ? [Math.sin(f * 0.15), -0.4] : [0.8, -0.6]}
          blink={scared ? 0 : autoBlink(f)}
          squash={scared ? lerp(0.6, 0, ramp(f, POP + 3, POP + 12)) - jump * 0.3 : 0}
          id="hook"
        />
      </g>
    </Stage>
  );
};

export const PilotKosmik: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0B0A2E" }}>
      <HookScene f={f} />
      <BigText f={f} from={0} to={PILOT_FRAMES + 1} size={126} words={w("Gimana kalau *Matahari* *hilang?*", [-10, -10, -10, -10])} />
      <Brand />
    </AbsoluteFill>
  );
};
