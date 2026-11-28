import { Easing } from "remotion";

export const theme = {
  colors: {
    bg: "#0A0A0F",
    bgAlt: "#12121A",
    primary: "#7C3AED",
    accent: "#22D3EE",
    green: "#34D399",
    amber: "#FBBF24",
    red: "#FA5C6E",
    text: "#F4F4F5",
    textDim: "#A1A1AA",
    glow: "rgba(124, 58, 237, 0.4)",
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
export const SCENES = {
  intro: 0,
  data: 200,
  network: 480,
  training: 880,
  inference: 1360,
  flywheel: 1680,
  outro: 1840,
};
export const DURATION = 1980;
