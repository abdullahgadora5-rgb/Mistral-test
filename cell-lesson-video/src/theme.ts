import { Easing } from "remotion";

export const theme = {
  colors: {
    bg: "#05060C",
    bgAlt: "#0B0D18",
    primary: "#7C3AED",
    accent: "#22D3EE",
    green: "#34D399",
    amber: "#FBBF24",
    red: "#FA5C6E",
    pink: "#F472B6",
    text: "#F4F4F5",
    textDim: "#A1A1AA",
    glow: "rgba(34, 211, 238, 0.35)",
    surface: "rgba(255,255,255,0.04)",
    stroke: "rgba(255,255,255,0.10)",
  },
  fonts: {
    display: "'Space Grotesk', 'Inter', sans-serif",
    body: "'Inter', sans-serif",
  },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
  },
  spring: {
    snappy: { damping: 14, stiffness: 160, mass: 0.6 },
    smooth: { damping: 20, stiffness: 90, mass: 1 },
    bouncy: { damping: 11, stiffness: 170, mass: 0.7 },
  },
} as const;

export const FPS = 30;

// v2 — tight cut: ~18.8 min, dense content, fast transitions
export const DURATION = 33900;
