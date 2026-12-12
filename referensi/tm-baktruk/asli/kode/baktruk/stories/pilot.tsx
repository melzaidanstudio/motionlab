/**
 * Pilot "Lukisan Bak Truk": the painted tailgate of an Indonesian truck comes alive.
 * Sign-painter look: flat enamel colours, thick black outlines, light brush highlights, hand-lettered slogans
 * with outline + drop shadow, striped/diamond borders, paint grain over wood planks. All SVG, all code.
 * Shot A (0-150): close on the tailgate; the truck brakes (lights flash, jolt), the painted tiger lifts its
 * shades, winks and gives a thumbs up. Shot B (150-270): the camera pulls back to the whole truck on a dusk road.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ramp } from "../../../core/ease";
import { Border } from "../kit/frame";
import { Letter } from "../kit/lettering";
import { Defs } from "../kit/paint";
import { C, LILITA, OUT, SCRIPT } from "../kit/palette";
import { Road } from "../kit/scenes";

export const PILOT_FRAMES = 270;

/* ------------------------------------------------------------------ the painted tiger */

const Tiger: React.FC<{ f: number }> = ({ f }) => {
  const lift = ramp(f, 26, 40, Easing.out(Easing.back(1.6))); // shades go up on the forehead
  const wink = f > 62 && f < 78 ? 1 : 0;
  const grin = ramp(f, 44, 56);
  const thumb = ramp(f, 92, 106, Easing.out(Easing.back(1.8)));
  const bob = Math.sin(f / 9) * 4;
  const tilt = Math.sin(f / 23) * 2.5 + (wink ? -4 : 0);
  return (
    <g transform={`translate(540 1040) rotate(${tilt}) translate(0 ${bob})`} filter="url(#brush)">
      {/* scarf */}
      <path d="M-150 150 Q0 230 150 150 L170 205 Q0 290 -170 205 Z" fill={C.red} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
      <path d="M90 200 L150 330 L80 310 Z" fill={C.red2} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
      {/* ears */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${s * 120} -150 Q${s * 175} -250 ${s * 205} -120 Z`} fill={C.orange} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
          <path d={`M${s * 138} -150 Q${s * 172} -210 ${s * 188} -132 Z`} fill={C.cream} />
        </g>
      ))}
      {/* head */}
      <path d="M-215 -10 Q-225 -190 0 -205 Q225 -190 215 -10 Q205 165 0 185 Q-205 165 -215 -10 Z" fill={C.orange} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
      <clipPath id="headClip"><path d="M-215 -10 Q-225 -190 0 -205 Q225 -190 215 -10 Q205 165 0 185 Q-205 165 -215 -10 Z" /></clipPath>
      <g clipPath="url(#headClip)">
        <path d="M60 -230 Q260 -60 120 230 L300 230 L300 -230 Z" fill="#C45E14" />
        <path d="M-230 120 Q0 230 230 120 L230 240 L-230 240 Z" fill="#C45E14" opacity={0.7} />
      </g>
      <path d="M-215 -10 Q-225 -190 0 -205 Q225 -190 215 -10 Q205 165 0 185 Q-205 165 -215 -10 Z" fill="none" stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
      {/* sign-painter highlight strokes */}
      <path d="M-160 -120 Q-120 -175 -40 -182" fill="none" stroke={C.orangeHi} strokeWidth={14} strokeLinecap="round" />
      <path d="M150 -60 Q175 -10 165 40" fill="none" stroke={C.orangeHi} strokeWidth={10} strokeLinecap="round" />
      {/* stripes */}
      {[
        "M-30 -200 Q-20 -160 -38 -130",
        "M30 -200 Q20 -160 38 -130",
        "M0 -205 L0 -150",
        "M-212 -40 Q-170 -45 -150 -20",
        "M-208 20 Q-165 10 -150 30",
        "M212 -40 Q170 -45 150 -20",
        "M208 20 Q165 10 150 30",
      ].map((d, i) => (
        <path key={i} d={d} fill="none" stroke={C.ink} strokeWidth={16} strokeLinecap="round" />
      ))}
      {/* muzzle */}
      <ellipse cx={0} cy={80} rx={130} ry={88} fill={C.cream} stroke={C.ink} strokeWidth={OUT} />
      {/* eyes */}
      {[-1, 1].map((s) => {
        const closed = s === 1 && wink;
        return (
          <g key={s} transform={`translate(${s * 82} -40)`}>
            {closed ? (
              <path d="M-38 6 Q0 -22 38 6" fill="none" stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
            ) : (
              <>
                <ellipse rx={40} ry={44} fill="#fff" stroke={C.ink} strokeWidth={OUT} />
                <circle cx={s * -6 + Math.sin(f / 30) * 5} cy={6} r={19} fill={C.ink} />
                <circle cx={s * -12} cy={-6} r={7} fill="#fff" />
              </>
            )}
          </g>
        );
      })}
      {/* nose + mouth */}
      <path d="M-34 24 Q0 6 34 24 Q18 58 0 60 Q-18 58 -34 24 Z" fill={C.ink} />
      <path d={`M-${70 + 20 * grin} 92 Q0 ${130 + 40 * grin} ${70 + 20 * grin} 92`} fill={grin > 0.3 ? C.red2 : "none"} stroke={C.ink} strokeWidth={OUT} strokeLinecap="round" strokeLinejoin="round" />
      {grin > 0.3 ? <path d={`M-${40 + 10 * grin} 104 L${40 + 10 * grin} 104 L${30 + 8 * grin} 118 L-${30 + 8 * grin} 118 Z`} fill="#fff" /> : null}
      {/* whisker dots */}
      {[-1, 1].map((s) => [0, 1, 2].map((k) => <circle key={`${s}${k}`} cx={s * (62 + k * 22)} cy={64 + (k % 2) * 16} r={6} fill={C.ink} />))}
      {/* sunglasses: on the eyes, then pushed up to the forehead */}
      <g transform={`translate(0 ${-40 - 112 * lift}) rotate(${-6 * lift})`}>
        <path d="M-150 -6 L150 -6" stroke={C.ink} strokeWidth={14} />
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 82} 0)`}>
            <rect x={-62} y={-38} width={124} height={78} rx={30} fill="#141A2E" stroke={C.ink} strokeWidth={OUT} />
            <path d="M-42 -22 L-10 -22" stroke="#9FD8FF" strokeWidth={9} strokeLinecap="round" opacity={0.9} />
          </g>
        ))}
      </g>
      {/* thumbs up paw */}
      <g transform={`translate(205 ${330 - 210 * thumb}) rotate(${-20 + 20 * thumb})`} opacity={thumb > 0.02 ? 1 : 0}>
        <rect x={-55} y={-40} width={110} height={100} rx={34} fill={C.orange} stroke={C.ink} strokeWidth={OUT} />
        <rect x={-20} y={-110} width={42} height={92} rx={20} fill={C.orange} stroke={C.ink} strokeWidth={OUT} />
        <path d="M-30 0 L30 0 M-30 26 L30 26" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      </g>
      {/* "TING" sparkle on the wink */}
      {wink ? (
        <g transform="translate(170 -120)">
          <path d="M0 -40 L10 -10 L40 0 L10 10 L0 40 L-10 10 L-40 0 L-10 -10 Z" fill={C.yellow} stroke={C.ink} strokeWidth={6} />
        </g>
      ) : null}
    </g>
  );
};


const Truck: React.FC<{ f: number }> = ({ f }) => {
  const brake = f < 20 ? 1 - ramp(f, 4, 20) : 0;
  const jolt = Math.sin(f * 1.7) * 14 * brake;
  const ride = Math.sin(f * 0.9) * 2.6 + Math.sin(f * 0.37) * 2;
  const lamp = f < 22 ? (Math.floor(f / 4) % 2 ? 1 : 0.55) : 0.5 + 0.08 * Math.sin(f / 5);
  const glint = ((f * 14) % 1400) - 200;
  return (
    <g transform={`translate(0 ${jolt + ride})`}>
      {/* cab roof peeking above */}
      <rect x={170} y={380} width={740} height={150} rx={40} fill={C.blue} stroke={C.ink} strokeWidth={OUT} />
      <rect x={210} y={410} width={660} height={22} rx={11} fill="#5E93E0" />
      {/* wooden tailgate */}
      <rect x={60} y={520} width={960} height={1010} rx={22} fill={C.wood} stroke={C.ink} strokeWidth={OUT} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <line key={i} x1={66} x2={1014} y1={520 + 126 * i + 126} y2={520 + 126 * i + 126} stroke="#5A3418" strokeWidth={5} />
      ))}
      {/* painted panel: a sign-painter landscape */}
      <clipPath id="panelClip"><rect x={120} y={700} width={840} height={700} rx={16} /></clipPath>
      <g clipPath="url(#panelClip)">
        {['#FF7A3A','#FF9440','#FFAE4A','#FFC75A','#FFDB7A'].map((c,i)=>(<rect key={c} x={120} y={700+i*70} width={840} height={72} fill={c} />))}
        <circle cx={820} cy={850} r={85} fill="#FFF0A8" stroke={C.ink} strokeWidth={7} />
        <circle cx={820} cy={850} r={112 + 8 * Math.sin(f / 10)} fill="none" stroke="#FFF0A8" strokeWidth={10} opacity={0.6} />
        <path d="M120 1080 L300 900 L420 1010 L560 860 L760 1050 L860 960 L960 1060 L960 1400 L120 1400 Z" fill="#5B3F8C" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        <path d="M300 900 L340 950 L290 960 Z M560 860 L600 910 L548 918 Z" fill="#B79AE0" />
        <path d="M120 1130 Q330 1060 540 1120 Q760 1180 960 1110 L960 1400 L120 1400 Z" fill={C.green} stroke={C.ink} strokeWidth={7} />
        {[0,1,2,3].map((k)=>(<path key={k} d={`M120 ${1170 + k * 55} Q330 ${1110 + k * 55} 540 ${1165 + k * 55} Q760 ${1225 + k * 55} 960 ${1150 + k * 55}`} fill="none" stroke={C.green2} strokeWidth={8} />))}
        {[[200,1180],[880,1170]].map(([x,y],i)=>(<g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(f / 14 + i) * 3})`}><path d="M0 0 Q6 -90 0 -170" stroke={C.ink} strokeWidth={14} fill="none" /><path d="M0 -170 Q-70 -190 -110 -140 M0 -170 Q70 -195 110 -140 M0 -170 Q-30 -230 -80 -230 M0 -170 Q35 -232 85 -228" stroke={C.green2} strokeWidth={22} fill="none" strokeLinecap="round" /></g>))}
      </g>
      <Border x={120} y={700} w={840} h={700} />
      <Tiger f={f} />
      {[540, 1430].map((y) => (<g key={y}>{[C.red, C.yellow, C.green].map((c, i) => (<rect key={c} x={66} y={y + i * 16} width={948} height={16} fill={c} />))}</g>))}
      {/* slogan on the top plank */}
      <Letter t="SABAR, BOS!" x={540} y={655} size={118} fill={C.yellow} outline={C.red2} wob={Math.sin(f / 7) * 2} />
      {/* script line under the painting */}
      <Letter t="jalan bareng, rejeki bareng" x={540} y={1490} size={58} fill={C.cream} outline={C.ink} shadow={C.red2} font={SCRIPT} rot={-2} />
      {/* bolts with a passing chrome glint */}
      {[[100, 560], [980, 560], [100, 1490], [980, 1490]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={18} fill="url(#chrome)" stroke={C.ink} strokeWidth={5} />
          <circle cx={x - 5} cy={y - 6} r={5} fill="#fff" opacity={Math.max(0, 1 - Math.abs(glint - x) / 120)} />
        </g>
      ))}
      {/* bumper, plate, lights, tyres */}
      <rect x={30} y={1540} width={1020} height={70} rx={14} fill="url(#chrome)" stroke={C.ink} strokeWidth={OUT} />
      <rect x={390} y={1555} width={300} height={44} rx={6} fill="#111" stroke={C.cream} strokeWidth={4} />
      <text x={540} y={1590} textAnchor="middle" style={{ fontFamily: LILITA }} fontSize={34} fill={C.cream} letterSpacing={4}>TM 33 GY</text>
      {[110, 970].map((x) => (
        <g key={x}>
          <circle cx={x} cy={1575} r={34} fill="url(#tail)" stroke={C.ink} strokeWidth={6} />
          <circle cx={x} cy={1575} r={95} fill="#FF3B2F" opacity={0.22 * lamp} />
        </g>
      ))}
      {[150, 930].map((x) => (
        <rect key={x} x={x - 80} y={1610} width={160} height={150} rx={30} fill="#18161A" stroke={C.ink} strokeWidth={OUT} />
      ))}
      {/* mud flaps with painted stars */}
      {[150, 930].map((x) => (
        <g key={`m${x}`}>
          <rect x={x - 70} y={1640} width={140} height={190} rx={10} fill={C.red} stroke={C.ink} strokeWidth={OUT} />
          <path d={`M${x} 1690 L${x + 14} 1725 L${x + 50} 1728 L${x + 22} 1750 L${x + 32} 1786 L${x} 1765 L${x - 32} 1786 L${x - 22} 1750 L${x - 50} 1728 L${x - 14} 1725 Z`} fill={C.yellow} stroke={C.ink} strokeWidth={5} />
        </g>
      ))}
      {/* paint grain over the whole truck */}
      <rect x={30} y={380} width={1020} height={1460} filter="url(#grain)" opacity={0.5} style={{ mixBlendMode: "multiply" }} />
    </g>
  );
};


export const BakTrukPilot: React.FC = () => {
  const f = useCurrentFrame();
  const pull = ramp(f, 150, 215, Easing.inOut(Easing.cubic));
  const s = interpolate(pull, [0, 1], [1.12, 0.52]);
  const cy = interpolate(pull, [0, 1], [1020, 1000]);
  return (
    <AbsoluteFill style={{ background: "#2B2A63" }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <Defs />
        <g transform={`translate(540 960) scale(${s}) translate(-540 ${-cy})`}>
          <Road dash={(f * 26) % 260} />
          <Truck f={f} />
        </g>
        
      </svg>
    </AbsoluteFill>
  );
};
