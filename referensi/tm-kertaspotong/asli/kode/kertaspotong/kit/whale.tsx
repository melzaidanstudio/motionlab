/**
 * Paus besar (pola hewan utama): badan dari beberapa path, lapis sisi badan sebagai <Paper> sendiri,
 * mata terpisah (bisa digambar lagi DI ATAS vinyet supaya bersinar), sirip berengsel dengan finLift.
 * Koordinat lokal: kepala di kanan (+x), panjang ~ -540..380, tinggi ~ -120..110.
 */
import React from "react";
import { C } from "./palette";
import { Paper } from "./paper";

export const FIN_PATH = "M 168 44 C 140 112 90 170 -6 214 C -22 214 -22 202 -12 196 C 50 156 96 110 124 44 Z";
export const WhaleEye: React.FC<{ look: number; blink: number; glow?: number }> = ({ look, blink, glow = 0 }) => (
  <g transform="translate(262 -6)">
    {glow > 0 && <circle cx={0} cy={0} r={19} fill="#F6E7BE" opacity={0.3 * glow} />}
    <ellipse cx={0} cy={0} rx={13} ry={Math.max(0.6, 13 * (1 - blink * 0.95))} fill="#F4F1E6" />
    {blink < 0.6 && <circle cx={3 + look * 1.5} cy={-3 - look * 4} r={6.5} fill="#1F3A44" />}
    {blink < 0.6 && <circle cx={5 + look * 1.5} cy={-6 - look * 4} r={2.2} fill="#FFFFFF" />}
    <path d={`M -16 ${-12 + blink * 8} C -6 ${-20 + blink * 14} 8 ${-20 + blink * 14} 18 ${-12 + blink * 8}`} stroke="#2C5462" strokeWidth={3.5} fill="none" strokeLinecap="round" />
  </g>
);

export const Whale: React.FC<{ f: number; look: number; blink: number; id: string; finLift?: number; scar?: number; mouth?: number }> = ({
  f,
  look,
  blink,
  id,
  finLift = 0,
  scar = 0,
  mouth = 0,
}) => {
  const fluke = Math.sin(f * 0.055) * 9;
  const fin = Math.sin(f * 0.05 + 1) * 8 + 4;
  return (
    <g>
      <g transform={`rotate(${fluke.toFixed(2)} -300 0)`}>
        <path d="M -290 -24 C -340 -26 -380 -14 -412 -5 L -412 7 C -380 16 -340 28 -290 24 Z" fill={C.whale} />
        <path d="M -405 0 C -430 -34 -478 -84 -540 -104 C -522 -64 -498 -26 -476 -2 C -498 24 -522 66 -540 108 C -478 86 -432 36 -405 0 Z" fill={C.whale} />
      </g>
      <g transform={`rotate(${(-fin * 0.6).toFixed(2)} 140 46)`}>
        <path d="M 150 40 C 120 100 70 150 -10 186 C 30 140 80 96 110 40 Z" fill="#3A6372" />
      </g>
      <path
        d="M -300 -20 C -200 -66 -110 -104 0 -104 C 140 -104 282 -90 370 -32 C 388 -18 380 2 354 24 C 290 80 180 108 60 104 C -60 100 -200 62 -300 22 Z"
        fill={C.whale}
      />
      <path d="M -170 -72 C -150 -96 -128 -110 -104 -118 C -112 -100 -112 -88 -106 -82 Z" fill={C.whale} />
      <Paper id={`${id}-flank`} seed={41} rough={4} shadow={5} shadowOp={0.25} edge={0.25} region={{ x: -560, y: -200, w: 1000, h: 400 }}>
        <path d="M -280 4 C -180 -20 -60 -46 80 -50 C 200 -54 300 -40 352 -14 C 360 0 356 12 344 22 C 220 40 40 60 -120 52 C -200 46 -250 30 -280 4 Z" fill="#527D8C" />
      </Paper>
      <path d="M 354 24 C 290 80 180 108 60 104 C -40 101 -130 82 -190 60 C -60 66 120 54 252 32 C 300 24 330 18 354 24 Z" fill={C.whaleBelly} />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M ${330 - i * 6} ${30 + i * 9} C ${240} ${56 + i * 11} ${120} ${70 + i * 9} ${-120 + i * 20} ${70 + i * 4}`} stroke="#A9C6C8" strokeWidth={3} fill="none" />
      ))}
      <path d={`M 372 -8 C 330 ${14 + mouth * 10} 280 ${26 + mouth * 8} 214 24`} stroke="#2C5462" strokeWidth={4} fill="none" strokeLinecap="round" />
      {[
        [300, -58, 7],
        [322, -44, 5],
        [270, -70, 5],
        [338, -26, 4],
        [-40, -70, 4],
        [20, -84, 5],
      ].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#9FC0C6" />
      ))}
      <WhaleEye look={look} blink={blink} />
      <g transform={`rotate(${(fin + finLift).toFixed(2)} 150 50)`}>
        <Paper id={`${id}-fin`} seed={42} rough={3} shadow={7} shadowOp={0.32} region={{ x: -100, y: -40, w: 340, h: 320 }}>
          <path d={FIN_PATH} fill={C.whaleFin} />
          <path d="M 150 60 C 126 112 86 158 20 192" stroke="#A3C3CA" strokeWidth={3} fill="none" />
          {scar > 0 && (
            <g opacity={scar}>
              <clipPath id={`${id}-finclip`}>
                <path d={FIN_PATH} />
              </clipPath>
              <g clipPath={`url(#${id}-finclip)`}>
                {/* bekas jaring: kisi miring pucat */}
                {Array.from({ length: 9 }).map((_, i) => (
                  <path key={`a${i}`} d={`M ${-20 + i * 22} 90 L ${60 + i * 22} 220`} stroke="#E8F1EE" strokeWidth={4} strokeLinecap="round" />
                ))}
                {Array.from({ length: 9 }).map((_, i) => (
                  <path key={`b${i}`} d={`M ${20 + i * 22} 90 L ${-60 + i * 22} 220`} stroke="#E8F1EE" strokeWidth={4} strokeLinecap="round" />
                ))}
              </g>
            </g>
          )}
        </Paper>
      </g>
    </g>
  );
};
