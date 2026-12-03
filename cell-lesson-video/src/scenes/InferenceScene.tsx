import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from "remotion";
import { theme } from "../theme";
import { Kicker, WordReveal, Entrance, SceneExit, Counter } from "../components/Primitives";
import { NeuralNet } from "../components/NeuralNet";

const preds = [
  { name: "Cat", pct: 98, col: theme.colors.green, win: true },
  { name: "Dog", pct: 1.4, col: theme.colors.textDim, win: false },
  { name: "Fox", pct: 0.6, col: theme.colors.textDim, win: false },
];

export const InferenceScene: React.FC = () => {
  const frame = useCurrentFrame();
  const duration = 320;
  const cardIn = interpolate(frame, [30, 52], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: theme.ease.out,
  });
  const scan = interpolate(frame, [56, 108], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: theme.ease.inOut,
  });
  const span = 3 + 0.9;
  const passP = interpolate(frame, [122, 156], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: theme.ease.inOut,
  });
  const cycle = passP <= 0 ? null : passP >= 1 ? span : passP * span;
  const dash = interpolate(frame, [110, 122], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill>
      <SceneExit>
        <AbsoluteFill>
          <Kicker label="STEP 04  Prediction" color={theme.colors.primary} delay={8} />
          <div style={{ position: "absolute", top: 180, width: 1920, textAlign: "center" }}>
            <WordReveal text="The trained model predicts" delay={14} per={3} size={80} />
          </div>

          <div
            style={{
              position: "absolute",
              left: 260,
              top: 400,
              width: 340,
              height: 340,
              transform: `translateY(${(1 - cardIn) * 60}px) scale(${0.9 + 0.1 * cardIn})`,
              opacity: cardIn,
              borderRadius: 30,
              border: `3px solid ${theme.colors.primary}`,
              background: "rgba(18,18,26,0.92)",
              boxShadow: `0 30px 80px -20px rgba(0,0,0,0.7)`,
              overflow: "hidden",
            }}
          >
            <svg viewBox="0 0 200 200" width="100%" height="100%">
              <g stroke="#F4F4F5" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="100" cy="115" r="62" />
                <polygon points="52,84 34,26 84,54" />
                <polygon points="148,84 166,26 116,54" />
                <path d="M100 134 Q100 146 86 148" />
                <path d="M100 134 Q100 146 114 148" />
                <line x1="26" y1="108" x2="62" y2="112" strokeWidth="3" opacity="0.7" />
                <line x1="26" y1="124" x2="62" y2="122" strokeWidth="3" opacity="0.7" />
                <line x1="26" y1="140" x2="62" y2="132" strokeWidth="3" opacity="0.7" />
                <line x1="174" y1="108" x2="138" y2="112" strokeWidth="3" opacity="0.7" />
                <line x1="174" y1="124" x2="138" y2="122" strokeWidth="3" opacity="0.7" />
                <line x1="174" y1="140" x2="138" y2="132" strokeWidth="3" opacity="0.7" />
              </g>
              <circle cx="76" cy="103" r="8" fill="#F4F4F5" />
              <circle cx="124" cy="103" r="8" fill="#F4F4F5" />
              <circle cx="79" cy="100" r="2.6" fill="#0A0A0F" />
              <circle cx="127" cy="100" r="2.6" fill="#0A0A0F" />
              <polygon points="100,134 92,124 108,124" fill={theme.colors.accent} />
            </svg>
            {scan > 0 && scan < 1 ? (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  width: "100%",
                  top: `${scan * 100}%`,
                  height: 26,
                  transform: "translateY(-13px)",
                  background: `linear-gradient(180deg, transparent, ${theme.colors.accent}55, ${theme.colors.accent})`,
                  borderBottom: `3px solid ${theme.colors.accent}`,
                }}
              />
            ) : null}
          </div>
          <div
            style={{
              position: "absolute",
              left: 430,
              top: 762,
              width: 340,
              textAlign: "center",
              fontFamily: theme.fonts.body,
              fontSize: 28,
              color: theme.colors.textDim,
              opacity: cardIn,
            }}
          >
            input: photo
          </div>

          <svg style={{ position: "absolute", left: 640, top: 545 }} width="220" height="60">
            {dash > 0
              ? Array.from({ length: 6 }, (_, i) => {
                  const off = ((frame * 3) % 36);
                  const x = i * 36 + off - 36;
                  if (x < 0 || x > 190) return null;
                  return <line key={i} x1={x} y1={30} x2={x + 16} y2={30} stroke="#F4F4F5" strokeWidth="4" strokeLinecap="round" opacity={dash * 0.85} />;
                })
              : null}
          </svg>

          <div style={{ position: "absolute", left: 830, top: 380, width: 560, height: 380 }}>
            <NeuralNet sizes={[3, 4, 4, 2]} appearAt={44} cycle={cycle} nodeR={16} />
          </div>

          <div style={{ position: "absolute", left: 1450, top: 380, width: 400 }}>
            {preds.map((p, i) => {
              const app = interpolate(frame, [168 + i * 8, 196 + i * 8], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: theme.ease.out,
              });
              if (app <= 0) return null;
              const glow = p.win && frame > 210 ? 0.5 + 0.5 * Math.sin(frame / 6) : 0;
              return (
                <div
                  key={i}
                  style={{
                    position: "relative",
                    height: 74,
                    marginBottom: 24,
                    borderRadius: 16,
                    border: `2px solid ${p.win && frame > 200 ? theme.colors.green : "rgba(255,255,255,0.12)"}`,
                    background: "rgba(255,255,255,0.03)",
                    opacity: app,
                    transform: `translateX(${(1 - app) * 60}px)`,
                    boxShadow: glow > 0 ? `0 0 ${30 * glow}px rgba(52,211,153,${0.4 * glow})` : undefined,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      left: 4,
                      top: 4,
                      bottom: 4,
                      width: `${((p.pct / 100) * (376)) * app}px`,
                      borderRadius: 12,
                      background: p.win ? `${theme.colors.green}88` : "rgba(255,255,255,0.10)",
                    }}
                  />
                  <span
                    style={{
                      position: "absolute",
                      left: 24,
                      top: 19,
                      fontFamily: theme.fonts.display,
                      fontWeight: 700,
                      fontSize: 30,
                      color: p.win ? theme.colors.text : theme.colors.textDim,
                    }}
                  >
                    {p.name}
                  </span>
                  <span
                    style={{
                      position: "absolute",
                      right: 24,
                      top: 20,
                      fontFamily: theme.fonts.display,
                      fontWeight: 700,
                      fontSize: 28,
                      color: p.win ? theme.colors.green : theme.colors.textDim,
                    }}
                  >
                    <Counter target={p.pct} delay={176 + i * 8} decimals={p.win ? 0 : 1} suffix="%" />
                  </span>
                </div>
              );
            })}
          </div>

          <Entrance delay={248}>
            <div
              style={{
                position: "absolute",
                top: 962,
                width: 1920,
                textAlign: "center",
                fontFamily: theme.fonts.body,
                fontSize: 38,
                color: theme.colors.textDim,
              }}
            >
              This is <span style={{ color: theme.colors.text }}>inference</span> — using what it learned, no more adjusting
            </div>
          </Entrance>
        </AbsoluteFill>
      </SceneExit>
    </AbsoluteFill>
  );
};
