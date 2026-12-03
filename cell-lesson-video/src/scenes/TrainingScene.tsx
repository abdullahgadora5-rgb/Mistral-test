import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from "remotion";
import { theme } from "../theme";
import { Kicker, WordReveal, Entrance, SceneExit } from "../components/Primitives";
import { NeuralNet } from "../components/NeuralNet";
import { CheckIcon, CrossIcon } from "../components/icons";

const CYC = 120;
const T0 = 60;
const ERRS = [78, 45, 12];

const phaseColors = [theme.colors.accent, theme.colors.amber, theme.colors.green];

export const TrainingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const duration = 480;
  const ci = frame < T0 ? -1 : Math.min(2, Math.floor((frame - T0) / CYC));
  const cu = ci < 0 ? 0 : Math.min(CYC, frame - T0 - ci * CYC);

  const fwd = interpolate(cu, [0, 55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });
  const back = interpolate(cu, [75, 110], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });
  const verdict = interpolate(cu, [55, 68], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  const verdictOut = 1 - interpolate(cu, [112, 118], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const span = 3 + 0.9;

  let cycle: number | null = null;
  if (ci >= 0) {
    if (fwd > 0 && fwd < 1) cycle = fwd * span;
    else if (back > 0) cycle = span - back * span;
    else if (fwd >= 1 && back <= 0) cycle = span;
  }
  const good = ci === 2;
  const pct = good ? 97 : ERRS[Math.max(0, ci)];
  const vCol = good ? theme.colors.green : theme.colors.red;
  const flash = ci >= 0 && !good ? 1 - interpolate(cu, [55, 72], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;

  const phases = [
    { label: "1 · GUESS", on: ci >= 0 && fwd < 1 && back <= 0 },
    { label: "2 · CHECK", on: ci >= 0 && verdict > 0 && back <= 0 },
    { label: "3 · ADJUST", on: back > 0 },
  ];

  const chart = { x: 1060, y: 380, w: 680, h: 360 };
  const pts = [
    [0, 0.95],
    [1, ERRS[0] / 100],
    [2, ERRS[1] / 100],
    [3, ERRS[2] / 100],
  ].map(([ix, e]) => [chart.x + (chart.w * ix) / 3, chart.y + chart.h * (1 - e)]);

  return (
    <AbsoluteFill>
      <SceneExit>
        <AbsoluteFill>
          <Kicker label="STEP 03  Training" color={theme.colors.green} delay={8} />
          <div style={{ position: "absolute", top: 160, width: 1920, textAlign: "center" }}>
            <WordReveal text="Guess. Check. Adjust. Repeat." delay={14} per={3} size={78} />
          </div>

          <div
            style={{
              position: "absolute",
              left: 150,
              top: 350,
              width: 760,
              height: 500,
              border: `2px solid rgba(250,92,110,${0.5 * flash})`,
              borderRadius: 28,
            }}
          />
          <div style={{ position: "absolute", left: 140, top: 360, width: 780, height: 480 }}>
            <NeuralNet sizes={[3, 5, 5, 2]} appearAt={30} cycle={cycle} nodeR={18} backprop={back > 0} />
          </div>

          {ci >= 0 && verdict > 0 ? (
            <div
              style={{
                position: "absolute",
                left: 520,
                top: 300,
                transform: `translate(-50%, -50%) scale(${verdict})`,
                opacity: verdict * verdictOut,
                display: "flex",
                alignItems: "center",
                gap: 18,
                padding: "16px 30px",
                borderRadius: 20,
                background: "rgba(10,10,15,0.94)",
                border: `2px solid ${vCol}`,
                boxShadow: good ? `0 0 50px rgba(52,211,153,0.35)` : undefined,
              }}
            >
              <span style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 42, color: theme.colors.text }}>
                Cat {pct}%
              </span>
              {good ? <CheckIcon size={40} color={theme.colors.green} /> : <CrossIcon size={38} color={theme.colors.red} />}
            </div>
          ) : null}

          {back > 0 ? (
            <div
              style={{
                position: "absolute",
                left: 520,
                top: 880,
                transform: "translateX(-50%)",
                fontFamily: theme.fonts.body,
                fontSize: 32,
                color: theme.colors.green,
                opacity: Math.sin((back * Math.PI)),
              }}
            >
              error flows backward — weights adjust
            </div>
          ) : null}

          <svg
            style={{ position: "absolute", left: 0, top: 0 }}
            width="1920"
            height="1080"
          >
            {(() => {
              const ax = interpolate(frame, [24, 44], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
              if (ax <= 0) return null;
              return (
                <g opacity={ax}>
                  <line x1={chart.x} y1={chart.y} x2={chart.x} y2={chart.y + chart.h} stroke={theme.colors.textDim} strokeWidth="2" opacity="0.5" />
                  <line x1={chart.x} y1={chart.y + chart.h} x2={chart.x + chart.w} y2={chart.y + chart.h} stroke={theme.colors.textDim} strokeWidth="2" opacity="0.5" />
                  <text x={chart.x - 70} y={chart.y + 8} fill={theme.colors.textDim} fontSize={26} fontFamily={theme.fonts.body}>
                    error
                  </text>
                  <text x={chart.x + chart.w - 90} y={chart.y + chart.h + 40} fill={theme.colors.textDim} fontSize={26} fontFamily={theme.fonts.body}>
                    attempts
                  </text>
                </g>
              );
            })()}
            {pts.slice(0, -1).map((p1, i) => {
              const p2 = pts[i + 1];
              const segStart = T0 + i * CYC + 75;
              const segEnd = T0 + (i + 1) * CYC - 8;
              if (frame < segStart) return null;
              const f = interpolate(frame, [segStart, segEnd], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });
              const x2 = p1[0] + (p2[0] - p1[0]) * f;
              const y2 = p1[1] + (p2[1] - p1[1]) * f;
              return (
                <g key={i}>
                  <line x1={p1[0]} y1={p1[1]} x2={x2} y2={y2} stroke={theme.colors.green} strokeWidth="5" strokeLinecap="round" />
                  {f >= 1 ? (
                    <>
                      <circle cx={p2[0]} cy={p2[1]} r="12" fill={theme.colors.green} opacity="0.35" />
                      <circle cx={p2[0]} cy={p2[1]} r="7" fill="#fff" />
                      <text x={p2[0] - 30} y={p2[1] + 38} fill={theme.colors.textDim} fontSize={24} fontFamily={theme.fonts.body}>
                        try {i + 1}
                      </text>
                    </>
                  ) : null}
                </g>
              );
            })}
          </svg>

          <div style={{ position: "absolute", left: 0, top: 962, width: 1920, display: "flex", justifyContent: "center", gap: 22 }}>
            {phases.map((ph, i) => (
              <div
                key={i}
                style={{
                  padding: "14px 34px",
                  borderRadius: 999,
                  border: `2px solid ${ph.on ? phaseColors[i] : "rgba(255,255,255,0.16)"}`,
                  background: ph.on ? `${phaseColors[i]}22` : "rgba(255,255,255,0.03)",
                  fontFamily: theme.fonts.display,
                  fontWeight: 700,
                  fontSize: 28,
                  letterSpacing: "0.08em",
                  color: ph.on ? theme.colors.text : theme.colors.textDim,
                  transition: "none",
                }}
              >
                {ph.label}
              </div>
            ))}
          </div>

          <Entrance delay={432}>
            <div
              style={{
                position: "absolute",
                left: 1060,
                top: 850,
                width: 680,
                textAlign: "center",
                fontFamily: theme.fonts.display,
                fontWeight: 700,
                fontSize: 40,
                color: theme.colors.text,
                textShadow: `0 0 40px ${theme.colors.glow}`,
              }}
            >
              Now repeat it millions of times
            </div>
          </Entrance>
        </AbsoluteFill>
      </SceneExit>
    </AbsoluteFill>
  );
};
