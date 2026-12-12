import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useState } from "react";
import { continueRender, delayRender, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Paint, useLineColor } from "./Paint";
import { Surface } from "./surfaces";

/** Ink for 2D drawings with no rig of their own. Props take theirs from the rig. */
export const INK = "#17112B";

let gradient: THREE.DataTexture | null = null;

/**
 * A smooth light ramp for anything still on meshToonMaterial. Flat steps are
 * gone: hard edges now come only from ink and cast shadows.
 */
export const toonSteps = () => {
  if (!gradient) {
    const size = 32;
    const data = new Uint8Array(size * 4);
    for (let i = 0; i < size; i++) {
      const t = i / (size - 1);
      const v = Math.round(255 * (0.62 + 0.38 * t * t * (3 - 2 * t)));
      data.set([v, v, v, 255], i * 4);
    }
    gradient = new THREE.DataTexture(data, size, 1, THREE.RGBAFormat);
    gradient.minFilter = THREE.LinearFilter;
    gradient.magFilter = THREE.LinearFilter;
    gradient.needsUpdate = true;
  }
  return gradient;
};

type V3 = [number, number, number];

type ShapeProps = {
  readonly position?: V3;
  readonly rotation?: V3;
  readonly color?: string;
  readonly map?: THREE.Texture | null;
  /** Width of the outline. 0 turns it off. */
  readonly line?: number;
  readonly shadow?: boolean;
  /** Painted detail over the colour. */
  readonly surface?: Surface | null;
  /** 0 to 1. How strongly the painted detail shows. */
  readonly strength?: number;
  /** Soft large-scale tone variation. */
  readonly mottle?: number;
  /** 0 to 1. Keeps the surface's own colour regardless of light. */
  readonly selfLit?: number;
};

/** Grain runs along the longest side, the way boards are cut. */
const longestAxis = (size: V3): V3 => {
  const i = size.indexOf(Math.max(size[0], size[1], size[2]));
  return [i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0];
};

const hash = (p: V3 | undefined) => (p ? p[0] * 3.1 + p[1] * 1.7 + p[2] * 2.3 : 0);

/** Prop outline: an inverted hull in the surface's own dark hue, lit like everything else. */
const Hull: React.FC<{ readonly color: string; readonly children: React.ReactNode }> = ({ color, children }) => {
  const ink = useLineColor(color);
  return (
    <mesh>
      {children}
      <Paint color={ink} line side={THREE.BackSide} />
    </mesh>
  );
};

export const Block: React.FC<ShapeProps & { readonly size: V3 }> = ({
  size,
  position,
  rotation,
  color = "#ffffff",
  map = null,
  line = 0.025,
  shadow = true,
  surface = null,
  strength,
  mottle = 0,
  selfLit = 0,
}) => (
  <group position={position} rotation={rotation}>
    <mesh castShadow={shadow} receiveShadow>
      <boxGeometry args={size} />
      <Paint
        color={color}
        map={map}
        surface={surface}
        strength={strength}
        axis={longestAxis(size)}
        mottle={mottle}
        seed={hash(position)}
        selfLit={selfLit}
      />
    </mesh>
    {line > 0 ? (
      <Hull color={color}>
        <boxGeometry args={[size[0] + line * 2, size[1] + line * 2, size[2] + line * 2]} />
      </Hull>
    ) : null}
  </group>
);

export const Cyl: React.FC<
  ShapeProps & { readonly top: number; readonly bottom?: number; readonly height: number }
> = ({
  top,
  bottom = top,
  height,
  position,
  rotation,
  color = "#ffffff",
  map = null,
  line = 0.022,
  shadow = true,
  surface = null,
  strength,
  mottle = 0,
  selfLit = 0,
}) => (
  <group position={position} rotation={rotation}>
    <mesh castShadow={shadow} receiveShadow>
      <cylinderGeometry args={[top, bottom, height, 28]} />
      <Paint
        color={color}
        map={map}
        surface={surface}
        strength={strength}
        axis={[0, 1, 0]}
        mottle={mottle}
        seed={hash(position)}
        selfLit={selfLit}
      />
    </mesh>
    {line > 0 ? (
      <Hull color={color}>
        <cylinderGeometry args={[top + line, bottom + line, height + line * 0.4, 28]} />
      </Hull>
    ) : null}
  </group>
);

export const Ball: React.FC<ShapeProps & { readonly radius: number }> = ({
  radius,
  position,
  color = "#ffffff",
  line = 0.022,
  shadow = true,
  mottle = 0,
  selfLit = 0,
}) => (
  <group position={position}>
    <mesh castShadow={shadow} receiveShadow>
      <sphereGeometry args={[radius, 24, 18]} />
      <Paint color={color} mottle={mottle} selfLit={selfLit} />
    </mesh>
    {line > 0 ? (
      <Hull color={color}>
        <sphereGeometry args={[radius + line, 24, 18]} />
      </Hull>
    ) : null}
  </group>
);

export type Shot = { pos: V3; look: V3; fov: number; roll?: number };

/** Points the camera. Runs from the frame number, so renders stay exact. */
export const Rig: React.FC<Shot> = ({ pos, look, fov, roll = 0 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.fov = fov;
    camera.near = 0.05;
    camera.far = 80;
    camera.lookAt(look[0], look[1], look[2]);
    camera.rotateZ(roll);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }, [camera, pos, look, fov, roll]);
  return null;
};

/**
 * Put last inside every canvas. Draws after the whole scene has updated for this
 * frame, so a video frame can never capture the picture from the frame before.
 */
export const FrameSync: React.FC = () => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const frame = useCurrentFrame();
  useLayoutEffect(() => {
    gl.render(scene, camera);
  }, [gl, scene, camera, frame]);
  return null;
};

/** Canvas settings shared by every 3D scene. */
export const GL = { preserveDrawingBuffer: true, antialias: true } as const;

/** A soft ball of light that always faces the camera. No hard core, so it never reads as a disc. */
export const Glow: React.FC<{
  readonly position: V3;
  readonly size: number;
  readonly color?: string;
  readonly opacity?: number;
}> = ({ position, size, color = "#FFB765", opacity = 1 }) => {
  const map = usePainted(128, 128, (ctx, w) => {
    const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, "rgba(255,255,255,0.7)");
    g.addColorStop(0.18, "rgba(255,255,255,0.36)");
    g.addColorStop(0.5, "rgba(255,255,255,0.09)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, w);
  });
  return (
    <sprite position={position} scale={[size, size, 1]}>
      <spriteMaterial
        map={map}
        color={color}
        opacity={opacity}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </sprite>
  );
};

type Painter = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

/** A texture painted in code. Waits for fonts so text never renders in a fallback. */
export const usePainted = (
  w: number,
  h: number,
  paint: Painter,
  options: { repeat?: [number, number]; key?: string } = {},
) => {
  const { repeat, key = "" } = options;
  const canvas = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }, [w, h]);
  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    if (repeat) {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeat[0], repeat[1]);
    }
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvas]);
  const [handle] = useState(() => delayRender("Painting texture"));
  const advance = useThree((s) => s.advance);

  useLayoutEffect(() => {
    const repaint = () => {
      const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
      ctx.clearRect(0, 0, w, h);
      paint(ctx, w, h);
      texture.needsUpdate = true;
    };
    repaint();
    // Paint again once fonts arrive, so text never stays in a fallback font.
    const finish = () => {
      repaint();
      // Remotion draws on demand, so draw once more with the finished texture.
      advance(performance.now() / 1000);
      continueRender(handle);
    };
    document.fonts.load('800 60px "Barlow"').then(finish, finish);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvas, key]);

  return texture;
};

/** A flat picture on a wall: calendars, signs, door numbers. */
export const Decal: React.FC<{
  readonly size: [number, number];
  readonly position: V3;
  readonly rotation?: V3;
  readonly px?: number;
  readonly paint: Painter;
  readonly paintKey?: string;
  /** Ignores all light. Keep this for floating labels. */
  readonly lit?: boolean;
  /** 0 to 1. A surface in the set that stays readable in the dark. */
  readonly selfLit?: number;
}> = ({ size, position, rotation, px = 256, paint, paintKey, lit = false, selfLit = 0 }) => {
  const w = Math.round(size[0] * px);
  const h = Math.round(size[1] * px);
  const map = usePainted(w, h, paint, { key: paintKey });
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      {lit ? (
        <meshBasicMaterial map={map} transparent toneMapped={false} />
      ) : (
        <Paint map={map} transparent selfLit={selfLit} />
      )}
    </mesh>
  );
};
