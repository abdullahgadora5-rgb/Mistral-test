import React from "react";
import {
  AbsoluteFill,
  Loop,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Sequence,
} from "remotion";
import { theme } from "./theme";

const TX = theme.colors.text;
const DIM = theme.colors.textDim;
const CY = theme.colors.accent;
const VI = theme.colors.primary;
const AM = theme.colors.amber;
const PK = theme.colors.pink;
const GN = theme.colors.green;

/* ------------------------------ 3D loop background ------------------------------ */
export const LoopBg: React.FC<{ name: string; opacity?: number; speed?: number }> = ({
  name,
  opacity = 0.85,
  speed = 1,
}) => (
  <AbsoluteFill style={{ opacity }}>
    <Loop durationInFrames={150}>
      <OffthreadVideo
        muted
        src={staticFile(`loops/${name}.mp4`)}
        playbackRate={speed}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    </Loop>
  </AbsoluteFill>
);

/* ------------------------------ chapter frame ------------------------------ */
export const Chapter: React.FC<{
  num: string;
  title: string;
  color?: string;
  sub?: string;
  children: React.ReactNode;
}> = ({ num, title, color = CY, sub, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: theme.spring.snappy });
  return (
    <AbsoluteFill style={{ padding: "64px 90px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: p, transform: `translateX(${interpolate(p, [0, 1], [-40, 0])}px)` }}>
        <div
          style={{
            fontFamily: theme.fonts.display,
            fontWeight: 700,
            fontSize: 26,
            color: "#05060C",
            background: color,
            padding: "6px 16px",
            borderRadius: 10,
            letterSpacing: "0.08em",
          }}
        >
          {num}
        </div>
        <div style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 30, color, letterSpacing: "0.14em" }}>
          {title.toUpperCase()}
        </div>
        {sub && (
          <div style={{ fontFamily: theme.fonts.body, fontSize: 24, color: DIM, letterSpacing: "0.1em" }}>{sub}</div>
        )}
      </div>
      <div style={{ position: "absolute", inset: "150px 90px 70px" }}>{children}</div>
    </AbsoluteFill>
  );
};

/* ------------------------------ big statement ------------------------------ */
export const Big: React.FC<{
  children: React.ReactNode;
  size?: number;
  delay?: number;
  color?: string;
  align?: string;
}> = ({ children, size = 84, delay = 10, color = TX, align = "left" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = React.Children.toArray(children);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0 22px", alignItems: "baseline", justifyContent: align === "center" ? "center" : "flex-start" }}>
      {words.map((w, i) => {
        const isStr = typeof w === "string";
        const parts = isStr ? (w as string).split(" ") : [w];
        return parts.map((p, j) => {
          const d = delay + (i * 3 + j) * 3;
          const sp = spring({ frame: frame - d, fps, config: theme.spring.smooth });
          return (
            <span
              key={`${i}-${j}`}
              style={{
                fontFamily: theme.fonts.display,
                fontWeight: 700,
                fontSize: size,
                lineHeight: 1.12,
                color: color,
                display: "inline-block",
                opacity: sp,
                transform: `translateY(${interpolate(sp, [0, 1], [46, 0])}px)`,
                marginRight: 18,
              }}
            >
              {p}
            </span>
          );
        });
      })}
    </div>
  );
};

/* ------------------------------ bullets ------------------------------ */
export const Bullets: React.FC<{
  items: string[];
  delay?: number;
  size?: number;
  color?: string;
  gap?: number;
  per?: number;
}> = ({ items, delay = 20, size = 34, color = AM, gap = 26, per = 14 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap }}>
      {items.map((it, i) => {
        const p = spring({ frame: frame - delay - i * per, fps, config: theme.spring.smooth });
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              opacity: p,
              transform: `translateX(${interpolate(p, [0, 1], [-36, 0])}px)`,
            }}
          >
            <div style={{ width: 12, height: 12, borderRadius: 6, background: color, boxShadow: `0 0 14px ${color}`, flexShrink: 0 }} />
            <div style={{ fontFamily: theme.fonts.body, fontSize: size, color: TX, lineHeight: 1.3 }}>{it}</div>
          </div>
        );
      })}
    </div>
  );
};

/* ------------------------------ quiz ------------------------------ */
export const Quiz: React.FC<{
  q: string;
  options: string[];
  answer: number;
  explain: string;
  revealAt?: number;
  qDelay?: number;
  width?: number;
}> = ({ q, options, answer, explain, revealAt = 150, qDelay = 6, width = 1500 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: frame - qDelay, fps, config: theme.spring.snappy });
  const revealed = frame > revealAt;
  return (
    <div style={{ width, display: "flex", flexDirection: "column", gap: 22 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          opacity: sp,
          transform: `translateY(${interpolate(sp, [0, 1], [30, 0])}px)`,
        }}
      >
        <div style={{ background: PK, color: "#05060C", fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 22, padding: "6px 14px", borderRadius: 8 }}>QUIZ</div>
        <div style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 40, color: TX }}>{q}</div>
      </div>
      {options.map((o, i) => {
        const p = spring({ frame: frame - qDelay - 16 - i * 10, fps, config: theme.spring.smooth });
        const right = revealed && i === answer;
        const wrong = revealed && i !== answer;
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              padding: "16px 22px",
              borderRadius: 14,
              border: `1.5px solid ${right ? GN : "rgba(255,255,255,0.12)"}`,
              background: right ? "rgba(52,211,153,0.12)" : "rgba(255,255,255,0.03)",
              opacity: wrong ? 0.35 : p,
              transform: `translateX(${interpolate(p, [0, 1], [-30, 0])}px) scale(${right ? 1.02 : 1})`,
              transition: "none",
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                background: right ? GN : "rgba(255,255,255,0.08)",
                color: right ? "#05060C" : TX,
                fontFamily: theme.fonts.display,
                fontWeight: 700,
                fontSize: 24,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {"ABCD"[i]}
            </div>
            <div style={{ fontFamily: theme.fonts.body, fontSize: 30, color: TX }}>{o}</div>
          </div>
        );
      })}
      <div
        style={{
          fontFamily: theme.fonts.body,
          fontSize: 27,
          color: GN,
          opacity: interpolate(frame, [revealAt + 6, revealAt + 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        ✓ {explain}
      </div>
    </div>
  );
};

/* ------------------------------ fade wrapper ------------------------------ */
export const Fade: React.FC<{ at: number; dur?: number; children: React.ReactNode }> = ({ at, dur = 16, children }) => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [at, at + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <div style={{ opacity: op }}>{children}</div>;
};

/* ------------------------------ beat sequencer helper ------------------------------ */
export const Beat: React.FC<{ from: number; children: React.ReactNode }> = ({ from, children }) => (
  <Sequence from={from} name={`beat-${from}`}>
    {children}
  </Sequence>
);

/* ------------------------------ stage tag pill ------------------------------ */
export const StagePill: React.FC<{ label: string; color?: string; delay?: number; big?: boolean }> = ({
  label,
  color = AM,
  delay = 0,
  big = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: theme.spring.bouncy });
  return (
    <div
      style={{
        fontFamily: theme.fonts.display,
        fontWeight: 700,
        fontSize: big ? 54 : 30,
        color: "#05060C",
        background: color,
        padding: big ? "12px 34px" : "8px 20px",
        borderRadius: 14,
        display: "inline-block",
        opacity: p,
        transform: `scale(${interpolate(p, [0, 1], [0.5, 1])})`,
        boxShadow: `0 0 ${big ? 60 : 24}px ${color}66`,
      }}
    >
      {label}
    </div>
  );
};
