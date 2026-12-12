import * as THREE from "three";

/**
 * Builds one merged geometry per surface kind out of thousands of small parts: every
 * plank, tile and baluster. Each part keeps its own colour, its own texture offset, the
 * distance to its own edges (for worn corners) and a line id (for ink between parts),
 * so a whole room costs one draw call per material.
 */

export type RichMat =
  | "wood"
  | "plaster"
  | "floor"
  | "glaze"
  | "metal"
  | "plastic"
  | "cloth"
  | "curtain"
  | "paper"
  | "decal1"
  | "decal2"
  | "decal3"
  | "ware"
  | "sky"
  | "glass"
  | "ground"
  | "road"
  | "roof";

/**
 * Line weights for the ink pass, carried in aIdent.y. An edge takes the heavier weight of
 * the two parts that meet there, so a surface should only be as heavy as its own joints:
 * seams are surface hue at about 60% luma, ridges are plum at 4 to 5 px, hero is plum at
 * 9 to 14 px, for one or two near props per shot.
 */
export const LINE = { none: 0, seam: 0.4, ridge: 1, hero: 2.4 } as const;

type V3 = readonly [number, number, number];

type Common = {
  /** Euler rotation of the part around its own centre. */
  readonly rot?: V3;
  /** Parts sharing an id get no ink line between them. */
  readonly id?: number;
  /** One of LINE. Default LINE.ridge. */
  readonly line?: number;
  /** Texture repeats per world unit. */
  readonly tex?: number;
};

type BoxOpts = Common & {
  /** Maps the whole texture once onto each face, for tiles and pictures. */
  readonly tile?: boolean;
  /** Turns tile textures by quarter turns. */
  readonly turn?: number;
  /** Turns off the worn-corner distance. */
  readonly noWear?: boolean;
  /** Fixes the texture offset, so neighbouring parts continue one pattern. */
  readonly uvOffset?: readonly [number, number];
};

class Buckets {
  readonly position: number[] = [];
  readonly normal: number[] = [];
  readonly uv: number[] = [];
  readonly color: number[] = [];
  readonly face: number[] = [];
  readonly ident: number[] = [];
  readonly sway: number[] = [];
  readonly index: number[] = [];
  vertices = 0;
}

const fract = (x: number) => x - Math.floor(x);

const scratchMatrix = new THREE.Matrix4();
const scratchEuler = new THREE.Euler();
const scratchVec = new THREE.Vector3();
const scratchColor = new THREE.Color();

export class Kit {
  private buckets = new Map<RichMat, Buckets>();
  private nextId = 1;

  /** A fresh line id, for parts that should share one outline. */
  newId() {
    return this.nextId++;
  }

  private bucket(mat: RichMat) {
    let b = this.buckets.get(mat);
    if (!b) {
      b = new Buckets();
      this.buckets.set(mat, b);
    }
    return b;
  }

  private transformOf(center: V3, rot?: V3) {
    scratchEuler.set(rot?.[0] ?? 0, rot?.[1] ?? 0, rot?.[2] ?? 0);
    scratchMatrix.makeRotationFromEuler(scratchEuler);
    scratchMatrix.setPosition(center[0], center[1], center[2]);
    return scratchMatrix;
  }

  private colorOf(hex: string, lift: number) {
    scratchColor.set(hex);
    scratchColor.multiplyScalar(1 + lift);
    return scratchColor;
  }

  /** An axis-aligned box before rotation. Size in world units. */
  box(mat: RichMat, center: V3, size: V3, color: string, opts: BoxOpts = {}) {
    const b = this.bucket(mat);
    const id = opts.id ?? this.newId();
    const seed = fract(center[0] * 13.7 + center[1] * 91.3 + center[2] * 57.1);
    const lift = (seed - 0.5) * 0.1;
    const c = this.colorOf(color, lift);
    const offsetU = opts.uvOffset ? opts.uvOffset[0] : fract(seed * 47.3);
    const offsetV = opts.uvOffset ? opts.uvOffset[1] : fract(seed * 11.9);
    const m = this.transformOf(center, opts.rot);
    const [sx, sy, sz] = size;
    const h = [sx / 2, sy / 2, sz / 2];
    // Faces: +x, -x, +y, -y, +z, -z. (u axis, v axis, normal), u×v = n.
    const faces: { n: V3; u: V3; v: V3; du: number; dv: number; dn: number }[] = [
      { n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0], du: sz, dv: sy, dn: sx },
      { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0], du: sz, dv: sy, dn: sx },
      { n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1], du: sx, dv: sz, dn: sy },
      { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1], du: sx, dv: sz, dn: sy },
      { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0], du: sx, dv: sy, dn: sz },
      { n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0], du: sx, dv: sy, dn: sz },
    ];
    const tex = opts.tex ?? 1;
    for (const f of faces) {
      const base = b.vertices;
      const longU = f.du >= f.dv;
      for (const [cu, cv] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ] as const) {
        const px =
          f.n[0] * h[0] + f.u[0] * (cu - 0.5) * f.du + f.v[0] * (cv - 0.5) * f.dv;
        const py =
          f.n[1] * h[1] + f.u[1] * (cu - 0.5) * f.du + f.v[1] * (cv - 0.5) * f.dv;
        const pz =
          f.n[2] * h[2] + f.u[2] * (cu - 0.5) * f.du + f.v[2] * (cv - 0.5) * f.dv;
        scratchVec.set(px, py, pz).applyMatrix4(m);
        b.position.push(scratchVec.x, scratchVec.y, scratchVec.z);
        scratchVec.set(f.n[0], f.n[1], f.n[2]).transformDirection(m);
        b.normal.push(scratchVec.x, scratchVec.y, scratchVec.z);
        let tu: number;
        let tv: number;
        if (opts.tile) {
          const turn = (opts.turn ?? 0) % 4;
          tu = turn === 0 ? cu : turn === 1 ? cv : turn === 2 ? 1 - cu : 1 - cv;
          tv = turn === 0 ? cv : turn === 1 ? 1 - cu : turn === 2 ? 1 - cv : cu;
        } else if (longU) {
          tu = cu * f.du * tex + offsetU;
          tv = cv * f.dv * tex + offsetV;
        } else {
          tu = cv * f.dv * tex + offsetU;
          tv = cu * f.du * tex + offsetV;
        }
        b.uv.push(tu, tv);
        b.color.push(c.r, c.g, c.b);
        if (opts.noWear) {
          b.face.push(500, 500, 1000, 1000);
        } else {
          b.face.push(cu * f.du, cv * f.dv, f.du, f.dv);
        }
        b.ident.push(fract((id * 0.6180339887) % 1), opts.line ?? 1);
        b.sway.push(0);
      }
      b.index.push(base, base + 1, base + 2, base + 2, base + 1, base + 3);
      b.vertices += 4;
    }
    return id;
  }

  /** A cylinder along local y. */
  cyl(mat: RichMat, center: V3, rTop: number, rBottom: number, height: number, color: string, opts: Common & { readonly seg?: number } = {}) {
    const geo = new THREE.CylinderGeometry(rTop, rBottom, height, opts.seg ?? 16, 1);
    return this.geo(mat, geo, center, color, opts, { h: height });
  }

  /** Any three.js geometry. Its index and uv are kept. */
  geo(
    mat: RichMat,
    geometry: THREE.BufferGeometry,
    center: V3,
    color: string,
    opts: Common = {},
    info: { readonly h?: number } = {},
  ) {
    const b = this.bucket(mat);
    const id = opts.id ?? this.newId();
    const seed = fract(center[0] * 13.7 + center[1] * 91.3 + center[2] * 57.1);
    const c = this.colorOf(color, (seed - 0.5) * 0.08);
    const m = this.transformOf(center, opts.rot);
    const base = b.vertices;
    const pos = geometry.getAttribute("position") as THREE.BufferAttribute;
    const nor = geometry.getAttribute("normal") as THREE.BufferAttribute;
    const uv = geometry.getAttribute("uv") as THREE.BufferAttribute | undefined;
    const sway = geometry.getAttribute("aSway") as THREE.BufferAttribute | undefined;
    const tex = opts.tex ?? 1;
    const offU = fract(seed * 47.3);
    const offV = fract(seed * 11.9);
    const h = info.h ?? 0;
    for (let i = 0; i < pos.count; i++) {
      scratchVec.fromBufferAttribute(pos, i);
      const localY = scratchVec.y;
      scratchVec.applyMatrix4(m);
      b.position.push(scratchVec.x, scratchVec.y, scratchVec.z);
      scratchVec.fromBufferAttribute(nor, i).transformDirection(m);
      b.normal.push(scratchVec.x, scratchVec.y, scratchVec.z);
      if (uv) b.uv.push(uv.getX(i) * tex + offU, uv.getY(i) * tex + offV);
      else b.uv.push(0, 0);
      b.color.push(c.r, c.g, c.b);
      if (h > 0) b.face.push(500, localY + h / 2, 1000, h);
      else b.face.push(500, 500, 1000, 1000);
      b.ident.push(fract((id * 0.6180339887) % 1), opts.line ?? 1);
      b.sway.push(sway ? sway.getX(i) : 0);
    }
    const idx = geometry.getIndex();
    if (idx) {
      for (let i = 0; i < idx.count; i++) b.index.push(base + idx.getX(i));
    } else {
      for (let i = 0; i < pos.count; i++) b.index.push(base + i);
    }
    b.vertices += pos.count;
    return id;
  }

  /** One finished geometry per material. */
  build(): Map<RichMat, THREE.BufferGeometry> {
    const out = new Map<RichMat, THREE.BufferGeometry>();
    for (const [mat, b] of this.buckets) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(b.position, 3));
      g.setAttribute("normal", new THREE.Float32BufferAttribute(b.normal, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(b.uv, 2));
      g.setAttribute("color", new THREE.Float32BufferAttribute(b.color, 3));
      g.setAttribute("aFace", new THREE.Float32BufferAttribute(b.face, 4));
      g.setAttribute("aIdent", new THREE.Float32BufferAttribute(b.ident, 2));
      g.setAttribute("aSway", new THREE.Float32BufferAttribute(b.sway, 1));
      g.setIndex(b.index);
      out.set(mat, g);
    }
    return out;
  }

  counts() {
    let parts = 0;
    let tris = 0;
    for (const b of this.buckets.values()) {
      parts += b.vertices;
      tris += b.index.length / 3;
    }
    return { vertices: parts, tris };
  }
}
