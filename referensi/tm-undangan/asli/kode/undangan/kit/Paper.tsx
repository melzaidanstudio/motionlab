import React, { useMemo } from "react";
import { rnd } from "./motion";
import { useTheme } from "./theme";

const svgUri = (svg: string): string => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Ubin butir katun: noise halus + relief cahaya miring, tanpa sambungan (stitchTiles). */
const GRAIN = svgUri(
  `<svg xmlns='http://www.w3.org/2000/svg' width='360' height='360'>` +
    `<filter id='g' x='0' y='0' width='100%' height='100%'>` +
    `<feTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='3' seed='7' stitchTiles='stitch' result='n'/>` +
    `<feDiffuseLighting in='n' surfaceScale='1.6' lighting-color='#fff' result='l'><feDistantLight azimuth='225' elevation='58'/></feDiffuseLighting>` +
    `<feColorMatrix in='l' type='matrix' values='0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.22  -0.9 0 0 0 0.92'/>` +
    `</filter><rect width='360' height='360' filter='url(#g)'/></svg>`,
);

/** Ubin serat kapas: garis lengkung pendek acak yang tetap (seed). */
const FIBERS = (() => {
  let paths = "";
  for (let i = 0; i < 46; i++) {
    const x = rnd(`fx${i}`) * 420;
    const y = rnd(`fy${i}`) * 420;
    const a = rnd(`fa${i}`) * Math.PI * 2;
    const len = 10 + rnd(`fl${i}`) * 26;
    const bx = x + Math.cos(a) * len;
    const by = y + Math.sin(a) * len;
    const cx = (x + bx) / 2 + (rnd(`fc${i}`) - 0.5) * 14;
    const cy = (y + by) / 2 + (rnd(`fd${i}`) - 0.5) * 14;
    const o = (0.07 + rnd(`fo${i}`) * 0.1).toFixed(2);
    paths += `<path d='M${x.toFixed(1)} ${y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}' stroke='rgba(110,92,60,${o})' stroke-width='0.9' fill='none'/>`;
  }
  return svgUri(`<svg xmlns='http://www.w3.org/2000/svg' width='420' height='420'>${paths}</svg>`);
})();

/** Gaya latar kertas katun untuk div mana pun (warna diambil dari tema). */
export const usePaperStyle = (base?: string): React.CSSProperties => {
  const { c } = useTheme();
  const col = base ?? c.paper;
  return {
    backgroundColor: col,
    backgroundImage: `${FIBERS}, ${GRAIN}, radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.55), rgba(255,255,255,0) 60%)`,
    backgroundSize: "420px 420px, 360px 360px, 100% 100%",
  };
};

/** Tepi kertas sobek halus (deckle) sebagai clip-path polygon. */
export const deckle = (w: number, h: number, seed: string, step = 13, amp = 4.5, edges: "all" | "sides" = "all"): string => {
  const pts: string[] = [];
  const j = (k: string): number => (rnd(`${seed}${k}`) * 0.75 + rnd(`${seed}${k}b`) * 0.25) * amp;
  const top = edges === "all";
  for (let x = 0; x <= w; x += step) pts.push(`${x}px ${top ? j(`t${x}`) : 0}px`);
  for (let y = 0; y <= h; y += step) pts.push(`${w - j(`r${y}`)}px ${y}px`);
  for (let x = w; x >= 0; x -= step) pts.push(`${x}px ${h - (top ? j(`b${x}`) : 0)}px`);
  for (let y = h; y >= 0; y -= step) pts.push(`${j(`l${y}`)}px ${y}px`);
  return `polygon(${pts.join(",")})`;
};

/**
 * Kartu kertas katun dengan tepi deckle, bayangan lembut, dan bingkai foil tipis ganda.
 * Isi diletakkan absolut dalam koordinat kartu (px).
 */
export const Card: React.FC<{
  width: number;
  height: number;
  seed?: string;
  frame?: boolean;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ width, height, seed = "card", frame = true, children, style }) => {
  const { c } = useTheme();
  const paper = usePaperStyle();
  const clip = useMemo(() => deckle(width, height, seed), [width, height, seed]);
  const foil = `linear-gradient(180deg, ${c.gold[1]}, ${c.gold[2]} 30%, ${c.gold[3]} 60%, ${c.gold[1]})`;
  return (
    <div style={{ position: "absolute", width, height, ...style }}>
      {/* bayangan: dua lapis, kontak tajam + jatuh lembut */}
      <div style={{ position: "absolute", inset: 6, borderRadius: 4, boxShadow: `0 4px 8px rgba(0,0,0,0.28), 0 30px 60px rgba(0,0,0,0.35)` }} />
      <div style={{ position: "absolute", inset: 0, clipPath: clip, ...paper }}>
        {frame ? (
          <>
            <div style={{ position: "absolute", inset: 34, border: "3px solid transparent", borderImage: `${foil} 1` }} />
            <div style={{ position: "absolute", inset: 46, border: "1.2px solid transparent", borderImage: `${foil} 1`, opacity: 0.8 }} />
          </>
        ) : null}
        {children}
      </div>
    </div>
  );
};
