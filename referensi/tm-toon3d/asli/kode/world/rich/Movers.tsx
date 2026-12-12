import { useMemo } from "react";
import * as THREE from "three";
import { Kit } from "./kit";

type V3 = readonly [number, number, number];

/** A thing that moves through a set: a vehicle, a barrier arm, a train. Everything from the frame number. */
export type Mover = {
  readonly id: string;
  readonly build: (k: Kit) => void;
  readonly at: (frame: number) => { readonly pos: V3; readonly yaw?: number; readonly roll?: number; readonly pitch?: number };
  /** Self-lit parts: headlights, siren bars. Their colour comes from the frame. */
  readonly lamps?: readonly { readonly at: V3; readonly size: V3; readonly colour: (frame: number) => string }[];
};

/** Plain lit geometry, so a shot can have things that move without rebuilding the set. */
export const Movers: React.FC<{ readonly movers: readonly Mover[]; readonly frame: number }> = ({ movers, frame }) => {
  const parts = useMemo(
    () =>
      movers.map((m) => {
        const k = new Kit();
        m.build(k);
        return [...k.build().values()];
      }),
    [movers],
  );
  const material = useMemo(() => new THREE.MeshLambertMaterial({ vertexColors: true }), []);
  return (
    <>
      {movers.map((m, i) => {
        const p = m.at(frame);
        return (
          <group key={m.id} position={[p.pos[0], p.pos[1], p.pos[2]]} rotation={[p.pitch ?? 0, p.yaw ?? 0, p.roll ?? 0]}>
            {parts[i].map((g, n) => (
              <mesh key={n} geometry={g} material={material} />
            ))}
            {(m.lamps ?? []).map((l, n) => (
              <mesh key={`l${n}`} position={[l.at[0], l.at[1], l.at[2]]}>
                <boxGeometry args={[l.size[0], l.size[1], l.size[2]]} />
                <meshBasicMaterial color={l.colour(frame)} toneMapped={false} />
              </mesh>
            ))}
          </group>
        );
      })}
    </>
  );
};
