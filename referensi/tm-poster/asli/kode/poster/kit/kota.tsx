/**
 * Set siap pakai: KOTA MALAM + benda langit raksasa + monumen (poster pembuka cerita contoh).
 * Lapisan paralaks (k): langit 0.3, garis cahaya 0.5, Bulan 0.7, kota jauh 0.9, kota dekat + air 1.1, taman + monumen 1.4.
 * Tombol cerita: mr/mx/my (Bulan), bright (malam terang), dark (malam pekat), push (dorong kamera 0..1), flare (kilat),
 * flood (banjir 0..1) + floodY, wall (dinding air 0..1), foam (buih menutup layar), shake (getar px),
 * waterTop/tide (atur air pantai sendiri), hero (ganti Bulan dengan elemen lain, mis. <Sun>).
 * Pola latar baru: salin file ini, ganti lapisan, pertahankan urutan k dan <Frame>.
 */
import React from "react";
import { lerp } from "../../../core/ease";
import { CloudBands, Stars, Streaks } from "./atmosphere";
import { Moon } from "./celestial";
import { Bushes, City, FAR, GROUND, Monument, NEAR, Plaza } from "./city";
import { Frame, camT } from "./frame";
import { H, W, hash, skyOf } from "./palette";
import { Flood, Water, WaveWall } from "./water";

export const CityPoster: React.FC<{
  f: number; mr: number; my: number; mx?: number; bright: number; dark: number; push: number; flare: number;
  flood?: number; floodY?: number; wall?: number; foam?: number; shake?: number;
  waterTop?: number; tide?: number; hero?: React.ReactNode;
}> = ({
  f,
  mr,
  my,
  mx = 540,
  bright,
  dark,
  push,
  flare,
  flood = 0,
  floodY,
  wall = 0,
  foam = 0,
  shake = 0,
  waterTop,
  tide,
  hero,
}) => {
  const cam = (k: number, dy: number) => `translate(${Math.sin(f * 2.3) * shake * k} ${Math.cos(f * 2.9) * shake * 0.6 * k}) ${camT(push, k, dy)}`;
  return (
    <Frame f={f} sky={skyOf(bright, dark)} wash={bright}>
      <g transform={cam(0.3, 10)}>
        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
        <Stars f={f} o={0.9 - 0.7 * bright + 0.3 * dark} />
        <ellipse cx={540} cy={1180} rx={900} ry={300} fill="#FFB37A" opacity={(0.35 + 0.35 * bright) * (1 - 0.7 * dark)} filter="url(#b40)" />
      </g>
      <g transform={cam(0.5, 14)}>
        <Streaks f={f} o={(0.75 + 0.25 * bright) * (1 - 0.75 * dark)} />
      </g>
      <g transform={cam(0.7, 8)}>
        {hero ?? <Moon f={f} cx={mx} cy={my} r={mr} bright={bright} />}
        <CloudBands f={f} y0={760} o={0.32 * (1 - dark)} />
      </g>
      <g transform={cam(0.9, 4)}>
        <City f={f} data={FAR} near={false} lit={0.7 + 0.3 * bright} />
        <rect x={-100} y={900} width={W + 200} height={GROUND - 880} fill="url(#haze)" opacity={1 - 0.6 * dark} />
      </g>
      <g transform={cam(1.1, 0)}>
        <City f={f} data={NEAR} near lit={0.75 + 0.25 * bright} />
        <rect x={-100} y={1150} width={W + 200} height={130} fill="#F2A08C" opacity={0.18 * (1 - dark)} filter="url(#b18)" />
        <Water f={f} top={waterTop ?? 1258 - 46 * flood} tide={tide ?? 0.3 + 0.7 * flood} mr={mr} />
        <WaveWall f={f} h={wall * 760} base={1330} />
      </g>
      <g transform={cam(1.4, -6)}>
        <Bushes y={1395} seed={3} fill="#2A1730" rim="#6A4262" />
        <Bushes y={1440} seed={41} fill="#170C1D" rim="#4A2C47" />
        <rect x={-100} y={1455} width={W + 200} height={600} fill="url(#ground)" />
        {Array.from({ length: 9 }, (_, i) => {
          const x = 60 + i * 120 + (hash(i * 6.1) - 0.5) * 40;
          if (Math.abs(x - 540) < 70) return null;
          return <circle key={i} cx={x} cy={1452 + hash(i) * 10} r={16} fill="url(#glow)" opacity={0.8} />;
        })}
        <Plaza f={f} lamp={0.85 + 0.15 * bright} />
        <Monument f={f} glow={0.75 + 0.35 * bright} />
        {flood > 0 && <Flood f={f} y={floodY ?? lerp(1700, 1470, flood)} mr={mr} hit={flood} />}
        {foam > 0.01 && <rect x={-200} y={1180} width={W + 400} height={800} fill='#FFF4F8' opacity={0.8 * foam} filter='url(#b40)' />}
      </g>
      {/* darkening for the twist */}
      <rect width={W} height={H} fill="#0A0418" opacity={0.28 * dark} />
      <rect width={W} height={H} fill="#FFF0D8" opacity={flare} style={{ mixBlendMode: "screen" }} />
    </Frame>
  );
};
