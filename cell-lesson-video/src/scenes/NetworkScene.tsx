import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { theme } from "../theme";
import { Kicker, WordReveal, Entrance, SceneExit } from "../components/Primitives";
import { NeuralNet } from "../components/NeuralNet";

export const NetworkScene: React.FC = () => {
  const frame = useCurrentFrame();
  const duration = 400;
  let cycle: number | null = null;
  if (frame > 140) {
    const local = (frame - 140) / 26;
    const c = (local % 4.6) - 0.55;
    if (c <= 3.6) cycle = c;
  }
  const fade = interpolate(frame, [duration - 18, duration - 4], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <SceneExit>
        <AbsoluteFill>
          <Kicker label="STEP 02  The network" color={theme.colors.accent} delay={8} />
          <div style={{ position: "absolute", top: 180, width: 1920, textAlign: "center" }}>
            <WordReveal text="Layers of artificial neurons" delay={14} per={3} size={80} />
          </div>
          <div
            style={{
              position: "absolute",
              left: 460,
              top: 330,
              width: 1000,
              height: 600,
              opacity: fade,
            }}
          >
            <NeuralNet
              sizes={[4, 6, 6, 3]}
              appearAt={40}
              cycle={cycle}
              labels={["input", null, null, "output"]}
            />
          </div>
          <Entrance delay={300}>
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
              Every connection has a <span style={{ color: theme.colors.accent }}>weight</span> — signals combine as they flow
            </div>
          </Entrance>
        </AbsoluteFill>
      </SceneExit>
    </AbsoluteFill>
  );
};
