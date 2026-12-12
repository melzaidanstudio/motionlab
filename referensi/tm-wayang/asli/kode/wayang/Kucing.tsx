/**
 * Kucing oranye sebagai wayang kewan: profil, belang = sayatan tatahan yang tembus cahaya,
 * empat kaki bersendi di pangkal, ekor bersendi, satu gapit dari perut.
 * Lokal: (0,0) = tanah di bawah tengah badan, menghadap kanan (+x). face=-1 membalik ke kiri.
 */
import React from "react";
import { BANDS, Gapit, Part, PAL, Rivet, mstr, chain, T, S, R, Mat, ap, Pt } from "./kit";

export type CatPose = {
  x: number;
  y: number;
  face: 1 | -1;
  s: number;
  /** badan miring (derajat, dalam arah hadap) */
  rot: number;
  /** 0..1 kaki terentang saat melompat */
  stretch: number;
  /** 0..1 menekuk (ancang-ancang / mendarat) */
  crouch: number;
  /** sudut kepala (negatif = mendongak) */
  head: number;
  /** 0 terbuka, 1 terpejam */
  eye: number;
  tail: number;
};

export const NECK = { x: 54, y: -80 };

const circ = (x: number, y: number, r: number) => `M${x - r},${y} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 `;

/** matriks badan kucing di dunia */
export const catMat = (p: CatPose): Mat => chain(T(p.x, p.y), S(p.face * p.s, p.s), T(0, p.crouch * 14), R(p.rot));
/** matriks kepala kucing di dunia */
export const catHeadMat = (p: CatPose): Mat => chain(catMat(p), T(NECK.x, NECK.y), R(p.head));
/** titik ubun-ubun kucing di dunia (tempat telapak tangan bertumpu) */
export const catCrown = (p: CatPose): Pt => ap(catHeadMat(p), 26, -44);

const BODY = "M-74,-62 C-64,-94 20,-100 52,-86 C68,-78 74,-60 66,-46 C40,-36 -40,-34 -66,-40 C-78,-44 -80,-54 -74,-62 Z";
const HEAD =
  "M-8,-8 C-12,-28 0,-44 16,-46 L18,-66 L33,-48 C38,-48 43,-47 47,-44 L57,-62 L60,-38 C68,-30 70,-16 64,-8 C58,0 44,4 28,4 C10,4 -4,0 -8,-8 Z";
const FRONT_LEG = "M-9,-6 C-10,14 -8,30 -6,44 C-6,50 -2,53 6,53 L14,53 C18,53 18,47 13,45 L6,44 C6,30 8,14 9,-6 Z";
const BACK_LEG = "M-17,-10 C-22,10 -14,22 -9,30 C-11,38 -11,44 -9,50 L10,53 C15,53 15,47 10,45 L4,44 C4,36 6,28 11,20 C17,10 17,-2 13,-12 Z";
const TAIL = "M0,-6 C-20,-12 -40,-26 -46,-56 C-48,-70 -38,-78 -32,-72 C-28,-66 -34,-54 -30,-42 C-24,-26 -10,-14 4,6 Z";

const Leg: React.FC<{ name: string; d: string; x: number; y: number; a: number; dark?: boolean }> = ({ name, d, x, y, a, dark }) => (
  <g transform={`translate(${x},${y}) rotate(${a})`}>
    <Part
      name={name}
      d={d}
      fill={dark ? "#a4511c" : PAL.catOrange}
      bands={dark ? ["#d8742a", "#8a3e12"] : BANDS.orange}
      bandW={1.6}
      perfs={[{ d: "M-4,6 L-2,34", k: "slit", w: 2.4, len: 4, gap: 5 }]}
    />
  </g>
);

export const Kucing: React.FC<{ p: CatPose }> = ({ p }) => {
  const fl = -72 * p.stretch + 18 * p.crouch;
  const bl = 58 * p.stretch - 26 * p.crouch;
  const eo = 1 - p.eye;
  const m = catMat(p);
  return (
    <g>
      <Gapit top={ap(m, -6, -78)} bottom={{ x: p.x + 30 * p.face, y: p.y + 900 }} w={7} />
      <g transform={mstr(m)}>
        {/* kaki jauh (lebih gelap, di belakang badan) */}
        <Leg name="cfl2" d={FRONT_LEG} x={44} y={-52} a={fl * 0.8 + 8} dark />
        <Leg name="cbl2" d={BACK_LEG} x={-40} y={-54} a={bl * 0.8 - 6} dark />
        <g transform={`translate(-70,-60) rotate(${p.tail})`}>
          <Part
            name="ctail"
            d={TAIL}
            fill={PAL.catOrange}
            bands={BANDS.orange}
            bandW={1.6}
            perfs={[
              { d: "M-14,-20 L-8,-12", k: "line", w: 3.4 },
              { d: "M-30,-36 L-22,-32", k: "line", w: 3.4 },
              { d: "M-42,-54 L-34,-54", k: "line", w: 3.4 },
            ]}
          />
        </g>
        <Part
          name="cbody"
          d={BODY}
          fill={PAL.catOrange}
          bands={BANDS.orange}
          bandW={2}
          perfs={[
            { d: "M-48,-90 C-44,-74 -46,-60 -52,-48", k: "line", w: 4.4 },
            { d: "M-28,-94 C-24,-78 -26,-62 -30,-50", k: "line", w: 4.4 },
            { d: "M-8,-95 C-4,-80 -6,-66 -10,-54", k: "line", w: 4.4 },
            { d: "M12,-93 C16,-80 14,-68 10,-58", k: "line", w: 4.2 },
            { d: "M32,-88 C36,-78 34,-70 30,-62", k: "line", w: 3.8 },
            { d: "M-60,-46 C-30,-40 20,-40 56,-48", k: "dot", w: 3.4, gap: 9 },
          ]}
          over={<path d="M-50,-42 C-20,-37 20,-37 56,-46" fill="none" stroke="#f6dcae" strokeWidth={6} opacity={0.75} />}
        />
        <Leg name="cfl" d={FRONT_LEG} x={36} y={-50} a={fl} />
        <Leg name="cbl" d={BACK_LEG} x={-48} y={-52} a={bl} />
        <Rivet x={36} y={-50} r={3.4} />
        <Rivet x={-48} y={-52} r={3.4} />
        <g transform={`translate(${NECK.x},${NECK.y}) rotate(${p.head})`}>
          <Part
            name="chead"
            d={HEAD}
            fill={PAL.catOrange}
            bands={BANDS.orange}
            bandW={1.8}
            perfs={[
              { d: "M14,-36 L18,-28", k: "line", w: 3 },
              { d: "M24,-40 L26,-30", k: "line", w: 3 },
              { d: "M2,-26 L10,-22", k: "line", w: 3 },
            ]}
            holes={circ(22, -55, 2.2) + circ(51, -48, 2)}
            over={
              <g>
                <path d="M44,-6 C52,-4 60,-6 64,-10 C62,-2 52,2 42,1 Z" fill="#f6dcae" />
                {/* mata */}
                <g opacity={eo}>
                  <path d={`M34,-26 C38,${-26 - 6 * eo} 46,${-26 - 6 * eo} 50,-25 C46,${-25 + 4 * eo} 38,${-25 + 4 * eo} 34,-26 Z`} fill="#9be0a0" stroke="#1c0f08" strokeWidth={2} />
                  <ellipse cx={43} cy={-26} rx={1.6} ry={3.6 * eo + 0.3} fill="#1c0f08" />
                </g>
                <path d="M34,-25 C38,-21 46,-21 50,-25" fill="none" stroke="#1c0f08" strokeWidth={2.6} strokeLinecap="round" opacity={p.eye} />
                <path d="M62,-16 L66,-14 L62,-11 Z" fill="#c4505a" stroke="#1c0f08" strokeWidth={1.2} />
                <path d="M63,-10 C62,-6 58,-5 56,-6 M63,-10 C64,-6 67,-5 69,-6" fill="none" stroke="#1c0f08" strokeWidth={1.4} />
              </g>
            }
          />
          {/* kumis: helai tipis di luar siluet */}
          <path d="M60,-11 L88,-15 M60,-9 L90,-8 M60,-7 L86,-1" stroke="#1c0f08" strokeWidth={1.3} opacity={0.75} />
          <Rivet x={0} y={0} r={3.4} />
        </g>
      </g>
    </g>
  );
};
