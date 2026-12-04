import React, { useMemo } from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

/* ---------------------------------- camera rig ---------------------------------- */
export const Rig: React.FC<{
  pos: [number, number, number];
  look?: [number, number, number];
  fov?: number;
}> = ({ pos, look = [0, 0, 0], fov }) => {
  const { camera } = useThree();
  if (fov) (camera as THREE.PerspectiveCamera).fov = fov;
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(look[0], look[1], look[2]);
  camera.updateProjectionMatrix();
  return null;
};

/* ---------------------------------- helpers ---------------------------------- */
export const upQuat = (dir: THREE.Vector3) =>
  new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());

/* ---------------------------------- membrane blob ---------------------------------- */
export const Blob: React.FC<{
  r?: number;
  color?: string;
  opacity?: number;
  seg?: number;
  emissive?: number;
  flat?: boolean;
}> = ({ r = 1, color = "#22D3EE", opacity = 0.14, seg = 20, emissive = 0.25, flat = false }) => (
  <mesh>
    <sphereGeometry args={[r, seg, seg]} />
    <meshStandardMaterial
      color={color}
      emissive={color}
      emissiveIntensity={emissive}
      transparent
      opacity={opacity}
      roughness={0.35}
      metalness={0.1}
      depthWrite={false}
      side={flat ? THREE.BackSide : THREE.DoubleSide}
    />
  </mesh>
);

export const CellMembrane: React.FC<{ r?: number; color?: string; opacity?: number }> = ({
  r = 1,
  color = "#22D3EE",
  opacity = 0.16,
}) => (
  <group>
    <Blob r={r} color={color} opacity={opacity} seg={22} />
    <Blob r={r * 1.035} color={color} opacity={opacity * 0.35} seg={22} />
  </group>
);

/* ---------------------------------- organelles ---------------------------------- */
export const Organelles: React.FC<{ n?: number; spread?: number; scale?: number; color?: string }> = ({
  n = 7,
  spread = 0.55,
  scale = 1,
  color = "#7C3AED",
}) => {
  const items = useMemo(() => {
    const out: { p: [number, number, number]; s: number; ro: number }[] = [];
    let seed = 7;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < n; i++) {
      const th = rnd() * Math.PI * 2;
      const ph = Math.acos(2 * rnd() - 1);
      const rr = 0.35 + rnd() * spread;
      out.push({
        p: [rr * Math.sin(ph) * Math.cos(th), rr * Math.sin(ph) * Math.sin(th), rr * Math.cos(ph)],
        s: 0.06 + rnd() * 0.09,
        ro: rnd() * 3,
      });
    }
    return out;
  }, [n, spread]);
  return (
    <group>
      {items.map((it, i) => (
        <mesh key={i} position={it.p} rotation={[it.ro, it.ro * 2, 0]} scale={[it.s * scale, it.s * 0.55 * scale, it.s * scale]}>
          <sphereGeometry args={[1, 10, 10]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.55} roughness={0.5} transparent opacity={0.85} />
        </mesh>
      ))}
    </group>
  );
};

/* ---------------------------------- nucleus ---------------------------------- */
export const Nucleus: React.FC<{ r?: number; opacity?: number; color?: string }> = ({
  r = 0.55,
  opacity = 0.3,
  color = "#7C3AED",
}) => (
  <group>
    <Blob r={r} color={color} opacity={opacity} seg={18} emissive={0.4} />
    <Blob r={r * 0.55} color={color} opacity={opacity * 0.9} seg={14} emissive={0.7} />
  </group>
);

/* ---------------------------------- chromosome (X) ---------------------------------- */
export const Chromosome: React.FC<{
  condense?: number; // 0 = diffuse strand, 1 = full X
  split?: number; // 0 joined, 1 chromatid halves apart
  color?: string;
  size?: number;
}> = ({ condense = 1, split = 0, color = "#FBBF24", size = 1 }) => {
  const armLen = 0.55 * size;
  const tilt = 0.6;
  const sep = 0.16 * size * split;
  const th = 0.075 * size * (0.4 + 0.6 * condense);
  const arm = (roty: number, sx: number) => (
    <group rotation={[0, roty, sx * tilt]} position={[sx * sep, 0, 0]}>
      <mesh position={[0, armLen * 0.5 * condense, 0]} scale={[1, Math.max(condense, 0.05), 1]}>
        <capsuleGeometry args={[th, armLen, 3, 8]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.75} roughness={0.4} />
      </mesh>
      <mesh position={[0, -armLen * 0.5 * condense, 0]} scale={[1, Math.max(condense, 0.05), 1]}>
        <capsuleGeometry args={[th, armLen, 3, 8]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.75} roughness={0.4} />
      </mesh>
    </group>
  );
  return (
    <group>
      {arm(0, 1)}
      {arm(Math.PI, -1)}
      <mesh>
        <sphereGeometry args={[th * 1.5, 8, 8]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.1} />
      </mesh>
    </group>
  );
};

/* ---------------------------------- centriole ---------------------------------- */
export const Centriole: React.FC<{ color?: string }> = ({ color = "#22D3EE" }) => (
  <group rotation={[0, 0, Math.PI / 2]}>
    <mesh>
      <capsuleGeometry args={[0.07, 0.22, 3, 8]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.9} />
    </mesh>
  </group>
);

/* ---------------------------------- spindle fiber ---------------------------------- */
export const Fiber: React.FC<{
  a: [number, number, number];
  b: [number, number, number];
  p?: number; // draw progress 0..1
  color?: string;
  r?: number;
}> = ({ a, b, p = 1, color = "#FBBF24", r = 0.014 }) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = dir.length() * p;
  if (len < 0.02) return null;
  const q = upQuat(dir);
  const mid = va.clone().add(dir.clone().multiplyScalar(0.5 * p));
  return (
    <mesh position={mid.toArray()} quaternion={q as unknown as [number, number, number, number]} scale={[1, len, 1]}>
      <cylinderGeometry args={[r, r, 1, 6]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.65} transparent opacity={0.75} />
    </mesh>
  );
};

/* ---------------------------------- DNA helix ---------------------------------- */
export const DNAHelix: React.FC<{
  turns?: number;
  steps?: number;
  height?: number;
  colorA?: string;
  colorB?: string;
  spin?: number; // rotation offset (radians)
  dup?: number; // 0..1 second helix fades in beside
}> = ({ turns = 2.2, steps = 34, height = 1.7, colorA = "#22D3EE", colorB = "#F472B6", spin = 0, dup = 0 }) => {
  const pts = useMemo(() => {
    const out: { a: [number, number, number]; b: [number, number, number] }[] = [];
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const ang = t * Math.PI * 2 * turns + spin;
      const y = (t - 0.5) * height;
      const r = 0.22;
      out.push({
        a: [Math.cos(ang) * r, y, Math.sin(ang) * r],
        b: [Math.cos(ang + Math.PI) * r, y, Math.sin(ang + Math.PI) * r],
      });
    }
    return out;
  }, [turns, steps, height, spin]);
  return (
    <group>
      {/* first helix */}
      {pts.map((pt, i) => (
        <group key={i}>
          <mesh position={pt.a}>
            <sphereGeometry args={[0.055, 7, 7]} />
            <meshStandardMaterial color={colorA} emissive={colorA} emissiveIntensity={0.9} />
          </mesh>
          <mesh position={pt.b}>
            <sphereGeometry args={[0.055, 7, 7]} />
            <meshStandardMaterial color={colorB} emissive={colorB} emissiveIntensity={0.9} />
          </mesh>
          {i % 2 === 0 && <Fiber a={pt.a} b={pt.b} color="#94A3B8" r={0.018} p={1} />}
        </group>
      ))}
      {/* duplicated copy */}
      {dup > 0 && (
        <group position={[0.62 * dup, 0, 0]} opacity={dup}>
          {pts.map((pt, i) => (
            <group key={`d${i}`}>
              <mesh position={pt.a}>
                <sphereGeometry args={[0.05, 7, 7]} />
                <meshStandardMaterial color={colorA} emissive={colorA} emissiveIntensity={0.9} transparent opacity={dup} />
              </mesh>
              <mesh position={pt.b}>
                <sphereGeometry args={[0.05, 7, 7]} />
                <meshStandardMaterial color={colorB} emissive={colorB} emissiveIntensity={0.9} transparent opacity={dup} />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
};

/* ---------------------------------- drifting cell field ---------------------------------- */
export const CellField: React.FC<{ count?: number; speed?: number; loopLen?: number }> = ({
  count = 34,
  speed = 0.05,
  loopLen = 30,
}) => {
  const frame = useCurrentFrame();
  const cells = useMemo(() => {
    let seed = 11;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    return Array.from({ length: count }, () => ({
      x: (rnd() - 0.5) * 26,
      y: (rnd() - 0.5) * 15,
      z0: rnd() * loopLen,
      r: 0.5 + rnd() * 1.5,
      violet: rnd() > 0.72,
      o: 0.05 + rnd() * 0.1,
      nu: rnd() > 0.5,
    }));
  }, [count, loopLen]);
  return (
    <group>
      {cells.map((c, i) => {
        const z = ((c.z0 + frame * speed) % loopLen) - loopLen * 0.65;
        return (
          <group key={i} position={[c.x, c.y, z]}>
            <Blob r={c.r} color={c.violet ? "#7C3AED" : "#22D3EE"} opacity={c.o} seg={18} />
            {c.nu && <Blob r={c.r * 0.4} color={c.violet ? "#22D3EE" : "#7C3AED"} opacity={c.o * 1.4} seg={12} />}
          </group>
        );
      })}
    </group>
  );
};

/* ---------------------------------- particles ---------------------------------- */
export const Particles: React.FC<{ n?: number; spread?: number; speed?: number }> = ({ n = 120, spread = 16, speed = 0.02 }) => {
  const frame = useCurrentFrame();
  const pts = useMemo(() => {
    let seed = 3;
    const rnd = () => {
      seed = (seed * 48271) % 2147483647;
      return seed / 2147483647;
    };
    return Array.from({ length: n }, () => ({
      p: [(rnd() - 0.5) * spread * 2, (rnd() - 0.5) * spread, (rnd() - 0.5) * spread * 2] as [number, number, number],
      s: rnd() * 0.035 + 0.008,
    }));
  }, [n, spread]);
  return (
    <group>
      {pts.map((pt, i) => {
        const y = ((pt.p[1] + frame * speed + spread / 2) % spread) - spread / 2;
        return (
          <mesh key={i} position={[pt.p[0], y, pt.p[2]]}>
            <sphereGeometry args={[pt.s, 5, 5]} />
            <meshBasicMaterial color="#67E8F9" transparent opacity={0.5} />
          </mesh>
        );
      })}
    </group>
  );
};

export const lerp3 = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [
  interpolate(t, [0, 1], [a[0], b[0]]),
  interpolate(t, [0, 1], [a[1], b[1]]),
  interpolate(t, [0, 1], [a[2], b[2]]),
];
