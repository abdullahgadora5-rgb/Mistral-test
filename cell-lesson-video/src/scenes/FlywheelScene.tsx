import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { Kicker, WordReveal, SceneExit } from "../components/Primitives";

const nodes = [
  { label: "DATA", col: theme.colors.amber },
  { label: "TRAIN", col: theme.colors.green },
  { label: "DEPLOY", col: theme.colors.accent },
  { label: "FEEDBACK", col: theme.colors.primary },
];

export const FlywheelScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cx = 960;
  const cy = 640;
  const R = 300;
  const wheelIn = spring({ frame: frame - 26, fps, config: theme.spring.smooth });
  const sweepDeg = -90 + ((frame - 58) * 1.1) % 360;
  const arcOn = interpolate(frame, [52, 62], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const arcLen = 62;

  return (
    <AbsoluteFill>
      <SceneExit>
        <AbsoluteFill>
          <Kicker label="THE FLYWHEEL" color={theme.colors.primary} delay={8} />
          <div style={{ position: "absolute", top: 180, width: 1920, textAlign: "center" }}>
            <WordReveal text="It keeps getting smarter" delay={14} per={3} size={80} />
          </div>

          <div
            style={{
              position: "absolute",
              left: cx,
              top: cy,
              width: R * 2,
              height: R * 2,
              marginLeft: -R,
              marginTop: -R,
              borderRadius: "50%",
              border: `3px solid rgba(124,58,237,0.35)`,
              opacity: wheelIn,
              transform: `scale(${0.7 + 0.3 * wheelIn})`,
            }}
          />

          <svg style={{ position: "absolute", left: 0, top: 0 }} width="1920" height="1080">
            {arcOn > 0 ? (
              <g transform={`rotate(${sweepDeg} ${cx} ${cy})`}>
                <path
                  d={`M ${cx + R - 22} ${cy} A ${R - 22} ${R - 22} 0 0 0 ${cx + (R - 22) * Math.cos((-arcLen * Math.PI) / 180)} ${cy + (R - 22) * Math.sin((-arcLen * Math.PI) / 180)}`}
                  fill="none"
                  stroke={theme.colors.accent}
                  strokeWidth="9"
                  strokeLinecap="round"
                  opacity={arcOn}
                  filter="url(#fwGlow)"
                />
              </g>
            ) : null}
            <defs>
              <filter id="fwGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="6" />
              </filter>
            </defs>
            {nodes.map((n, i) => {
              const ang = -90 + i * 90;
              const rad = (ang * Math.PI) / 180;
              const x = cx + R * Math.cos(rad);
              const y = cy + R * Math.sin(rad);
              const diff = ((sweepDeg - ang) % 360 + 360) % 360;
              const lit = diff < 24 || diff > 336 ? 1 : 0;
              const lx = cx + (R + 74) * Math.cos(rad);
              const ly = cy + (R + 52) * Math.sin(rad);
              return (
                <g key={i} opacity={wheelIn}>
                  {lit > 0 ? <circle cx={x} cy={y} r={44} fill={n.col} opacity={0.35} filter="url(#fwGlow)" /> : null}
                  <circle cx={x} cy={y} r={22 + 4 * lit} fill={theme.colors.bgAlt} stroke={n.col} strokeWidth={4} />
                  <circle cx={x} cy={y} r={9 + 4 * lit} fill={n.col} opacity={0.5 + 0.5 * lit} />
                  <text
                    x={lx}
                    y={ly + 10}
                    textAnchor="middle"
                    fontFamily={theme.fonts.display}
                    fontWeight={700}
                    fontSize={30}
                    letterSpacing="2"
                    fill={lit ? n.col : theme.colors.textDim}
                  >
                    {n.label}
                  </text>
                </g>
              );
            })}
          </svg>

          <div
            style={{
              position: "absolute",
              left: cx,
              top: cy,
              transform: "translate(-50%, -50%)",
              fontFamily: theme.fonts.display,
              fontWeight: 700,
              fontSize: 52,
              color: theme.colors.text,
              opacity: interpolate(frame, [66, 82], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              textAlign: "center",
            }}
          >
            + smarter
          </div>
        </AbsoluteFill>
      </SceneExit>
    </AbsoluteFill>
  );
};
