import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import {
  Rig,
  CellField,
  CellMembrane,
  Nucleus,
  Organelles,
  Chromosome,
  Centriole,
  Fiber,
  DNAHelix,
  Particles,
} from "./parts";

const CANVAS = { width: 1920, height: 1080 };

const Shell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: "#05060C" }}>
    <ThreeCanvas {...CANVAS} camera={{ fov: 50, position: [0, 0, 10], near: 0.1, far: 100 }}>
      <ambientLight intensity={0.5} />
      <pointLight position={[6, 6, 8]} intensity={1.1} color="#67E8F9" />
      <pointLight position={[-7, -4, 4]} intensity={0.8} color="#7C3AED" />
      <fog attach="fog" args={["#05060C", 12, 40]} />
      {children}
    </ThreeCanvas>
  </AbsoluteFill>
);

/* L1 — cell field flythrough (seamless: loopLen 30, speed .1 → 30 units/loop) */
export const L1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Shell>
      <CellField count={52} speed={0.1} loopLen={30} />
      <Particles n={70} spread={14} speed={0.03} />
      <Rig pos={[0, 0, 11 + Math.sin((f / 150) * Math.PI * 2) * 0.6]} look={[0, 0, 0]} />
    </Shell>
  );
};

/* L2 — two cells orbit + breathe apart/together (seamless 360° orbit) */
export const L2: React.FC = () => {
  const f = useCurrentFrame();
  const ang = (f / 150) * Math.PI * 2;
  const sep = 2.1 + Math.sin((f / 150) * Math.PI * 2) * 0.55;
  return (
    <Shell>
      <group position={[-sep, 0, 0]}>
        <CellMembrane r={1.5} />
        <Nucleus r={0.6} />
        <Organelles n={5} />
      </group>
      <group position={[sep, 0, 0]}>
        <CellMembrane r={1.5} color="#7C3AED" />
        <Nucleus r={0.6} color="#22D3EE" />
        <Organelles n={5} />
      </group>
      <Particles n={70} spread={10} />
      <Rig pos={[Math.sin(ang) * 7.5, 1.2 + Math.sin(ang * 2) * 0.8, Math.cos(ang) * 7.5]} />
    </Shell>
  );
};

/* L3 — rotating DNA helix, duplicating (seamless 360° spin) */
export const L3: React.FC = () => {
  const f = useCurrentFrame();
  const spin = (f / 150) * Math.PI * 2;
  const dup = 0.5 + Math.sin((f / 150) * Math.PI * 2) * 0.5;
  return (
    <Shell>
      <group rotation={[0, 0, 0.35]}>
        <DNAHelix spin={spin} dup={dup} turns={3} steps={44} height={4.6} />
      </group>
      <Particles n={60} spread={8} />
      <Rig pos={[Math.sin(spin * 0.25) * 1.2, 0.3, 6.4]} look={[0.3, 0, 0]} />
    </Shell>
  );
};

/* L4 — prophase: chromosomes condense + centrioles to poles (seamless pulse) */
export const L4: React.FC = () => {
  const f = useCurrentFrame();
  const c = 0.5 + Math.sin((f / 150) * Math.PI * 2 - Math.PI / 2) * 0.5; // 0→1→0
  const cent = Math.min(1, Math.max(0, Math.sin((f / 150) * Math.PI * 2 - Math.PI / 2) + 0.5) * 1.4 - 0.2);
  const px = interpolate(cent, [0, 1], [0.4, 2.4]);
  return (
    <Shell>
      <group scale={2.6}>
        <CellMembrane r={1.5} opacity={0.13} />
        <Chromosome condense={c} position={[-0.55, 0.4, 0.2]} rotation={[0.2, 0.4, 0.5]} size={0.9} />
        <Chromosome condense={c} position={[0.5, 0.35, -0.1]} rotation={[0.4, 0.2, -0.4]} size={0.9} color="#F59E0B" />
        <Chromosome condense={c} position={[-0.35, -0.45, -0.2]} rotation={[0.5, 0.3, 0.2]} size={0.9} />
        <Chromosome condense={c} position={[0.45, -0.4, 0.25]} rotation={[0.3, 0.5, -0.6]} size={0.9} color="#F59E0B" />
        <group position={[-px, 0, 0]}>
          <Centriole />
          <Centriole />
        </group>
        <group position={[px, 0, 0]} rotation={[0, 0, Math.PI]}>
          <Centriole />
          <Centriole />
        </group>
      </group>
      <Particles n={60} spread={10} />
      <Rig pos={[Math.sin((f / 150) * Math.PI * 2) * 7.5, 0.9, Math.cos((f / 150) * Math.PI * 2) * 7.5]} />
    </Shell>
  );
};

/* L5 — metaphase plate + spindle breathing (seamless) */
export const L5: React.FC = () => {
  const f = useCurrentFrame();
  const ang = (f / 150) * Math.PI * 2;
  const wob = Math.sin((f / 150) * Math.PI * 2);
  const chroms: [number, number, number][] = [
    [0, 0.85, 0.5],
    [0, 0.3, -0.45],
    [0, -0.3, 0.45],
    [0, -0.85, -0.5],
  ];
  return (
    <Shell>
      <group scale={2.6}>
        <CellMembrane r={1.5} opacity={0.13} />
        <group position={[-2.4, 0, 0]}>
          <Centriole />
          <Centriole />
        </group>
        <group position={[2.4, 0, 0]} rotation={[0, 0, Math.PI]}>
          <Centriole />
          <Centriole />
        </group>
        {chroms.map((p, i) => (
          <group key={i} position={[wob * 0.05, p[1], p[2]]} rotation={[0.15 * (i - 1.5), 0, 0]}>
            <Chromosome condense={1} size={0.9} color={i % 2 ? "#F59E0B" : "#FBBF24"} />
          </group>
        ))}
        {chroms.map((p, i) => (
          <React.Fragment key={`f${i}`}>
            <Fiber a={[-2.4, 0, 0]} b={[wob * 0.05, p[1], p[2]]} color="#FBBF24" r={0.012} />
            <Fiber a={[2.4, 0, 0]} b={[wob * 0.05, p[1], p[2]]} color="#FBBF24" r={0.012} />
          </React.Fragment>
        ))}
      </group>
      <Particles n={50} spread={10} />
      <Rig pos={[Math.sin(ang) * 8.2, 1.4, Math.cos(ang) * 8.2]} />
    </Shell>
  );
};

/* L6 — telophase pinch: two cells separating with furrow (seamless) */
export const L6: React.FC = () => {
  const f = useCurrentFrame();
  const t = 0.5 + Math.sin((f / 150) * Math.PI * 2 - Math.PI / 2) * 0.5;
  const sep = interpolate(t, [0, 1], [1.15, 2.5]);
  const pinch = interpolate(t, [0, 1], [1, 0.55]);
  return (
    <Shell>
      <group position={[-sep, 0, 0]} scale={[1, pinch, 1]}>
        <CellMembrane r={1.5} />
        <Nucleus r={0.62} />
        <Organelles n={4} />
      </group>
      <group position={[sep, 0, 0]} scale={[1, pinch, 1]}>
        <CellMembrane r={1.5} color="#7C3AED" />
        <Nucleus r={0.62} color="#22D3EE" />
        <Organelles n={6} color="#22D3EE" />
      </group>
      <Particles n={60} spread={10} />
      <Rig pos={[0, 0.6, 9 + Math.sin((f / 150) * Math.PI * 2) * 0.8]} />
    </Shell>
  );
};

/* L7 — meiosis tetrad with crossing-over glow (seamless orbit) */
export const L7: React.FC = () => {
  const f = useCurrentFrame();
  const ang = (f / 150) * Math.PI * 2;
  const pulse = 0.5 + Math.sin((f / 150) * Math.PI * 4) * 0.5;
  return (
    <Shell>
      <group scale={2.9} position={[0, 0, 0]}>
        <CellMembrane r={1.5} opacity={0.12} />
        <group position={[0, 0, 0]} rotation={[0, 0, 0.35]}>
          <group position={[-0.12, 0, 0]}>
            <Chromosome condense={1} size={1.15} color="#FBBF24" />
          </group>
          <group position={[0.12, 0, 0]} rotation={[0, 0, 0.5]}>
            <Chromosome condense={1} size={1.15} color="#F59E0B" />
          </group>
          {pulse > 0.5 && (
            <mesh position={[0, 0.35 * pulse, 0.06]}>
              <sphereGeometry args={[0.09, 10, 10]} />
              <meshStandardMaterial color="#F472B6" emissive="#F472B6" emissiveIntensity={1.4} />
            </mesh>
          )}
        </group>
      </group>
      <Particles n={50} spread={9} />
      <Rig pos={[Math.sin(ang) * 6.8, 0.8, Math.cos(ang) * 6.8]} />
    </Shell>
  );
};

/* L8 — fertilization: sperm orbiting egg (seamless) */
export const L8: React.FC = () => {
  const f = useCurrentFrame();
  const ang = (f / 150) * Math.PI * 2;
  const sa = ang * 2;
  const r = 3.1 + Math.sin(ang * 3) * 0.5;
  return (
    <Shell>
      <group position={[0.6, 0, 0]}>
        <CellMembrane r={1.8} color="#22D3EE" opacity={0.18} />
        <Nucleus r={0.8} opacity={0.35} />
        <Organelles n={6} />
      </group>
      <group position={[Math.cos(sa) * r, Math.sin(sa) * r * 0.6, Math.sin(sa) * 1.2]} rotation={[0, 0, sa + Math.PI / 2]}>
        <mesh position={[0, 0, 0]}>
          <capsuleGeometry args={[0.09, 0.42, 6, 10]} />
          <meshStandardMaterial color="#F472B6" emissive="#F472B6" emissiveIntensity={1.1} />
        </mesh>
        <mesh position={[0, -0.42, 0]}>
          <capsuleGeometry args={[0.035, 0.75, 4, 8]} />
          <meshStandardMaterial color="#F472B6" emissive="#F472B6" emissiveIntensity={0.8} />
        </mesh>
      </group>
      <Particles n={50} spread={12} />
      <Rig pos={[0, 0.4, 8.6 + Math.sin(ang) * 0.5]} />
    </Shell>
  );
};

/* L9 — anaphase: chromatids pulled to poles, camera dolly (seamless pulse) */
export const L9: React.FC = () => {
  const f = useCurrentFrame();
  const t = 0.5 + Math.sin((f / 150) * Math.PI * 2 - Math.PI / 2) * 0.5;
  const split = t;
  const sep = interpolate(t, [0, 1], [0.15, 1.6]);
  const chroms: [number, number, number][] = [
    [0, 0.8, 0.45],
    [0, 0.28, -0.42],
    [0, -0.28, 0.42],
    [0, -0.8, -0.45],
  ];
  return (
    <Shell>
      <group scale={2.7}>
        <CellMembrane r={1.5} opacity={0.13} />
        <group position={[-2.4, 0, 0]}>
          <Centriole />
          <Centriole />
        </group>
        <group position={[2.4, 0, 0]} rotation={[0, 0, Math.PI]}>
          <Centriole />
          <Centriole />
        </group>
        {chroms.map((p, i) => (
          <group key={i} position={[0, p[1], p[2]]} rotation={[0.12 * (i - 1.5), 0, Math.PI / 2]}>
            <Chromosome condense={1} split={split} size={0.9} color={i % 2 ? "#F59E0B" : "#FBBF24"} />
          </group>
        ))}
        {chroms.map((p, i) => (
          <React.Fragment key={`f${i}`}>
            <Fiber a={[-2.4, 0, 0]} b={[-sep * 0.9, p[1], p[2]]} color="#FBBF24" r={0.012} />
            <Fiber a={[2.4, 0, 0]} b={[sep * 0.9, p[1], p[2]]} color="#FBBF24" r={0.012} />
          </React.Fragment>
        ))}
      </group>
      <Particles n={50} spread={10} />
      <Rig pos={[0.4, 0.7, 8.6 - t * 1.6]} look={[0, 0, 0]} />
    </Shell>
  );
};

/* L10 — four haploid cells breathing apart, camera orbit (seamless) */
export const L10: React.FC = () => {
  const f = useCurrentFrame();
  const ang = (f / 150) * Math.PI * 2;
  const spread = 2.2 + Math.sin((f / 150) * Math.PI * 2) * 0.5;
  const pos: [number, number, number][] = [
    [-spread, spread * 0.55, 0],
    [spread, spread * 0.55, 0],
    [-spread, -spread * 0.55, 0],
    [spread, -spread * 0.55, 0],
  ];
  return (
    <Shell>
      {pos.map((p, i) => (
        <group key={i} position={p}>
          <CellMembrane r={0.95} color={i % 2 ? "#7C3AED" : "#22D3EE"} />
          <Nucleus r={0.38} color={i % 2 ? "#22D3EE" : "#7C3AED"} />
          <Organelles n={3} spread={0.3} />
        </group>
      ))}
      <Particles n={55} spread={9} />
      <Rig pos={[Math.sin(ang) * 8.4, 1.1, Math.cos(ang) * 8.4]} />
    </Shell>
  );
};
