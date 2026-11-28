import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { theme } from "../theme";

export const BgMesh: React.FC = () => {
  const frame = useCurrentFrame();
  const d1 = Math.sin(frame / 55) * 60;
  const d2 = Math.cos(frame / 70) * 50;
  const d3 = Math.sin(frame / 90 + 2) * 40;
  return (
    <AbsoluteFill style={{ background: theme.colors.bg }}>
      <div
        style={{
          position: "absolute",
          width: 1400,
          height: 1400,
          borderRadius: "50%",
          top: -520,
          left: -350 + d1,
          filter: "blur(60px)",
          background: `radial-gradient(circle, ${theme.colors.primary}2E, transparent 62%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 1100,
          height: 1100,
          borderRadius: "50%",
          bottom: -460,
          right: -300 - d2,
          filter: "blur(70px)",
          background: `radial-gradient(circle, ${theme.colors.accent}20, transparent 65%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          top: -300 + d3,
          right: 300,
          filter: "blur(80px)",
          background: `radial-gradient(circle, ${theme.colors.primary}14, transparent 70%)`,
        }}
      />
    </AbsoluteFill>
  );
};

const starSeeds = Array.from({ length: 90 }, (_, i) => {
  const s = Math.sin(i * 12.9898) * 43758.5453;
  const r = s - Math.floor(s);
  const s2 = Math.sin(i * 78.233) * 12345.6789;
  const r2 = s2 - Math.floor(s2);
  const s3 = Math.sin(i * 3.7) * 9876.54;
  const r3 = s3 - Math.floor(s3);
  return { x: r, y: r2, s: 1 + r3 * 1.6, a: 0.08 + r * 0.2, ph: r2 * 6.28 };
});

export const Stars: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {starSeeds.map((st, i) => {
        const x = (st.x * (width + 40) + frame * (0.15 + st.s * 0.12)) % (width + 40) - 20;
        const y = (st.y * (height + 40) - frame * (0.08 + st.s * 0.06) + durationInFrames * 10) % (height + 40) - 20;
        const a = st.a * (0.55 + 0.45 * Math.sin(frame / 18 + st.ph));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: st.s * 2,
              height: st.s * 2,
              borderRadius: "50%",
              background: "#fff",
              opacity: a,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const Grade: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill
      style={{
        backgroundColor: theme.colors.primary,
        mixBlendMode: "soft-light",
        opacity: 0.18,
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, rgba(0,0,0,0.12), transparent 26%, transparent 74%, rgba(0,0,0,0.22))",
      }}
    />
  </AbsoluteFill>
);

const noiseUri = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`;

export const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        backgroundImage: noiseUri,
        backgroundSize: "220px",
        backgroundPosition: `${(frame * 7) % 220}px ${(frame * 13) % 220}px`,
        opacity: 0.05,
        mixBlendMode: "overlay",
      }}
    />
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background:
        "radial-gradient(ellipse at center, transparent 56%, rgba(0,0,0,0.28) 100%)",
    }}
  />
);

export const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, width } = useVideoConfig();
  const p = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        width,
        height: 5,
        background: "rgba(255,255,255,0.06)",
      }}
    >
      <div
        style={{
          width: p * width,
          height: "100%",
          background: `linear-gradient(90deg, ${theme.colors.primary}, ${theme.colors.accent})`,
        }}
      />
    </div>
  );
};
