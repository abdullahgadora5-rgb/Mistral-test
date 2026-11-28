import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { theme } from "../theme";
import { WordReveal, ExitUp } from "../components/Primitives";

const particles = Array.from({ length: 130 }, (_, i) => {
  const r = (n: number) => {
    const s = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
  return {
    th0: r(1) * Math.PI * 2,
    R0: 500 + r(2) * 420,
    R1: 60 + r(3) * 160,
    sp: (r(4) - 0.5) * 0.5,
    sz: 2 + r(5) * 3,
    a: 0.25 + r(6) * 0.55,
    ph: r(7) * 6.28,
    tint: r(8),
  };
});

export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const cx = 960;
  const cy = 500;
  const conv = interpolate(frame, [0, 62], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: theme.ease.inOut,
  });
  const fadeAll = interpolate(frame, [170, 196], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const titleP = spring({ frame: frame - 32, fps, config: theme.spring.smooth });
  const barP = interpolate(frame, [54, 74], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: theme.ease.out,
  });
  const ringP = interpolate(frame, [26, 66], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: theme.ease.out,
  });

  return (
    <AbsoluteFill>
      {particles.map((p, i) => {
        const th = p.th0 + p.sp * frame;
        const rad = p.R0 + (p.R1 - p.R0) * conv;
        const x = cx + rad * Math.cos(th);
        const y = cy + rad * Math.sin(th) * 0.72;
        const a = p.a * interpolate(frame, [0, 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) *
          (0.6 + 0.4 * Math.sin(frame / 9 + p.ph)) * fadeAll;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: p.sz * 2,
              height: p.sz * 2,
              borderRadius: "50%",
              background: p.tint > 0.6 ? theme.colors.accent : "#fff",
              opacity: a,
              boxShadow:
                p.tint > 0.6 ? `0 0 ${p.sz * 4}px ${theme.colors.accent}66` : undefined,
            }}
          />
        );
      })}
      {ringP > 0 && ringP < 1 ? (
        <div
          style={{
            position: "absolute",
            left: cx,
            top: cy,
            width: 160 + 640 * ringP,
            height: 160 + 640 * ringP,
            marginLeft: -(80 + 320 * ringP),
            marginTop: -(80 + 320 * ringP),
            borderRadius: "50%",
            border: `2px solid ${theme.colors.accent}`,
            opacity: (1 - ringP) * 0.5 * fadeAll,
          }}
        />
      ) : null}
      <ExitUp exitAt={170}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: cy - 190,
            width: 1920,
            textAlign: "center",
            opacity: titleP,
            transform: `scale(${interpolate(titleP, [0, 1], [0.82, 1])})`,
          }}
        >
          <div
            style={{
              fontFamily: theme.fonts.display,
              fontWeight: 700,
              fontSize: 170,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              color: theme.colors.text,
              textShadow: `0 0 80px ${theme.colors.glow}`,
            }}
          >
            How AI Works
          </div>
          <div
            style={{
              width: 480 * barP,
              height: 6,
              margin: "38px auto 0",
              borderRadius: 3,
              background: `linear-gradient(90deg, ${theme.colors.primary}, ${theme.colors.accent})`,
            }}
          />
        </div>
      </ExitUp>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: cy + 140,
          width: 1920,
          display: "flex",
          justifyContent: "center",
          opacity: fadeAll,
        }}
      >
        <WordReveal
          text="From data to decisions — in 60 seconds"
          delay={78}
          per={3}
          size={44}
          color={theme.colors.textDim}
          weight={400}
        />
      </div>
    </AbsoluteFill>
  );
};
