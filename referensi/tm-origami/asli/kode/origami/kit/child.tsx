/**
 * Anak kertas: tokoh origami yang dirakit dari bagian terlipat.
 * - kaki & lengan: tabung kertas tiga sisi (prisma), lipatannya terbaca sebagai patahan tajam;
 * - baju: rok berlipit (frustum 8 lipit gunung-lembah), dalamnya putih (punggung kertas);
 * - kepala: kotak kertas dengan bekas lipatan diagonal (seperti balon kertas), wajah digambar tinta;
 * - rambut: lembar kami hitam yang dilipat menutup kepala, poni bergerigi, punggung putih terlihat di tepi.
 * Lengan memakai IK dua tulang: kamu memberi TITIK tangan, siku dihitung sendiri. Jadi tangan benar-benar
 * memegang benda: posisikan benda di `handWorld(...)`.
 * Koordinat lokal: kaki di y = 0, menghadap +z.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { Hinge, Slab, PleatShell } from "./fold";
import { drawCrease, kamiMat, KAMI, paintedTexture, paper, pleatGeometry, prismGeometry, type P2 } from "./paper";
import { add, cross, len, mul, norm, sub, type V3 } from "./motion";

export type Face = "focus" | "joy" | "wow" | "happy" | "blink" | "calm";

export type ChildPose = {
  /** titik tangan kanan & kiri di koordinat lokal anak */
  handR: V3;
  handL: V3;
  /** kepala: yaw (kiri-kanan), pitch (+ menunduk), tilt */
  head: V3;
  /** badan: condong ke depan (rad), putar (rad), naik-turun (satuan) */
  lean: number;
  twist: number;
  bob: number;
  face: Face;
  /** arah bola mata -1..1 */
  look?: [number, number];
};

export const CHILD = {
  legH: 0.42,
  hipY: 0.42,
  bodyH: 0.48,
  shoulderY: 0.86,
  shoulderX: 0.17,
  upper: 0.28,
  lower: 0.27,
  headY: 0.92, // dasar kepala
  headS: 0.36, // tinggi kepala (untuk arah pandang)
};

/**
 * Kepala = balon kertas segi delapan: profil diputar 8 sisi, normal datar per segi (lipatan terbaca).
 * Pita tegak di tengah (y HEAD_Y0..HEAD_Y1) jadi tiga muka depan datar; wajah = lembar kertas tiga panel
 * yang ditekuk mengikuti muka itu (garis tekuk = garis lipat), jadi wajah tetap utuh dari samping.
 */
const HEAD_R = 0.2;
const HEAD_N = 10;
const HEAD_Y0 = 0.07;
const HEAD_Y1 = 0.27;
const HEAD_PROFILE: [number, number][] = [
  [0.001, 0],
  [0.125, 0.006],
  [HEAD_R, HEAD_Y0],
  [HEAD_R, HEAD_Y1],
  [0.18, 0.315],
  [0.12, 0.35],
  [0.001, 0.36],
];
const FACET_W = 2 * HEAD_R * Math.sin(Math.PI / HEAD_N);
const FACET_C = HEAD_R * Math.cos(Math.PI / HEAD_N);
const FACE_BOX = { x0: -1.5 * FACET_W, y0: HEAD_Y0 + 0.004, w: 3 * FACET_W, h: HEAD_Y1 - HEAD_Y0 - 0.008 };

const latheCache = new Map<string, THREE.BufferGeometry>();
/** Benda putar bersegi (normal datar). phi = 0 menghadap +z; segi ke-0 berpusat di +z. */
export const facetLathe = (profile: [number, number][], n: number, from = 0, count = n) => {
  const key = JSON.stringify([profile, n, from, count]);
  if (!latheCache.has(key)) {
    const step = (Math.PI * 2) / n;
    const g = new THREE.LatheGeometry(
      profile.map(([x, y]) => new THREE.Vector2(x, y)),
      count,
      -step / 2 + from * step,
      count * step,
    ).toNonIndexed();
    g.computeVertexNormals();
    latheCache.set(key, g);
  }
  return latheCache.get(key)!;
};

/** Lembar tiga panel di depan kepala (tengah + dua sayap ditekuk 45 derajat). */
const ThreePanel: React.FC<{ polys: [P2[], P2[], P2[]]; pp: ReturnType<typeof paper>; z: number; t?: number; uv?: { x0: number; y0: number; w: number; h: number } }> = ({ polys, pp, z, t = 0.006, uv }) => {
  const a = (Math.PI * 2) / HEAD_N;
  return (
    <>
      <Slab poly={polys[1]} paper={pp} t={t} uv={uv} position={[0, 0, z]} />
      <Hinge p={[FACET_W / 2, 0, z]} d={[0, 1, 0]} angle={a}>
        <Slab poly={polys[2]} paper={pp} t={t} uv={uv} position={[0, 0, z]} />
      </Hinge>
      <Hinge p={[-FACET_W / 2, 0, z]} d={[0, 1, 0]} angle={-a}>
        <Slab poly={polys[0]} paper={pp} t={t} uv={uv} position={[0, 0, z]} />
      </Hinge>
    </>
  );
};

/** Potong poligon di x (untuk membagi pola datar ke tiga panel). */
const clipX = (poly: P2[], lo: number, hi: number): P2[] => {
  const clip = (pts: P2[], inside: (p: P2) => boolean, xc: number): P2[] => {
    const out: P2[] = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const q = pts[(i + 1) % pts.length];
      const pi = inside(p);
      const qi = inside(q);
      if (pi) out.push(p);
      if (pi !== qi) {
        const t = (xc - p[0]) / (q[0] - p[0]);
        out.push([xc, p[1] + (q[1] - p[1]) * t]);
      }
    }
    return out;
  };
  return clip(clip(poly, (p) => p[0] >= lo, lo), (p) => p[0] <= hi, hi);
};
const split3 = (poly: P2[]): [P2[], P2[], P2[]] => [
  clipX(poly, -9, -FACET_W / 2),
  clipX(poly, -FACET_W / 2, FACET_W / 2),
  clipX(poly, FACET_W / 2, 9),
];

const SHIRT = KAMI.mustard;
const SHORTS = KAMI.indigo;

/** Sendi bahu di lokal anak, sudah termasuk condong, putar, dan naik-turun badan. */
const bodyMatrix = (pose: ChildPose) => {
  const m = new THREE.Matrix4();
  const hip = new THREE.Matrix4().makeTranslation(0, CHILD.hipY + pose.bob, 0);
  const rot = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pose.lean, pose.twist, 0, "YXZ"));
  const back = new THREE.Matrix4().makeTranslation(0, -CHILD.hipY, 0);
  m.multiply(hip).multiply(rot).multiply(back);
  return m;
};
const apply = (m: THREE.Matrix4, v: V3): V3 => {
  const p = new THREE.Vector3(...v).applyMatrix4(m);
  return [p.x, p.y, p.z];
};
export const shoulderOf = (pose: ChildPose, side: 1 | -1): V3 => apply(bodyMatrix(pose), [side * CHILD.shoulderX, CHILD.shoulderY, 0]);

/** IK dua tulang. side: 1 = kiri (+x), -1 = kanan (-x). Kembalikan siku dan tangan (tangan bisa dipendekkan). */
export const solveArm = (pose: ChildPose, side: 1 | -1) => {
  const S = shoulderOf(pose, side);
  const target = side === 1 ? pose.handL : pose.handR;
  const L1 = CHILD.upper;
  const L2 = CHILD.lower;
  let dv = sub(target, S);
  let d = len(dv);
  const maxD = (L1 + L2) * 0.995;
  if (d > maxD) {
    dv = mul(dv, maxD / d);
    d = maxD;
  }
  d = Math.max(d, 0.08);
  const dir = norm(dv);
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  // siku mengarah ke luar-bawah-belakang
  const pole: V3 = [side * 0.8, -0.5, -0.6];
  const pp = norm(sub(pole, mul(dir, pole[0] * dir[0] + pole[1] * dir[1] + pole[2] * dir[2])));
  const E = add(add(S, mul(dir, a)), mul(pp, h));
  const P = add(S, dv);
  return { S, E, P };
};

/** Titik tangan di dunia, untuk menaruh benda yang dipegang. */
export const handWorld = (pose: ChildPose, side: 1 | -1, at: V3, yaw: number): V3 => {
  const { P } = solveArm(pose, side);
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return [at[0] + P[0] * c + P[2] * s, at[1] + P[1], at[2] - P[0] * s + P[2] * c];
};

const DOWN = new THREE.Vector3(0, -1, 0);
const Bone: React.FC<{ from: V3; to: V3; mat: THREE.Material; r: number }> = ({ from, to, mat, r }) => {
  const v = sub(to, from);
  const L = len(v);
  const q = new THREE.Quaternion().setFromUnitVectors(DOWN, new THREE.Vector3(...v).normalize());
  return (
    <group position={from} quaternion={q}>
      <mesh geometry={prismGeometry(r, L + r * 0.6, 3)} material={mat} castShadow receiveShadow position={[0, r * 0.3, 0]} />
    </group>
  );
};

/** Tangan: segi empat kertas dilipat dua (seperti sarung tangan), arah dari siku. */
const Hand: React.FC<{ at: V3; from: V3; pp: ReturnType<typeof paper> }> = ({ at, from, pp }) => {
  const v = norm(sub(at, from));
  const q = new THREE.Quaternion().setFromUnitVectors(DOWN, new THREE.Vector3(...v));
  const s = 0.055;
  const tri: P2[] = [
    [0, 0.01],
    [s, -s * 1.3],
    [0, -s * 2.0],
  ];
  return (
    <group position={at} quaternion={q}>
      <group rotation={[0, 0.5, 0]}>
        <Slab poly={tri} paper={pp} t={0.012} />
      </group>
      <group rotation={[0, Math.PI - 0.5, 0]}>
        <Slab poly={tri} paper={pp} t={0.012} />
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------
// Wajah (tinta di kertas)

const faceTex = (face: Face, look: [number, number]) => {
  const lx = Math.round(look[0] * 2) / 2;
  const ly = Math.round(look[1] * 2) / 2;
  // kanvas 1 px = 1/1000 satuan; x tengah = 0, garis tekuk di +-FACET_W/2
  const W = Math.round(FACE_BOX.w * 1000);
  const H = Math.round(FACE_BOX.h * 1000);
  const cx = W / 2;
  const fy = (y: number) => (FACE_BOX.y0 + FACE_BOX.h - y) * 1000; // y kepala -> piksel
  return paintedTexture(`face2-${face}-${lx}-${ly}`, W, H, (g) => {
    g.fillStyle = KAMI.skin;
    g.fillRect(0, 0, W, H);
    // garis tekuk di dua sisi muka tengah
    for (const s of [-1, 1]) drawCrease(g, cx + s * FACET_W * 500, 0, cx + s * FACET_W * 500, H, 1, 0.6);
    // pipi (di panel samping, ikut tertekuk)
    g.fillStyle = "rgba(236,104,104,0.5)";
    for (const s of [-1, 1]) {
      g.beginPath();
      g.ellipse(cx + s * 92, fy(0.128), 24, 15, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = KAMI.ink;
    g.fillStyle = KAMI.ink;
    g.lineCap = "round";
    g.lineJoin = "round";
    const ex = [cx - 40, cx + 40];
    const ey = fy(0.168);
    const px = lx * 6;
    const py = -ly * 6;
    if (face === "happy" || face === "blink") {
      g.lineWidth = 8;
      for (const x of ex) {
        g.beginPath();
        if (face === "happy") g.arc(x, ey + 8, 16, Math.PI * 1.1, Math.PI * 1.9);
        else {
          g.moveTo(x - 15, ey + 2);
          g.quadraticCurveTo(x, ey + 11, x + 15, ey + 2);
        }
        g.stroke();
      }
    } else {
      const ry = face === "wow" ? 27 : face === "focus" ? 22 : 25;
      for (const x of ex) {
        g.fillStyle = "#fffdf6";
        g.beginPath();
        g.ellipse(x, ey, 19, ry, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = KAMI.ink;
        g.beginPath();
        g.ellipse(x + px, ey + py + (face === "focus" ? 6 : 2), 14, ry * 0.72, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.arc(x + px - 5, ey + py - 7, 5, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.arc(x + px + 4, ey + py + 7, 2.5, 0, Math.PI * 2);
        g.fill();
      }
      if (face === "focus") {
        // kelopak sedikit turun: sedang berkonsentrasi
        g.fillStyle = KAMI.skin;
        for (const x of ex) g.fillRect(x - 24, ey - 34, 48, 24);
        g.lineWidth = 5;
        g.strokeStyle = KAMI.ink;
        for (const x of ex) {
          g.beginPath();
          g.moveTo(x - 19, ey - 10);
          g.lineTo(x + 19, ey - 10);
          g.stroke();
        }
      }
    }
    // alis
    g.lineWidth = 6;
    g.strokeStyle = KAMI.ink;
    for (const [i, x] of ex.entries()) {
      const up = face === "wow" ? -10 : face === "joy" || face === "happy" ? -5 : 0;
      const tilt = face === "focus" ? (i === 0 ? 5 : -5) : 0;
      g.beginPath();
      g.moveTo(x - 14, ey - 38 + up + tilt);
      g.quadraticCurveTo(x, ey - 45 + up, x + 14, ey - 38 + up - tilt);
      g.stroke();
    }
    // mulut
    const my = fy(0.112);
    g.fillStyle = "#8a2f35";
    g.strokeStyle = KAMI.ink;
    g.lineWidth = 5;
    if (face === "joy" || face === "happy") {
      g.beginPath();
      g.moveTo(cx - 26, my - 6);
      g.quadraticCurveTo(cx, my + 38, cx + 26, my - 6);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = "#e9707a";
      g.beginPath();
      g.ellipse(cx, my + 14, 11, 6, 0, 0, Math.PI * 2);
      g.fill();
    } else if (face === "wow") {
      g.beginPath();
      g.ellipse(cx, my + 4, 12, 16, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    } else if (face === "focus") {
      g.beginPath();
      g.moveTo(cx - 16, my);
      g.quadraticCurveTo(cx, my + 8, cx + 16, my - 3);
      g.stroke();
      // ujung lidah: serius sekali
      g.fillStyle = "#e9707a";
      g.beginPath();
      g.ellipse(cx + 13, my + 4, 7, 6, 0.3, 0, Math.PI * 2);
      g.fill();
    } else {
      g.beginPath();
      g.moveTo(cx - 18, my - 2);
      g.quadraticCurveTo(cx, my + 16, cx + 18, my - 2);
      g.stroke();
    }
  }, 0.7);
};

const HAIR = "#5e3c2d";
// rambut: tutup kepala (semua segi) + rambut belakang/samping model bob (5 segi belakang) + poni tiga panel
const CAP_PROFILE: [number, number][] = [
  [HEAD_R + 0.013, HEAD_Y1 - 0.012],
  [HEAD_R + 0.013, HEAD_Y1 + 0.012],
  [0.19, 0.32],
  [0.13, 0.362],
  [0.001, 0.376],
];
const BACK_PROFILE: [number, number][] = [
  [HEAD_R + 0.014, 0.1],
  [HEAD_R + 0.014, HEAD_Y1 + 0.005],
];
// keliman bawah rambut dilipat keluar: punggung putih terlihat
const HEM_PROFILE: [number, number][] = [
  [HEAD_R + 0.012, 0.102],
  [HEAD_R + 0.026, 0.088],
];
const FRINGE: P2[] = [
  [-1.5 * FACET_W - 0.004, HEAD_Y1 + 0.016],
  [1.5 * FACET_W + 0.004, HEAD_Y1 + 0.016],
  [1.5 * FACET_W + 0.004, 0.19],
  [0.13, 0.228],
  [0.085, 0.242],
  [0.05, 0.226],
  [0.012, 0.246],
  [-0.03, 0.23],
  [-0.075, 0.248],
  [-0.12, 0.236],
  [-1.5 * FACET_W - 0.004, 0.226],
];
// sudut poni yang dilipat balik (segitiga putih)
const DOG_EAR: P2[] = [
  [0.135, 0.227],
  [1.5 * FACET_W + 0.004, 0.191],
  [1.5 * FACET_W + 0.004, 0.238],
];

export const PaperChild: React.FC<{ pose: ChildPose; position: V3; yaw: number }> = ({ pose, position, yaw }) => {
  const mats = useMemo(() => {
    return {
      shirtOut: kamiMat(SHIRT, { glow: 0.12 }),
      shirtIn: kamiMat("#fbf4e3", { side: THREE.BackSide, glow: 0.15 }),
      shorts: kamiMat(SHORTS, { glow: 0.1 }),
      skin: kamiMat(KAMI.skin, { glow: 0.14 }),
      sleeve: kamiMat(SHIRT, { glow: 0.12 }),
      skinPaper: paper(KAMI.skin),
      hairOut: kamiMat(HAIR, { glow: 0.1 }),
      hairIn: kamiMat("#f6f0e2", { side: THREE.BackSide, glow: 0.2 }),
      hem: kamiMat("#f6f0e2", { side: THREE.DoubleSide, glow: 0.2 }),
      hair: paper(HAIR, undefined, "#f6f0e2", 0.1),
      white: paper("#f6f0e2", undefined, "#f6f0e2", 0.2),
      shoe: paper(KAMI.vermilion),
    };
  }, []);
  const look = pose.look ?? [0, 0];
  const face = faceTex(pose.face, look);
  const facePaper = paper("#ffffff", face, KAMI.skin, 0.14, false);
  const body = bodyMatrix(pose);
  const bodyPos = new THREE.Vector3();
  const bodyQ = new THREE.Quaternion();
  const bodyS = new THREE.Vector3();
  body.decompose(bodyPos, bodyQ, bodyS);
  const armR = solveArm(pose, -1);
  const armL = solveArm(pose, 1);
  const faceRect: P2[] = [
    [FACE_BOX.x0, FACE_BOX.y0],
    [FACE_BOX.x0 + FACE_BOX.w, FACE_BOX.y0],
    [FACE_BOX.x0 + FACE_BOX.w, FACE_BOX.y0 + FACE_BOX.h],
    [FACE_BOX.x0, FACE_BOX.y0 + FACE_BOX.h],
  ];
  return (
    <group position={position} rotation={[0, yaw, 0]}>
      {/* kaki: tabung tiga sisi, berdiri di lantai (tidak tembus) */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.085, CHILD.legH, 0]}>
          <mesh geometry={prismGeometry(0.06, CHILD.legH - 0.03, 3)} material={mats.shorts} castShadow receiveShadow rotation={[0, Math.PI / 6, 0]} />
          <group position={[0, -CHILD.legH + 0.031, 0.03]} rotation={[-Math.PI / 2, 0, 0]}>
            <Slab poly={[[-0.06, 0.06], [0.06, 0.06], [0.05, -0.08], [0, -0.11], [-0.05, -0.08]]} paper={mats.shoe} t={0.03} />
          </group>
        </group>
      ))}
      {/* badan: condong/putar di pinggul */}
      <group position={bodyPos.toArray() as V3} quaternion={bodyQ}>
        <PleatShell geo={pleatGeometry(0.27, 0.13, CHILD.bodyH, 8, 0.16)} outer={mats.shirtOut} inner={mats.shirtIn} position={[0, CHILD.hipY - 0.06, 0]} />
        {/* kerah: segitiga kertas putih terlipat */}
        <group position={[0, CHILD.hipY + CHILD.bodyH - 0.07, 0.115]} rotation={[-0.35, 0, 0]}>
          <Slab poly={[[-0.09, 0.02], [0.09, 0.02], [0, -0.08]]} paper={paper(KAMI.white)} t={0.01} />
        </group>
        {/* leher pendek */}
        <mesh geometry={prismGeometry(0.06, 0.08, 6)} material={mats.skin} position={[0, CHILD.headY + 0.04, 0]} castShadow />
        {/* kepala: balon kertas segi delapan + wajah tiga panel + rambut terlipat */}
        <group position={[0, CHILD.headY, 0]} rotation={[pose.head[1], pose.head[0], pose.head[2], "YXZ"]}>
          <mesh geometry={facetLathe(HEAD_PROFILE, HEAD_N)} material={mats.skin} castShadow receiveShadow />
          <ThreePanel polys={split3(faceRect)} pp={facePaper} z={FACET_C + 0.004} uv={FACE_BOX} />
          {/* tutup rambut: luar coklat tua, dalam putih (punggung kertas) */}
          <mesh geometry={facetLathe(CAP_PROFILE, HEAD_N)} material={mats.hairOut} castShadow />
          <mesh geometry={facetLathe(CAP_PROFILE, HEAD_N)} material={mats.hairIn} />
          <mesh geometry={facetLathe(BACK_PROFILE, HEAD_N, 2, 7)} material={mats.hairOut} castShadow />
          <mesh geometry={facetLathe(BACK_PROFILE, HEAD_N, 2, 7)} material={mats.hairIn} />
          <mesh geometry={facetLathe(HEM_PROFILE, HEAD_N, 2, 7)} material={mats.hem} />
          {/* poni: selembar kertas tiga panel, satu sudut dilipat balik (putih) */}
          <ThreePanel polys={split3(FRINGE)} pp={mats.hair} z={FACET_C + 0.016} t={0.01} />
          <ThreePanel polys={split3(DOG_EAR)} pp={mats.white} z={FACET_C + 0.024} t={0.006} />
          {/* jambul kecil: lembar dilipat dua berdiri di ubun-ubun */}
          <group position={[0.02, 0.365, -0.02]} rotation={[0.25, 0.4, 0.15]}>
            {[1, -1].map((s) => (
              <group key={s} rotation={[0, s * 0.45, 0]}>
                <Slab poly={[[0, 0], [0.07, 0.02], [0.02, 0.085]]} paper={mats.hair} t={0.008} />
              </group>
            ))}
          </group>
        </group>
      </group>
      {/* lengan (lokal anak, karena IK sudah memperhitungkan badan) */}
      {[armR, armL].map((a, i) => (
        <group key={i}>
          <Bone from={a.S} to={a.E} mat={mats.sleeve} r={0.045} />
          <Bone from={a.E} to={a.P} mat={mats.skin} r={0.034} />
          <Hand at={a.P} from={a.E} pp={mats.skinPaper} />
        </group>
      ))}
    </group>
  );
};

/** Pose dasar berdiri. */
export const STAND: ChildPose = {
  handR: [-0.24, 0.42, 0.05],
  handL: [0.24, 0.42, 0.05],
  head: [0, 0, 0],
  lean: 0,
  twist: 0,
  bob: 0,
  face: "calm",
};

/** Arah kepala (yaw, pitch) supaya anak memandang titik dunia `p`. */
export const lookAtHead = (childAt: V3, yaw: number, p: V3, maxYaw = 1.0, maxPitch = 0.7): [number, number] => {
  const head: V3 = [childAt[0], childAt[1] + CHILD.headY + CHILD.headS / 2, childAt[2]];
  const d = sub(p, head);
  // ke lokal anak
  const c = Math.cos(-yaw);
  const s = Math.sin(-yaw);
  const lx = d[0] * c + d[2] * s;
  const lz = -d[0] * s + d[2] * c;
  const hy = Math.atan2(lx, lz);
  const hp = -Math.atan2(d[1], Math.hypot(lx, lz));
  return [Math.max(-maxYaw, Math.min(maxYaw, hy)), Math.max(-maxPitch, Math.min(maxPitch, hp))];
};

export { cross };
