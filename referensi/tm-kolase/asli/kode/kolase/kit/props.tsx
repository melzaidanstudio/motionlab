import React from "react";
import { cutBlob, poly, type Pt, smoothPath, tornBlob } from "./geom";
import { lerp } from "./motion";
import { Riso, sid } from "./paper";
import { C } from "./palette";


/**
 * Benda-benda. Semua digambar di sekitar (0,0) dalam SVG milik sendiri (pakai di dalam <Place>)
 * atau sebagai <g> untuk dipegang tokoh (prop `asG`).
 */

/** Gelas bening (plastik mika) berisi air risograf biru. level 0..1, tilt = putaran gelas (derajat) supaya permukaan air tetap datar. */
export const GlassG: React.FC<{ level: number; tilt?: number; id: string }> = ({ level, tilt = 0, id }) => {
  const k = sid(id);
  const shape = poly([[-46, -82], [46, -82], [36, 82], [-36, 82]]);
  const wy = lerp(80, -66, level);
  return (
    <g>
      <defs>
        <clipPath id={`${k}g`}>
          <path d={shape} />
        </clipPath>
      </defs>
      <path d={shape} fill="rgba(255,255,255,0.55)" />
      {level > 0.01 && (
        <g clipPath={`url(#${k}g)`}>
          <Riso>
            <g transform={`rotate(${-tilt})`}>
              <rect x={-160} y={wy} width={320} height={300} fill={C.blue} opacity={0.85} />
            </g>
          </Riso>
          <g transform={`rotate(${-tilt})`}>
            <path d={`M-150 ${wy} Q-75 ${wy - 6} 0 ${wy} T 150 ${wy}`} stroke={C.white} strokeWidth={5} fill="none" />
          </g>
        </g>
      )}
      <path d={shape} fill="none" stroke={C.toner} strokeWidth={6} strokeLinejoin="round" filter="url(#kz-marker)" />
      <path d="M-30 -66 L-24 60" stroke={C.white} strokeWidth={9} strokeLinecap="round" opacity={0.9} />
      <ellipse cx={0} cy={-82} rx={46} ry={8} fill="none" stroke={C.toner} strokeWidth={4} />
    </g>
  );
};

/** Jam weker kertas: badan pink, muka putih, jarum 06.00-an, dua lonceng kuning. */
export const AlarmClock: React.FC<{ size?: number }> = ({ size = 300 }) => (
  <svg width={size} height={size} viewBox="-150 -160 300 300" style={{ overflow: "visible", display: "block" }}>
    <g filter="url(#kz-shadow)">
      <path d="M-70 92 L-96 132" stroke={C.toner} strokeWidth={14} strokeLinecap="round" />
      <path d="M70 92 L96 132" stroke={C.toner} strokeWidth={14} strokeLinecap="round" />
      <path d={poly(cutBlob(-74, -98, 38, 30, "bellL", 14))} fill={C.yellow} transform="rotate(-30 -74 -98)" />
      <path d={poly(cutBlob(74, -98, 38, 30, "bellR", 14))} fill={C.yellow} transform="rotate(30 74 -98)" />
      <rect x={-8} y={-140} width={16} height={40} fill={C.toner} />
      <circle cx={0} cy={-140} r={12} fill={C.toner} />
      <path d={poly(cutBlob(0, 0, 118, 116, "clockB", 26, 0.02))} fill={C.pink} filter="url(#kz-tex)" />
      <path d={poly(cutBlob(0, 0, 92, 90, "clockF", 24, 0.02))} fill={C.white} />
    </g>
    <g filter="url(#kz-marker)">
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={Math.sin(a) * 70} y1={-Math.cos(a) * 70} x2={Math.sin(a) * 80} y2={-Math.cos(a) * 80} stroke={C.toner} strokeWidth={i % 3 ? 4 : 8} strokeLinecap="round" />;
      })}
      <line x1={0} y1={0} x2={0} y2={-60} stroke={C.toner} strokeWidth={9} strokeLinecap="round" />
      <line x1={0} y1={0} x2={2} y2={46} stroke={C.toner} strokeWidth={11} strokeLinecap="round" />
      <circle cx={0} cy={0} r={9} fill={C.stampRed} />
    </g>
  </svg>
);

/** Ranjang tampak depan. messy 1 = selimut kusut menggumpal, 0 = rapi rata. Pusat = tengah kasur. */
export const Bed: React.FC<{ messy: number; w?: number }> = ({ messy, w = 820 }) => {
  const hw = w / 2;
  const n = 9;
  const top: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = -hw + 10 + t * (w - 20);
    const lump = [0, -70, -20, -110, -40, -60, -130, -30, -80, 0][i];
    top.push([x + messy * Math.sin(i * 1.7) * 18, lerp(-30, -30 + lump, messy)]);
  }
  const bottom: Pt[] = [];
  for (let i = n; i >= 0; i--) {
    const t = i / n;
    const x = -hw - 6 + t * (w + 12);
    const hang = [40, 70, 20, 90, 30, 110, 40, 60, 20, 80][i];
    bottom.push([x, lerp(118, 118 + hang * 0.6 - 20, messy)]);
  }
  const blanket = [...top, ...bottom];
  return (
    <svg width={w + 80} height={600} viewBox={`${-hw - 40} -330 ${w + 80} 600`} style={{ overflow: "visible", display: "block" }}>
      <defs>
        <clipPath id="kz-blk">
          <path d={smoothPath(blanket, true)} />
        </clipPath>
      </defs>
      {/* kaki ranjang */}
      <rect x={-hw + 10} y={130} width={34} height={110} fill={C.kraftDark} filter="url(#kz-shadow)" />
      <rect x={hw - 44} y={130} width={34} height={110} fill={C.kraftDark} filter="url(#kz-shadow)" />
      {/* kasur */}
      <g filter="url(#kz-shadow)">
        <path d={poly([[-hw, -40], [hw, -40], [hw + 6, 150], [-hw - 6, 150]])} fill={C.white} filter="url(#kz-tex)" />
      </g>
      <path d={`M${-hw + 20} 132 L${hw - 20} 132`} stroke={C.toner} strokeWidth={3} strokeDasharray="10 8" />
      {/* selimut */}
      <g filter="url(#kz-shadow)">
        <path d={smoothPath(blanket, true)} fill={C.pink} filter="url(#kz-tex)" />
      </g>
      <g clipPath="url(#kz-blk)">
        <Riso>
          {Array.from({ length: 60 }).map((_, i) => (
            <circle key={i} cx={-hw + ((i * 97) % w)} cy={-260 + ((i * 53) % 420)} r={16} fill={C.yellow} />
          ))}
        </Riso>
      </g>
      <path d={smoothPath(blanket, true)} fill="none" stroke={C.toner} strokeWidth={5} filter="url(#kz-marker)" />
      {messy > 0.3 &&
        [0.2, 0.45, 0.7].map((t, i) => (
          <path key={i} d={`M${-hw + t * w} ${-60 - i * 10} q 20 30 -6 60`} stroke={C.toner} strokeWidth={5} fill="none" opacity={messy} filter="url(#kz-marker)" />
        ))}
    </svg>
  );
};

/** Kepala ranjang kayu (kertas kraft), dipasang di belakang tokoh. */
export const Headboard: React.FC<{ w?: number }> = ({ w = 860 }) => (
  <svg width={w} height={420} viewBox={`0 0 ${w} 420`} style={{ display: "block", overflow: "visible" }}>
    <g filter="url(#kz-shadow)">
      <path d={`M20 420 L20 120 Q20 20 ${w / 2} 20 Q${w - 20} 20 ${w - 20} 120 L${w - 20} 420 Z`} fill={C.kraft} filter="url(#kz-tex)" />
    </g>
    <path d={`M70 400 L70 140 Q70 70 ${w / 2} 70 Q${w - 70} 70 ${w - 70} 140 L${w - 70} 400`} fill="none" stroke={C.kraftDark} strokeWidth={8} />
    {[0.3, 0.5, 0.7].map((t) => (
      <line key={t} x1={w * t} x2={w * t} y1={110} y2={400} stroke={C.kraftDark} strokeWidth={5} />
    ))}
  </svg>
);

/** Bantal putih bergaris jahit. */
export const Pillow: React.FC<{ w?: number }> = ({ w = 300 }) => (
  <svg width={w + 20} height={170} viewBox={`-10 -10 ${w + 20} 170`} style={{ display: "block", overflow: "visible" }}>
    <path d={smoothPath(cutBlob(w / 2, 75, w / 2, 70, "pil", 16, 0.05), true)} fill={C.white} filter="url(#kz-tex)" />
    <path d={smoothPath(cutBlob(w / 2, 75, w / 2 - 22, 50, "pil2", 16, 0.04), true)} fill="none" stroke={C.toner} strokeWidth={3} strokeDasharray="9 7" />
    <path d={smoothPath(cutBlob(w / 2, 75, w / 2, 70, "pil", 16, 0.05), true)} fill="none" stroke={C.toner} strokeWidth={4} filter="url(#kz-marker)" />
  </svg>
);

/** Matahari risograf: kuning dengan cincin pink salah-daftar (misregistration). */
export const Sun: React.FC<{ r?: number }> = ({ r = 170 }) => (
  <svg width={r * 2 + 40} height={r * 2 + 40} viewBox={`${-r - 20} ${-r - 20} ${r * 2 + 40} ${r * 2 + 40}`} style={{ display: "block", overflow: "visible" }}>
    <Riso>
      <circle cx={0} cy={0} r={r} fill={C.yellow} />
    </Riso>
    <Riso dx={14} dy={-10}>
      <circle cx={0} cy={0} r={r * 0.78} fill="none" stroke={C.pink} strokeWidth={r * 0.12} opacity={0.85} />
    </Riso>
  </svg>
);

/** Gumpalan risograf dua warna bertumpuk (pink + biru = ungu di irisan). Latar ilustrasi. */
export const RisoBlobs: React.FC<{ w: number; h: number; seed: string; a?: string; b?: string }> = ({ w, h, seed, a = C.pink, b = C.blue }) => (
  <svg width={w} height={h} style={{ display: "block", overflow: "visible" }}>
    <Riso>
      <path d={smoothPath(tornBlob(w * 0.42, h * 0.5, w * 0.4, h * 0.42, `${seed}a`, 0.05), true)} fill={a} opacity={0.9} />
    </Riso>
    <Riso dx={6} dy={-4}>
      <path d={smoothPath(tornBlob(w * 0.62, h * 0.46, w * 0.34, h * 0.38, `${seed}b`, 0.06), true)} fill={b} opacity={0.75} />
    </Riso>
  </svg>
);

/** Kertas catatan tempel kuning dengan ujung melengkung. Isi lewat children (posisi absolute). */
export const StickyNote: React.FC<{ size?: number; children?: React.ReactNode; color?: string }> = ({ size = 380, children, color = C.yellow }) => (
  <div style={{ position: "relative", width: size, height: size }}>
    <svg width={size} height={size} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <path d={`M0 0 L${size} 0 L${size} ${size * 0.86} Q${size * 0.96} ${size * 0.98} ${size * 0.82} ${size} L0 ${size} Z`} fill={color} filter="url(#kz-tex)" />
      <path d={`M${size} ${size * 0.86} Q${size * 0.9} ${size * 0.88} ${size * 0.82} ${size} Q${size * 0.95} ${size * 0.96} ${size} ${size * 0.86} Z`} fill="#E3B52C" />
      <rect x={0} y={0} width={size} height={size * 0.12} fill="rgba(0,0,0,0.05)" />
    </svg>
    {children}
  </div>
);

/** Meja: pita kertas kraft dengan serat kayu spidol. */
export const TableTop: React.FC<{ w?: number; h?: number }> = ({ w = 980, h = 240 }) => (
  <svg width={w} height={h} style={{ display: "block", overflow: "visible" }}>
    <rect x={0} y={0} width={w} height={h} fill={C.kraft} filter="url(#kz-tex)" />
    <rect x={0} y={0} width={w} height={22} fill={C.kraftDark} />
    {[60, 120, 170].map((y, i) => (
      <path key={y} d={`M0 ${y} Q ${w * 0.3} ${y - 14 + i * 6} ${w * 0.55} ${y + 4} T ${w} ${y - 6}`} stroke={C.kraftDark} strokeWidth={4} fill="none" />
    ))}
  </svg>
);

/** Pensil sebagai <g> untuk dipegang tokoh: pegangan di (0,0), ujung runcing di (+120,0). Putar dengan holdRot. */
export const PencilG: React.FC = () => (
  <g>
    <rect x={-128} y={-13} width={26} height={26} rx={6} fill={C.pink} />
    <rect x={-104} y={-14} width={18} height={28} fill="#B9BCC2" />
    <rect x={-86} y={-13} width={160} height={26} fill={C.yellow} />
    <rect x={-86} y={-4} width={160} height={8} fill="#F2B92B" />
    <path d="M74 -13 L116 -2 L116 2 L74 13 Z" fill="#E9C9A0" />
    <path d="M104 -5 L122 0 L104 5 Z" fill={C.toner} />
  </g>
);
