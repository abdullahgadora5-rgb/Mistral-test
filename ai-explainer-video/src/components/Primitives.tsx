import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

export const Entrance: React.FC<{
  delay?: number;
  dy?: number;
  children: React.ReactNode;
}> = ({ delay = 0, dy = 40, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: theme.spring.smooth });
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [dy, 0])}px) scale(${interpolate(
          p,
          [0, 1],
          [0.94, 1]
        )})`,
      }}
    >
      {children}
    </div>
  );
};

export const ExitUp: React.FC<{
  children: React.ReactNode;
  exitAt: number;
  dy?: number;
}> = ({ children, exitAt, dy = 42 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({
    frame: frame - exitAt,
    fps,
    config: { damping: 30, stiffness: 120, mass: 0.8 },
  });
  return (
    <div
      style={{
        opacity: 1 - p,
        transform: `translateY(${interpolate(p, [0, 1], [0, -dy])}px)`,
      }}
    >
      {children}
    </div>
  );
};

export const SceneExit: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = interpolate(frame, [durationInFrames - 18, durationInFrames - 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: theme.ease.in,
  });
  return (
    <div
      style={{
        opacity: 1 - p,
        transform: `translateY(${interpolate(p, [0, 1], [0, -46])}px)`,
      }}
    >
      {children}
    </div>
  );
};

export const WordReveal: React.FC<{
  text: string;
  delay?: number;
  per?: number;
  size: number;
  color?: string;
  highlight?: { word: string; color: string };
  weight?: number;
}> = ({ text, delay = 0, per = 3, size, color, highlight, weight = 700 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(" ");
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: 22,
        fontFamily: theme.fonts.display,
        fontWeight: weight,
        fontSize: size,
        letterSpacing: "-0.03em",
        lineHeight: 1.05,
        color: color ?? theme.colors.text,
      }}
    >
      {words.map((word, i) => {
        const p = spring({
          frame: frame - delay - i * per,
          fps,
          config: theme.spring.snappy,
        });
        const isHi = highlight && word.replace(/[^A-Za-z]/g, "") === highlight.word;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: p,
              transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px)`,
              color: isHi ? highlight!.color : undefined,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

export const Kicker: React.FC<{
  label: string;
  color: string;
  delay?: number;
  dark?: boolean;
}> = ({ label, color, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: theme.spring.snappy });
  const [tag, ...rest] = label.split("  ");
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        top: 64,
        display: "flex",
        alignItems: "center",
        gap: 16,
        opacity: p,
        transform: `translateX(${interpolate(p, [0, 1], [-40, 0])}px)`,
      }}
    >
      <div style={{ width: 40, height: 4, background: color, borderRadius: 2 }} />
      <span
        style={{
          fontFamily: theme.fonts.display,
          fontWeight: 700,
          fontSize: 24,
          color,
          letterSpacing: "0.12em",
        }}
      >
        {tag}
      </span>
      <span
        style={{
          fontFamily: theme.fonts.body,
          fontWeight: 400,
          fontSize: 24,
          color: theme.colors.textDim,
          letterSpacing: "0.12em",
        }}
      >
        {rest.join("  ")}
      </span>
    </div>
  );
};

export const Counter: React.FC<{
  target: number;
  delay?: number;
  decimals?: number;
  suffix?: string;
  style?: React.CSSProperties;
}> = ({ target, delay = 0, decimals = 0, suffix = "", style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({
    frame: frame - delay,
    fps,
    config: { damping: 30, stiffness: 60 },
  });
  const value = interpolate(p, [0, 1], [0, target]);
  return (
    <span style={{ fontVariantNumeric: "tabular-nums", ...style }}>
      {value.toFixed(decimals)}
      {suffix}
    </span>
  );
};

export const Breathe: React.FC<{
  children: React.ReactNode;
  amp?: number;
  speed?: number;
}> = ({ children, amp = 0.015, speed = 22 }) => {
  const frame = useCurrentFrame();
  const breathe = 1 + Math.sin(frame / speed) * amp;
  const float = Math.sin(frame / 30) * 3;
  return (
    <div style={{ transform: `scale(${breathe}) translateY(${float}px)` }}>
      {children}
    </div>
  );
};
