import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { Entrance, SceneExit } from "../components/Primitives";
import { DataIcon, NetIcon, TrainIcon, BoltIcon } from "../components/icons";

const steps = [
  { label: "DATA", Icon: DataIcon, col: theme.colors.amber },
  { label: "NETWORK", Icon: NetIcon, col: theme.colors.accent },
  { label: "TRAINING", Icon: TrainIcon, col: theme.colors.green },
  { label: "PREDICTION", Icon: BoltIcon, col: theme.colors.primary },
];

const CHIP_W = 360;
const CHIP_H = 190;
const GAP = 42;

export const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = 4 * CHIP_W + 3 * GAP;
  const x0 = (1920 - total) / 2;
  const y0 = 300;

  return (
    <AbsoluteFill>
      <SceneExit>
        <AbsoluteFill>
          {steps.map((s, i) => {
            const app = spring({ frame: frame - 10 - i * 6, fps, config: theme.spring.bouncy });
            if (app <= 0) return null;
            const bx = x0 + i * (CHIP_W + GAP);
            return (
              <React.Fragment key={i}>
                <div
                  style={{
                    position: "absolute",
                    left: bx,
                    top: y0,
                    width: CHIP_W,
                    height: CHIP_H,
                    borderRadius: 26,
                    border: `2px solid ${s.col}`,
                    background: "rgba(18,18,26,0.85)",
                    opacity: app,
                    transform: `translateY(${(1 - app) * 50}px) scale(${0.9 + 0.1 * app})`,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 18,
                  }}
                >
                  <s.Icon size={64} color={s.col} />
                  <span
                    style={{
                      fontFamily: theme.fonts.display,
                      fontWeight: 700,
                      fontSize: 30,
                      letterSpacing: "0.1em",
                      color: theme.colors.text,
                    }}
                  >
                    {s.label}
                  </span>
                </div>
                {i < 3 ? (
                  <svg
                    key={`a${i}`}
                    style={{ position: "absolute", left: bx + CHIP_W, top: y0 + CHIP_H / 2 - 20 }}
                    width={GAP}
                    height={40}
                  >
                    {(() => {
                      const p = spring({ frame: frame - 22 - i * 6, fps, config: theme.spring.snappy });
                      if (p <= 0) return null;
                      return (
                        <g opacity={p}>
                          <line x1={2} y1={20} x2={GAP - 12} y2={20} stroke={s.col} strokeWidth="4" strokeLinecap="round" />
                          <polygon points={`${GAP - 2},20 ${GAP - 14},13 ${GAP - 14},27`} fill={s.col} />
                        </g>
                      );
                    })()}
                  </svg>
                ) : null}
              </React.Fragment>
            );
          })}

          <Entrance delay={66}>
            <div
              style={{
                position: "absolute",
                top: 590,
                width: 1920,
                textAlign: "center",
                fontFamily: theme.fonts.display,
                fontWeight: 700,
                fontSize: 92,
                letterSpacing: "-0.03em",
                color: theme.colors.text,
                textShadow: `0 0 60px ${theme.colors.glow}`,
              }}
            >
              That's how AI learns.
            </div>
          </Entrance>
          <Entrance delay={82}>
            <div
              style={{
                position: "absolute",
                top: 730,
                width: 1920,
                textAlign: "center",
                fontFamily: theme.fonts.body,
                fontWeight: 400,
                fontSize: 40,
                color: theme.colors.textDim,
              }}
            >
              Data in. Predictions out.
            </div>
          </Entrance>
        </AbsoluteFill>
      </SceneExit>
    </AbsoluteFill>
  );
};
