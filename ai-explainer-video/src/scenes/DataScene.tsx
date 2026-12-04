import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { theme } from "../theme";
import { Kicker, WordReveal, Entrance, SceneExit, Breathe } from "../components/Primitives";

const chipData = [
  { label: "photos", side: 0, y: 300, col: theme.colors.accent },
  { label: "text", side: 1, y: 380, col: theme.colors.accent },
  { label: "video", side: 0, y: 460, col: theme.colors.accent },
  { label: "clicks", side: 1, y: 540, col: theme.colors.accent },
  { label: "voice", side: 0, y: 620, col: theme.colors.accent },
  { label: "prices", side: 1, y: 700, col: theme.colors.accent },
  { label: "maps", side: 0, y: 780, col: theme.colors.accent },
  { label: "songs", side: 1, y: 340, col: theme.colors.accent },
  { label: "likes", side: 0, y: 420, col: theme.colors.accent },
  { label: "numbers", side: 1, y: 500, col: theme.colors.accent },
  { label: "code", side: 0, y: 580, col: theme.colors.accent },
  { label: "sensors", side: 1, y: 660, col: theme.colors.accent },
];

const dots = Array.from({ length: 14 }, (_, i) => ({
  side: (i + 1) % 2,
  y: 260 + ((i * 149) % 520),
  t0: 62 + i * 7,
  sz: 8 + ((i * 37) % 5),
}));

export const DataScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const ox = 960;
  const oy = 700;
  const orbP = spring({ frame: frame - 26, fps, config: theme.spring.bouncy });
  const R = 150 * orbP * (1 + 0.04 * Math.sin(frame / 9));
  const burst = interpolate(frame, [232, 262], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: theme.ease.out,
  });

  return (
    <AbsoluteFill>
      <SceneExit>
        <AbsoluteFill>
          <Kicker label="STEP 01  Fuel" color={theme.colors.amber} delay={8} />
          <div style={{ position: "absolute", top: 200, width: 1920, textAlign: "center" }}>
            <WordReveal text="AI learns from DATA" delay={16} per={3} size={92} highlight={{ word: "DATA", color: theme.colors.accent }} />
          </div>

          {orbP > 0 ? (
            <Breathe>
              <div
                style={{
                  position: "absolute",
                  left: ox,
                  top: oy,
                  width: R * 2,
                  height: R * 2,
                  marginLeft: -R,
                  marginTop: -R,
                  borderRadius: "50%",
                  background: `radial-gradient(circle, ${theme.colors.primary}55, ${theme.colors.bgAlt} 70%)`,
                  border: `3px solid ${theme.colors.primary}`,
                  boxShadow: `0 0 60px ${theme.colors.glow}, 0 0 140px ${theme.colors.primary}33`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span
                  style={{
                    fontFamily: theme.fonts.display,
                    fontWeight: 700,
                    fontSize: 84,
                    color: theme.colors.text,
                  }}
                >
                  AI
                </span>
              </div>
            </Breathe>
          ) : null}

          {burst > 0 && burst < 1 ? (
            <div
              style={{
                position: "absolute",
                left: ox,
                top: oy,
                width: R * 2 + 560 * burst,
                height: R * 2 + 560 * burst,
                marginLeft: -(R + 280 * burst),
                marginTop: -(R + 280 * burst),
                borderRadius: "50%",
                border: `2px solid ${theme.colors.amber}`,
                opacity: (1 - burst) * 0.6,
              }}
            />
          ) : null}

          {chipData.map((c, i) => {
            const t0 = 40 + i * 8;
            const p = interpolate(frame, [t0, t0 + 48], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.55, 0, 0.85, 0.4),
            });
            if (p <= 0 || p >= 1) return null;
            const sx = c.side === 0 ? -160 : 2080;
            const mx = ox + (c.side === 0 ? -220 : 220);
            const my = oy - 220;
            const x = (1 - p) * (1 - p) * sx + 2 * (1 - p) * p * mx + p * p * ox;
            const y = (1 - p) * (1 - p) * c.y + 2 * (1 - p) * p * my + p * p * oy;
            const sc = 1 - 0.72 * p;
            const a = interpolate(p, [0, 0.08, 0.85, 1], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: x,
                  top: y,
                  transform: `translate(-50%, -50%) scale(${sc})`,
                  padding: "14px 30px",
                  borderRadius: 999,
                  background: "rgba(10,10,15,0.88)",
                  border: `2px solid ${c.col}`,
                  opacity: a,
                  fontFamily: theme.fonts.body,
                  fontSize: 30,
                  color: theme.colors.text,
                  whiteSpace: "nowrap",
                }}
              >
                {c.label}
              </div>
            );
          })}

          {dots.map((d, i) => {
            const p = interpolate(frame, [d.t0, d.t0 + 44], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.55, 0, 0.85, 0.4),
            });
            if (p <= 0 || p >= 1) return null;
            const sx = d.side === 0 ? -80 : 2000;
            const x = (1 - p) * (1 - p) * sx + p * p * ox;
            const y = (1 - p) * (1 - p) * d.y + p * p * oy;
            return (
              <div
                key={`dot${i}`}
                style={{
                  position: "absolute",
                  left: x,
                  top: y,
                  width: d.sz * (1 - 0.6 * p) * 2,
                  height: d.sz * (1 - 0.6 * p) * 2,
                  marginLeft: -d.sz * (1 - 0.6 * p),
                  marginTop: -d.sz * (1 - 0.6 * p),
                  borderRadius: "50%",
                  background: theme.colors.accent,
                  opacity: interpolate(p, [0, 0.1, 0.85, 1], [0, 0.9, 0.9, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
                }}
              />
            );
          })}

          <Entrance delay={238}>
            <div
              style={{
                position: "absolute",
                top: 940,
                width: 1920,
                textAlign: "center",
                fontFamily: theme.fonts.body,
                fontWeight: 400,
                fontSize: 40,
                color: theme.colors.text,
              }}
            >
              The more — and the better — the data, the smarter the AI
            </div>
          </Entrance>
        </AbsoluteFill>
      </SceneExit>
    </AbsoluteFill>
  );
};
