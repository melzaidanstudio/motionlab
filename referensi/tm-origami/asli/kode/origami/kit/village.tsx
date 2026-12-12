/**
 * Kampung kertas. Semua benda adalah lembar yang terlipat (bukan balok padat):
 * - Rumah pop-up: dinding berengsel di tepi bawah (rebah -> tegak), atap selembar kami yang terlipat di bubungan.
 *   `pop` 0..1 membuat rumah benar-benar terlipat jadi bentuknya.
 * - Pohon: tumpukan kerucut berlipit; batang tabung kertas.
 * - Sungai: pita kertas biru berlipat akordeon, lipatannya bernapas (sudut lipat bergerak) seperti arus.
 * - Perahu kertas, lapak pasar (tenda bergaris yang melipat-buka), bangau kertas (sayap berengsel mengepak).
 * - Tanah: kertas hijau dengan bekas lipatan kotak-kotak; bukit = lembar dilipat jadi tenda; langit = latar kertas.
 */
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { Hinge, PleatShell, Slab } from "./fold";
import { creasedTexture, drawCrease, kamiMat, KAMI, paintedTexture, paper, pleatGeometry, prismGeometry, rect, type P2 } from "./paper";
import { clamp, DEG, lerp, ramp, sway, type V3 } from "./motion";

// ---------------------------------------------------------------------------------------------
// Rumah

export type HouseSpec = {
  at: V3;
  yaw?: number;
  w: number;
  d: number;
  h: number;
  wall: string;
  roof: string;
  door?: string;
  pop?: number; // frame saat rumah mulai melipat-tegak (undefined = sudah berdiri)
};

const wallTexture = (key: string, wall: string, door: string, poly: P2[], hasDoor: boolean, windows: number) => {
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  const box = { x0: Math.min(...xs), y0: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  return {
    box,
    tex: creasedTexture(
      `wall-${key}`,
      box,
      [
        [box.x0 + box.w * 0.02, box.y0, box.x0 + box.w * 0.02, box.y0 + box.h * 0.6],
        [box.x0 + box.w * 0.98, box.y0, box.x0 + box.w * 0.98, box.y0 + box.h * 0.6],
      ],
      256,
      (g, W, H, px) => {
        g.fillStyle = wall;
        g.fillRect(0, 0, W, H);
        // potongan kertas tempel: pintu + jendela, dengan bayangan tipis (lapisan kertas)
        const cut = (x: number, y: number, w: number, h: number, col: string, round = false) => {
          const [ax, ay] = px(x, y + h);
          const [bx, by] = px(x + w, y);
          g.fillStyle = "rgba(40,30,20,0.25)";
          g.beginPath();
          if (round) g.roundRect(ax + 3, ay + 3, bx - ax, by - ay, [(bx - ax) / 2, (bx - ax) / 2, 0, 0]);
          else g.rect(ax + 3, ay + 3, bx - ax, by - ay);
          g.fill();
          g.fillStyle = col;
          g.beginPath();
          if (round) g.roundRect(ax, ay, bx - ax, by - ay, [(bx - ax) / 2, (bx - ax) / 2, 0, 0]);
          else g.rect(ax, ay, bx - ax, by - ay);
          g.fill();
        };
        const wv = box.w;
        if (hasDoor) {
          cut(-wv * 0.12, 0, wv * 0.24, box.h * 0.42, door, true);
          g.fillStyle = "#f2d36b";
          const [kx, ky] = px(wv * 0.07, box.h * 0.2);
          g.beginPath();
          g.arc(kx, ky, Math.max(2, W / 60), 0, Math.PI * 2);
          g.fill();
        }
        for (let i = 0; i < windows; i++) {
          const cx = windows === 1 ? (hasDoor ? wv * 0.3 : 0) : (i === 0 ? -1 : 1) * wv * 0.28;
          cut(cx - wv * 0.09, box.h * 0.3, wv * 0.18, box.h * 0.18, "#fdf3d2");
          // kusen silang
          g.strokeStyle = door;
          g.lineWidth = Math.max(2, W / 70);
          const [a1, a2] = px(cx, box.h * 0.3);
          const [b1, b2] = px(cx, box.h * 0.48);
          g.beginPath();
          g.moveTo(a1, a2);
          g.lineTo(b1, b2);
          g.stroke();
        }
      },
      0.8,
    ),
  };
};

export const House: React.FC<{ s: HouseSpec; f: number; id: string }> = ({ s, f, id }) => {
  const u = s.pop === undefined ? 1 : ramp(f, s.pop, s.pop + 22);
  const wallUp = ramp(u, 0, 0.6);
  const roofU = ramp(u, 0.35, 1);
  const rh = s.w * 0.42; // tinggi segitiga atap
  const pitch = Math.atan2(rh, s.w / 2);
  const L = Math.hypot(rh, s.w / 2) + 0.12;
  const door = s.door ?? KAMI.kraft;
  const front: P2[] = [
    [-s.w / 2, 0],
    [s.w / 2, 0],
    [s.w / 2, s.h],
    [0, s.h + rh],
    [-s.w / 2, s.h],
  ];
  const side: P2[] = rect(s.d, s.h, 0, s.h / 2);
  const tf = useMemo(() => wallTexture(`${s.wall}-${door}-f-${s.w}-${s.h}`, s.wall, door, front, true, 1), [s.wall, door, s.w, s.h]);
  const tb = useMemo(() => wallTexture(`${s.wall}-${door}-b-${s.w}-${s.h}`, s.wall, door, front, false, 2), [s.wall, door, s.w, s.h]);
  const ts = useMemo(() => wallTexture(`${s.wall}-${door}-s-${s.d}-${s.h}`, s.wall, door, side, false, 1), [s.wall, door, s.d, s.h]);
  const roofTex = useMemo(
    () =>
      creasedTexture(`roof-${s.roof}`, { x0: 0, y0: 0, w: 1, h: 1 }, [0.25, 0.5, 0.75].map((x) => [x, 0, x, 1] as [number, number, number, number]), 256, (g, W, H) => {
        g.fillStyle = s.roof;
        g.fillRect(0, 0, W, H);
      }, 0.55),
    [s.roof],
  );
  const pf = paper("#ffffff", tf.tex, undefined, 0.1, false);
  const pb = paper("#ffffff", tb.tex, undefined, 0.1, false);
  const ps = paper("#ffffff", ts.tex, undefined, 0.1, false);
  const pr = paper("#ffffff", roofTex, undefined, 0.1, false);
  const T = 0.02;
  const flat = (1 - wallUp) * (Math.PI / 2);
  // dinding: engsel di tepi bawah, rebah keluar saat flat
  const wall = (pp: ReturnType<typeof paper>, poly: P2[], uv: typeof tf.box, z: number, rotY: number, k: string) => (
    <group key={k} rotation={[0, rotY, 0]}>
      <group position={[0, 0, z]}>
        <Hinge p={[0, 0, 0]} d={[1, 0, 0]} angle={flat}>
          <Slab poly={poly} paper={pp} t={T} uv={uv} />
        </Hinge>
      </group>
    </group>
  );
  const ridgeY = lerp(0.03, s.h + rh + 0.02, roofU);
  const pa = lerp(0, pitch, roofU);
  const roofW = s.d + 0.16;
  const roofPoly: P2[] = [
    [-roofW / 2, -L],
    [roofW / 2, -L],
    [roofW / 2, 0],
    [-roofW / 2, 0],
  ];
  const roofUV = { x0: -roofW / 2, y0: -L, w: roofW, h: L };
  return (
    <group position={s.at} rotation={[0, s.yaw ?? 0, 0]}>
      {/* rumah memanjang di sumbu z (d), muka depan +x? tidak: muka depan = +z, lebar = w */}
      {wall(pf, front, tf.box, s.d / 2 - T / 2, 0, "f")}
      {wall(pb, front, tb.box, s.d / 2 - T / 2, Math.PI, "b")}
      {wall(ps, side, ts.box, s.w / 2 - T / 2, Math.PI / 2, "r")}
      {wall(ps, side, ts.box, s.w / 2 - T / 2, -Math.PI / 2, "l")}
      {/* atap: satu lembar terlipat di bubungan (sumbu z) */}
      <group position={[0, ridgeY, 0]}>
        {[1, -1].map((side2) => (
          <group key={side2} rotation={[0, side2 === 1 ? Math.PI / 2 : -Math.PI / 2, 0]}>
            <group rotation={[-Math.PI / 2 + pa, 0, 0]}>
              <Slab poly={roofPoly} paper={pr} t={0.022} uv={roofUV} />
            </group>
          </group>
        ))}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------
// Pohon

export const Tree: React.FC<{ at: V3; h?: number; color?: string; f: number; seed?: number; tiers?: number }> = ({ at, h = 1.2, color = KAMI.leaf, f, seed = 0, tiers = 3 }) => {
  const outer = kamiMat(color, { glow: 0.12 });
  const inner = kamiMat("#eef3df", { side: THREE.BackSide, glow: 0.2 });
  const trunk = kamiMat(KAMI.kraft, { glow: 0.08 });
  const wob = sway(f, 0.05, 0.025, seed * 1.7);
  const tierH = (h * 0.75) / tiers;
  return (
    <group position={at} rotation={[wob, seed, wob * 0.6]}>
      <mesh geometry={prismGeometry(0.045 * h, h * 0.3, 4)} material={trunk} position={[0, h * 0.3, 0]} castShadow receiveShadow />
      {Array.from({ length: tiers }, (_, i) => {
        const rb = h * (0.36 - i * 0.07);
        return (
          <PleatShell key={i} geo={pleatGeometry(rb, 0, tierH * 1.5, 6, 0.22)} outer={outer} inner={inner} position={[0, h * 0.22 + i * tierH * 0.85, 0]} rotation={[0, i * 0.5, 0]} />
        );
      })}
    </group>
  );
};

/** Pohon kipas: selembar kertas hijau dilipat akordeon lalu dibuka setengah lingkaran. */
export const FanTree: React.FC<{ at: V3; h?: number; color?: string; f: number; seed?: number }> = ({ at, h = 1.1, color = KAMI.moss, f, seed = 0 }) => {
  const pp = paper(color, undefined, "#eef3df", 0.12);
  const trunk = kamiMat(KAMI.kraft, { glow: 0.08 });
  const n = 9;
  const spread = (150 + sway(f, 0.07, 6, seed)) * DEG;
  const blade: P2[] = [
    [0, 0],
    [h * 0.12, h * 0.55],
    [0, h * 0.62],
    [-h * 0.12, h * 0.55],
  ];
  return (
    <group position={at} rotation={[0, seed, 0]}>
      <mesh geometry={prismGeometry(0.04 * h, h * 0.42, 4)} material={trunk} position={[0, h * 0.42, 0]} castShadow receiveShadow />
      <group position={[0, h * 0.4, 0]}>
        {Array.from({ length: n }, (_, i) => {
          const a = -spread / 2 + (spread * i) / (n - 1);
          return (
            <group key={i} rotation={[0, 0, a]}>
              <group rotation={[0, i % 2 ? 0.5 : -0.5, 0]}>
                <Slab poly={blade} paper={pp} t={0.012} />
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------
// Tanah, bukit, langit

export const Ground: React.FC<{ size?: number }> = ({ size = 90 }) => {
  const tex = useMemo(() => {
    const t = paintedTexture("ground", 512, 512, (g) => {
      g.fillStyle = KAMI.grass;
      g.fillRect(0, 0, 512, 512);
      drawCrease(g, 0, 1, 512, 1, 1.2, 0.6);
      drawCrease(g, 1, 0, 1, 512, 1.2, 0.6);
      drawCrease(g, 0, 0, 512, 512, 1, 0.35);
    }, 1, true).clone();
    t.repeat.set(size / 3, size / 3);
    t.needsUpdate = true;
    return t;
  }, [size]);
  const mat = kamiMat("#ffffff", { map: tex, glow: 0.06 });
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]} material={mat} receiveShadow>
      <planeGeometry args={[size, size]} />
    </mesh>
  );
};

/** Petak kertas (sawah, jalan setapak) yang ditempel di tanah. */
export const Patch: React.FC<{ poly: P2[]; color: string; at?: V3; yaw?: number; lines?: number }> = ({ poly, color, at = [0, 0, 0], yaw = 0, lines = 0 }) => {
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  const box = { x0: Math.min(...xs), y0: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  const tex = creasedTexture(
    `patch-${color}-${lines}-${box.w.toFixed(2)}-${box.h.toFixed(2)}`,
    box,
    Array.from({ length: lines }, (_, i) => {
      const x = box.x0 + ((i + 1) / (lines + 1)) * box.w;
      return [x, box.y0, x, box.y0 + box.h] as [number, number, number, number];
    }),
    256,
  );
  return (
    <group position={[at[0], at[1] + 0.008, at[2]]} rotation={[-Math.PI / 2, 0, yaw]}>
      <Slab poly={poly} paper={paper(color, tex)} t={0.012} uv={box} shadow={false} />
    </group>
  );
};

/** Bukit: selembar kertas dilipat jadi tenda (dua sisi + punggung bukit = garis lipat). */
export const TentHill: React.FC<{ at: V3; w: number; h: number; d: number; color: string; yaw?: number }> = ({ at, w, h, d, color, yaw = 0 }) => {
  const slope = Math.hypot(w / 2, h);
  const a = Math.atan2(h, w / 2);
  const tex = creasedTexture(`hill-${color}`, { x0: 0, y0: 0, w: 1, h: 1 }, [[0.5, 0, 0.5, 1], [0, 0.3, 1, 0.34]], 256, (g, W, H) => {
    g.fillStyle = color;
    g.fillRect(0, 0, W, H);
  }, 0.6);
  const pp = paper("#ffffff", tex);
  const poly: P2[] = [
    [-d / 2, 0],
    [d / 2, 0],
    [d / 2, slope],
    [-d / 2, slope],
  ];
  const uv = { x0: -d / 2, y0: 0, w: d, h: slope };
  return (
    <group position={at} rotation={[0, yaw, 0]}>
      {[1, -1].map((s) => (
        <group key={s} position={[(s * w) / 2, 0, 0]} rotation={[0, s === 1 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <group rotation={[-(Math.PI / 2 - a), 0, 0]}>
            <Slab poly={poly} paper={pp} t={0.03} uv={uv} />
          </group>
        </group>
      ))}
      {[1, -1].map((s) => (
        <Slab key={`e${s}`} poly={[[-w / 2, 0], [w / 2, 0], [0, h]]} paper={pp} t={0.03} position={[0, 0, (s * d) / 2]} rotation={[0, s === 1 ? 0 : Math.PI, 0]} />
      ))}
    </group>
  );
};

/** Arah putar (yaw) supaya muka +z lembar menghadap titik `to` (dipakai lembar latar yang berdiri). */
export const faceYaw = (at: V3, to: V3 = [1, 0, -9]) => Math.atan2(to[0] - at[0], to[2] - at[2]);

const tint = (c: string, w: string, k: number) => "#" + new THREE.Color(c).lerp(new THREE.Color(w), k).getHexString();

/** Garis luar (siluet) lembar latar dibesarkan sedikit: lapisan punggung putih yang mengintip di tepi. */
const grow = (poly: P2[], m: number, cy = 0): P2[] => {
  const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length;
  return poly.map(([x, y]) => {
    const dx = x - cx;
    const dy = y - cy;
    const L = Math.hypot(dx, dy) || 1;
    return [x + (dx / L) * m, y <= 0.001 ? y : y + (dy / L) * m] as P2;
  });
};

const mountainCache = new Map<string, { body: THREE.BufferGeometry; cap: THREE.BufferGeometry; outline: P2[]; d: number }>();
/**
 * Gunung kertas: SATU lembar yang dilipat gunung-lembah (bukan kerucut). Tiga baris titik (kaki, tengah, bahu) +
 * puncak; titik bergantian maju-mundur jadi tiap segi miring beda dan memantulkan cahaya beda = garis lipat tajam.
 * Puncak = segi lebih terang (kertas krem dilipat menutup ujung). Di belakangnya lembar punggung putih sedikit lebih
 * besar, jadi siluet gunung bertepi putih seperti potongan kertas berlapis.
 */
const mountainGeo = (r: number, h: number, seed: number) => {
  const key = `${r}|${h}|${seed}`;
  if (!mountainCache.has(key)) {
    const d = r * 0.2;
    const j = (i: number, s: string) => (random(`mtn-${seed}-${s}-${i}`) - 0.5) * 2;
    const base: V3[] = Array.from({ length: 7 }, (_, i) => [-r + (2 * r * i) / 6, 0, i === 0 || i === 6 ? 0 : i % 2 ? d : -d * 0.5]);
    const mid: V3[] = Array.from({ length: 5 }, (_, i) => [-0.58 * r + (1.16 * r * i) / 4 + j(i, "mx") * r * 0.04, h * (0.5 + j(i, "my") * 0.06), i % 2 ? -d * 0.4 : d * 0.75]);
    const cap: V3[] = Array.from({ length: 3 }, (_, i) => [-0.25 * r + 0.25 * r * i, h * (0.76 + j(i, "cy") * 0.05) - (i === 1 ? h * 0.07 : 0), i === 1 ? d * 0.5 : -d * 0.1]);
    const peak: V3 = [j(0, "px") * r * 0.05, h, 0];
    const zip = (A: V3[], B: V3[], out: number[]) => {
      let i = 0;
      let k = 0;
      const ua = (n: number) => (A.length === 1 ? 0.5 : n / (A.length - 1));
      const ub = (n: number) => (B.length === 1 ? 0.5 : n / (B.length - 1));
      while (i < A.length - 1 || k < B.length - 1) {
        const advA = k >= B.length - 1 || (i < A.length - 1 && ua(i + 1) <= ub(k + 1));
        if (advA) {
          out.push(...A[i], ...A[i + 1], ...B[k]);
          i++;
        } else {
          out.push(...A[i], ...B[k + 1], ...B[k]);
          k++;
        }
      }
    };
    const bodyPos: number[] = [];
    zip(base, mid, bodyPos);
    zip(mid, cap, bodyPos);
    const capPos: number[] = [];
    zip(cap, [peak], capPos);
    const mk = (p: number[]) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
      const uv: number[] = [];
      for (let q = 0; q < p.length; q += 3) uv.push(p[q] / (r * 0.5), p[q + 1] / (r * 0.5));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.computeVertexNormals();
      return g;
    };
    const outline: P2[] = [base[0], mid[0], cap[0], peak, cap[2], mid[4], base[6]].map((v) => [v[0], v[1]] as P2);
    mountainCache.set(key, { body: mk(bodyPos), cap: mk(capPos), outline, d });
  }
  return mountainCache.get(key)!;
};

export const Mountain: React.FC<{ at: V3; r: number; h: number; color: string; seed?: number; to?: V3 }> = ({ at, r, h, color, seed = 0, to }) => {
  const g = mountainGeo(r, h, seed);
  const back = paper("#f7f2e6", undefined, "#f7f2e6", 0.25);
  return (
    <group position={at} rotation={[0, faceYaw(at, to), 0]}>
      <mesh geometry={g.body} material={kamiMat(color, { glow: 0.14, repeat: 3 })} receiveShadow />
      <mesh geometry={g.cap} material={kamiMat(tint(color, "#fbf6ea", 0.72), { glow: 0.2, repeat: 3 })} receiveShadow />
      <Slab poly={grow(g.outline, r * 0.035)} paper={back} t={r * 0.03} position={[0, 0, -g.d - r * 0.03]} shadow={false} />
    </group>
  );
};

/**
 * Bukit latar: lembar kertas berpotongan bergelombang yang BERDIRI (seperti diorama kertas berlapis), tebal terlihat,
 * bekas lipatan diagonal, dan lembar punggung putih di belakangnya yang mengintip di tepi atas.
 * Susun beberapa lapis makin jauh makin tinggi dan makin pucat.
 */
export const PaperHill: React.FC<{ at: V3; w: number; h: number; color: string; seed?: number; to?: V3 }> = ({ at, w, h, color, seed = 0, to }) => {
  const poly: P2[] = useMemo(() => {
    const n = 22;
    const ph = random(`hill-${seed}`) * 6;
    const top: P2[] = Array.from({ length: n + 1 }, (_, i) => {
      const u = i / n;
      const x = -w / 2 + w * u;
      const env = Math.sin(u * Math.PI) ** 0.6;
      const y = h * env * (0.62 + 0.26 * Math.sin(u * 5.1 + ph) + 0.12 * Math.sin(u * 11.3 + ph * 2));
      return [x, Math.max(0.05, y)] as P2;
    });
    return [[w / 2, -0.05], [-w / 2, -0.05], ...top];
  }, [w, h, seed]);
  const box = { x0: -w / 2, y0: -0.05, w, h: h + 0.05 };
  const tex = creasedTexture(
    `phill-${color}-${seed}-${w}-${h}`,
    box,
    [
      [-w * 0.3, -0.05, -w * 0.05, h],
      [w * 0.12, -0.05, w * 0.3, h * 0.9],
      [-w / 2, h * 0.25, w / 2, h * 0.4],
    ],
    256,
    (g, W, H) => {
      g.fillStyle = color;
      g.fillRect(0, 0, W, H);
    },
    0.9,
  );
  const pp = paper("#ffffff", tex, "#f7f2e6", 0.12);
  const back = paper("#f7f2e6", undefined, "#f7f2e6", 0.22);
  const t = Math.max(0.05, w * 0.008);
  return (
    <group position={at} rotation={[0, faceYaw(at, to), 0]}>
      <Slab poly={poly} paper={pp} t={t} uv={box} />
      <Slab poly={grow(poly, Math.max(0.06, h * 0.035))} paper={back} t={t} position={[0, 0, -t * 1.6]} shadow={false} />
    </group>
  );
};

/**
 * Langit kertas: pita-pita kertas biru bertumpuk dengan tepi bergelombang (makin bawah makin pucat-krem) dan bayangan
 * tipis di bawah tiap tepi, seperti lembar-lembar langit yang ditempel berlapis.
 */
export const SkyBackdrop: React.FC<{ bands?: string[] }> = ({ bands = ["#93c3e0", "#a5cde5", "#b8d8ea", "#cbe2ee", "#dceaee", "#ebeee6", "#f4ecdc"] }) => {
  const tex = paintedTexture(`sky3-${bands.join()}`, 1024, 512, (g) => {
    g.fillStyle = bands[0];
    g.fillRect(0, 0, 1024, 512);
    // horison dunia (y 0) ada di ~ baris 410 kanvas; pita padat di dekat horison
    const edges = [150, 215, 270, 318, 358, 392];
    edges.forEach((y0, i) => {
      const cyc = 3 + ((i * 2) % 5);
      const amp = 7 + (i % 3) * 3;
      const yAt = (x: number) => y0 + Math.sin((x / 1024) * Math.PI * 2 * cyc + i * 1.7) * amp + Math.sin((x / 1024) * Math.PI * 2 * (cyc + 4) + i) * amp * 0.35;
      // bayangan lembar di atasnya jatuh di pita ini
      g.save();
      g.beginPath();
      g.moveTo(0, 512);
      for (let x = 0; x <= 1024; x += 8) g.lineTo(x, yAt(x) - 4);
      g.lineTo(1024, 512);
      g.closePath();
      g.fillStyle = "rgba(60,80,100,0.16)";
      g.fill();
      g.restore();
      g.beginPath();
      g.moveTo(0, 512);
      for (let x = 0; x <= 1024; x += 8) g.lineTo(x, yAt(x));
      g.lineTo(1024, 512);
      g.closePath();
      g.fillStyle = bands[i + 1];
      g.fill();
      // tepi potongan kertas: garis terang tipis
      g.strokeStyle = "rgba(255,255,255,0.55)";
      g.lineWidth = 2;
      g.beginPath();
      for (let x = 0; x <= 1024; x += 8) (x === 0 ? g.moveTo(x, yAt(x) + 1) : g.lineTo(x, yAt(x) + 1));
      g.stroke();
    });
    // bekas lipatan lebar di seluruh lembar langit
    for (let i = 1; i < 6; i++) drawCrease(g, (i * 1024) / 6, 0, (i * 1024) / 6 + 40, 512, 1.4, 0.45);
  }, 0.7);
  return (
    <mesh position={[0, 12, -10]}>
      <cylinderGeometry args={[55, 55, 40, 64, 1, true]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} toneMapped={false} />
    </mesh>
  );
};

/** Awan kertas berlapis: lembar putih di depan, lembar biru pucat bergeser di belakang (bayangan lapisan), tepi tebal. */
export const Cloud: React.FC<{ at: V3; s?: number; f: number; seed?: number; yaw?: number; to?: V3 }> = ({ at, s = 1, f, seed = 0, yaw, to }) => {
  const poly: P2[] = useMemo(() => {
    const pts: P2[] = [];
    const bumps = [0.42, 0.62, 0.55, 0.38].map((b, i) => b * (0.85 + random(`cl-${seed}-${i}`) * 0.3));
    pts.push([-1.4, 0]);
    pts.push([1.4, 0]);
    for (let i = 0; i < bumps.length; i++) {
      const cx = 1.05 - i * 0.7;
      for (let k = 0; k <= 6; k++) {
        const a = (k / 6) * Math.PI;
        pts.push([cx + Math.cos(a) * 0.36, Math.sin(a) * bumps[i] + (i === 1 || i === 2 ? 0.12 : 0)]);
      }
    }
    return pts;
  }, [seed]);
  const front = paper("#fdfbf6", undefined, "#fdfbf6", 0.4);
  const back = paper("#cfe0ea", undefined, "#cfe0ea", 0.25);
  const y = yaw ?? faceYaw(at, to);
  return (
    <group position={[at[0] + sway(f, 0.02, 0.3, seed), at[1] + sway(f, 0.03, 0.08, seed), at[2]]} rotation={[0, y, 0]} scale={s}>
      <Slab poly={poly} paper={front} t={0.07} shadow={false} />
      <group position={[0.16, -0.12, -0.12]} scale={[1.05, 1.05, 1]}>
        <Slab poly={poly} paper={back} t={0.07} shadow={false} />
      </group>
      <group position={[-0.5, 0.18, 0.1]} scale={[0.55, 0.6, 1]}>
        <Slab poly={poly} paper={front} t={0.06} shadow={false} />
      </group>
    </group>
  );
};

/** Matahari kertas: bintang berlipit (kipas melingkar) kuning. */
export const PaperSun: React.FC<{ at: V3; r?: number; f: number }> = ({ at, r = 1.6, f }) => {
  const pp = paper(KAMI.sun, undefined, "#fff3c8", 0.55);
  const n = 16;
  const ray: P2[] = [
    [0, 0],
    [r * 0.2, r],
    [-r * 0.2, r],
  ];
  return (
    <group position={at} rotation={[0, 0, f * 0.003]}>
      {Array.from({ length: n }, (_, i) => (
        <group key={i} rotation={[0, 0, (i / n) * Math.PI * 2]}>
          <group rotation={[0, i % 2 ? 0.35 : -0.35, 0]}>
            <Slab poly={ray} paper={pp} t={0.03} shadow={false} />
          </group>
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------
// Sungai dan perahu

/** Pita sungai berlipat akordeon sepanjang sumbu x. Lipatan bernapas (sudut lipat bergerak menurut frame). */
export const PaperRiver: React.FC<{ z: number; width: number; x0: number; x1: number; f: number }> = ({ z, width, x0, x1, f }) => {
  const pleat = 0.32;
  const n = Math.round((x1 - x0) / pleat);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array((n + 1) * 2 * 3);
    const uv = new Float32Array((n + 1) * 2 * 2);
    const idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      for (let k = 0; k < 2; k++) {
        const j = (i * 2 + k) * 2;
        uv[j] = i * 0.25;
        uv[j + 1] = k;
      }
      if (i < n) {
        const a = i * 2;
        idx.push(a, a + 1, a + 3, a, a + 3, a + 2);
      }
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }, [n]);
  const p = geo.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i <= n; i++) {
    const x = x0 + i * pleat;
    const amp = 0.035 + 0.025 * Math.sin(x * 0.9 - f * 0.12);
    const y = 0.03 + (i % 2 ? amp : 0);
    p.setXYZ(i * 2, x, y, z - width / 2);
    p.setXYZ(i * 2 + 1, x, y, z + width / 2);
  }
  p.needsUpdate = true;
  const flatGeo = geo.toNonIndexed();
  flatGeo.computeVertexNormals();
  const tex = useMemo(() => {
    const t = paintedTexture("river", 256, 128, (g) => {
      g.fillStyle = KAMI.river;
      g.fillRect(0, 0, 256, 128);
      g.fillStyle = "rgba(255,255,255,0.16)";
      for (let i = 0; i < 6; i++) g.fillRect(i * 44 + 8, 30 + (i % 3) * 22, 26, 4);
      g.fillStyle = "rgba(255,255,255,0.75)";
      g.fillRect(0, 0, 256, 7);
      g.fillRect(0, 121, 256, 7);
    }, 0.7, true);
    return t;
  }, []);
  const matB = kamiMat("#ffffff", { map: tex, glow: 0.1, rough: 0.75, side: THREE.DoubleSide });
  return <mesh geometry={flatGeo} material={matB} receiveShadow />;
};

/** Perahu kertas klasik: lambung trapesium dua sisi, ujung segitiga, layar tengah. */
export const PaperBoat: React.FC<{ at: V3; f: number; color?: string; yaw?: number }> = ({ at, f, color = KAMI.white, yaw = 0 }) => {
  const pp = paper(color, undefined, "#fffaf0", 0.15);
  const L = 0.62;
  const hull: P2[] = [
    [-L / 2, 0.14],
    [L / 2, 0.14],
    [L * 0.3, 0],
    [-L * 0.3, 0],
  ];
  const sail: P2[] = [
    [-L * 0.26, 0.12],
    [L * 0.26, 0.12],
    [0, 0.42],
  ];
  const bob = Math.sin(f * 0.15) * 0.012;
  const roll = Math.sin(f * 0.11) * 0.08;
  return (
    <group position={[at[0], at[1] + bob, at[2]]} rotation={[roll, yaw, Math.sin(f * 0.09) * 0.05]}>
      {[1, -1].map((s) => (
        <group key={s} position={[0, 0, s * 0.03]} rotation={[s * 0.45, 0, 0]}>
          <Slab poly={hull} paper={pp} t={0.012} />
        </group>
      ))}
      <Slab poly={sail} paper={pp} t={0.012} />
      <group position={[0, 0.02, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 0]} material={kamiMat("#e9e2d2")} receiveShadow>
          <planeGeometry args={[L * 0.6, 0.06]} />
        </mesh>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------
// Pasar

export const Stall: React.FC<{ at: V3; yaw?: number; stripe: string; f: number; seed?: number; goods: string[] }> = ({ at, yaw = 0, stripe, f, seed = 0, goods }) => {
  const W = 1.1;
  const D = 0.6;
  const H = 0.95;
  const stripeTex = useMemo(
    () =>
      creasedTexture(`awning-${stripe}`, { x0: 0, y0: 0, w: 1, h: 1 }, [], 256, (g, Wp, Hp) => {
        g.fillStyle = "#fbf6ea";
        g.fillRect(0, 0, Wp, Hp);
        g.fillStyle = stripe;
        for (let i = 0; i < 8; i += 2) g.fillRect((i / 8) * Wp, 0, Wp / 8, Hp);
      }),
    [stripe],
  );
  const aw = paper("#ffffff", stripeTex);
  const wood = paper(KAMI.kraft, undefined, "#f1e6d4", 0.08);
  const post = kamiMat(KAMI.kraft, { glow: 0.06 });
  const flap = 18 * DEG + sway(f, 0.11, 6 * DEG, seed);
  const awPoly: P2[] = rect(W + 0.14, 0.5, 0, -0.25);
  const valance: P2[] = [
    [-(W + 0.14) / 2, 0],
    [(W + 0.14) / 2, 0],
    ...Array.from({ length: 9 }, (_, i) => [(W + 0.14) / 2 - (i * (W + 0.14)) / 8, i % 2 ? -0.07 : -0.14] as P2),
  ];
  return (
    <group position={at} rotation={[0, yaw, 0]}>
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}${sz}`} geometry={prismGeometry(0.022, H, 4)} material={post} position={[(sx * W) / 2, H, (sz * D) / 2]} castShadow />
        )),
      )}
      {/* meja: selembar kraft dilipat jadi meja (atas + depan) */}
      <group position={[0, 0.48, 0]}>
        <Slab poly={rect(W, D)} paper={wood} t={0.02} rotation={[-Math.PI / 2, 0, 0]} />
        <Hinge p={[0, 0, D / 2]} d={[1, 0, 0]} angle={0}>
          <Slab poly={rect(W, 0.46, 0, -0.23)} paper={wood} t={0.02} position={[0, 0, D / 2]} />
        </Hinge>
      </group>
      {/* dagangan: bola & kotak kertas kecil */}
      {goods.map((c, i) => {
        const x = -W / 2 + 0.16 + (i % 5) * 0.2;
        const z = -0.1 + Math.floor(i / 5) * 0.2;
        return (
          <mesh key={i} position={[x, 0.53 + (i % 2) * 0.01, z]} rotation={[0.6, i, 0.7]} material={kamiMat(c, { glow: 0.12 })} castShadow>
            <octahedronGeometry args={[0.065, 0]} />
          </mesh>
        );
      })}
      {/* tenda bergaris: lembar dilipat di tepi belakang, sisi depan berengsel (mengepak pelan) */}
      <group position={[0, H + 0.02, -D / 2 - 0.05]}>
        <group rotation={[-Math.PI / 2 + flap, 0, 0]}>
          <Slab poly={awPoly.map(([x, y]) => [x, y * 2.2] as P2)} paper={aw} t={0.015} uv={{ x0: -(W + 0.14) / 2, y0: -1.1, w: W + 0.14, h: 1.1 }} />
          <group position={[0, -1.1, 0]}>
            <Hinge p={[0, 0, 0]} d={[1, 0, 0]} angle={70 * DEG - flap * 0.6}>
              <Slab poly={valance} paper={aw} t={0.015} uv={{ x0: -(W + 0.14) / 2, y0: -0.14, w: W + 0.14, h: 0.14 }} />
            </Hinge>
          </group>
        </group>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------
// Bangau kertas

export const Crane: React.FC<{ at: V3; heading: number; f: number; seed?: number; color?: string; s?: number; bank?: number }> = ({ at, heading, f, seed = 0, color = KAMI.pink, s = 1, bank = 0 }) => {
  const pp = paper(color, undefined, "#fff5f2", 0.14);
  const flapA = Math.sin(f * 0.32 + seed) * 38 * DEG + 8 * DEG;
  const wing: P2[] = [
    [-0.18, 0],
    [0.12, 0],
    [-0.05, 0.42],
  ];
  const body: P2[] = [
    [-0.22, 0],
    [0.22, 0],
    [0, -0.1],
  ];
  const neck: P2[] = [
    [0, 0],
    [0.05, 0],
    [0.34, 0.24],
  ];
  return (
    <group position={[at[0], at[1] + Math.sin(f * 0.32 + seed - 1) * 0.04, at[2]]} rotation={[0, heading, bank]} scale={s}>
      {/* depan burung = +x lokal; sumbu sayap = sumbu x */}
      {[1, -1].map((side) => (
        <group key={side} rotation={[side * 0.25, 0, 0]}>
          <Slab poly={body} paper={pp} t={0.012} />
        </group>
      ))}
      <group position={[0.16, 0, 0]}>
        <Slab poly={neck} paper={pp} t={0.012} />
        <group position={[0.34, 0.24, 0]} rotation={[0, 0, -2.2]}>
          <Slab poly={[[0, 0], [0.025, 0], [0.09, 0.01]]} paper={pp} t={0.012} />
        </group>
      </group>
      <group position={[-0.16, 0, 0]} scale={[-1, 1, 1]}>
        <Slab poly={neck.map(([x, y]) => [x * 0.95, y * 0.9] as P2)} paper={pp} t={0.012} />
      </group>
      {[1, -1].map((side) => (
        <group key={`w${side}`} scale={[1, 1, side]}>
          <Hinge p={[0, 0, 0]} d={[1, 0, 0]} angle={-(Math.PI / 2) + flapA}>
            <Slab poly={wing} paper={pp} t={0.012} />
          </Hinge>
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------
// Kotak masu (meja kecil anak)

export const MasuBox: React.FC<{ at: V3; w: number; h: number; d: number; color: string; yaw?: number }> = ({ at, w, h, d, color, yaw = 0 }) => {
  const top = creasedTexture(`masu-top-${color}`, { x0: -0.5, y0: -0.5, w: 1, h: 1 }, [[-0.5, -0.5, 0.5, 0.5], [0.5, -0.5, -0.5, 0.5], [0, -0.5, 0.5, 0], [0.5, 0, 0, 0.5], [0, 0.5, -0.5, 0], [-0.5, 0, 0, -0.5]], 256, (g, W, H) => {
    g.fillStyle = color;
    g.fillRect(0, 0, W, H);
  });
  const side = creasedTexture(`masu-side-${color}`, { x0: 0, y0: 0, w: 1, h: 1 }, [[0, 0.5, 1, 0.5], [0.5, 0, 0.5, 1]], 256, (g, W, H) => {
    g.fillStyle = color;
    g.fillRect(0, 0, W, H);
  }, 0.7);
  const pt = paper("#ffffff", top);
  const ps = paper("#ffffff", side);
  return (
    <group position={at} rotation={[0, yaw, 0]}>
      <Slab poly={rect(w, d)} paper={pt} t={0.02} uv={{ x0: -w / 2, y0: -d / 2, w, h: d }} position={[0, h, 0]} rotation={[-Math.PI / 2, 0, 0]} />
      {[0, 1, 2, 3].map((i) => {
        const ww = i % 2 ? d : w;
        const off = i % 2 ? w / 2 : d / 2;
        return (
          <group key={i} rotation={[0, (i * Math.PI) / 2, 0]}>
            <Slab poly={rect(ww, h, 0, h / 2)} paper={ps} t={0.02} uv={{ x0: -ww / 2, y0: 0, w: ww, h }} position={[0, 0, off - 0.01]} />
          </group>
        );
      })}
    </group>
  );
};

export { clamp };
