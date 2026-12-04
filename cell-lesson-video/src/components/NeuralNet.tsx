import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { theme } from "../theme";

const VW = 1000;
const VH = 600;
const PAD = 90;

function hash01(x: number): number {
  const s = Math.sin(x * 12.9898) * 43758.5453;
  return s - Math.floor(s);
}

type RGB = [number, number, number];

function hexToRgb(hex: string): RGB {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

const mixRGB = (a: RGB, b: RGB, t: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;

const EDGE_BASE: RGB = [92, 100, 160];

export const NeuralNet: React.FC<{
  sizes: number[];
  appearAt: number;
  cycle: number | null;
  reverse?: boolean;
  backprop?: boolean;
  nodeR?: number;
  baseColHex?: string;
  actColHex?: string;
  labels?: (string | null)[];
  dotColor?: string;
}> = ({
  sizes,
  appearAt,
  cycle,
  reverse = false,
  backprop = false,
  nodeR = 22,
  baseColHex = theme.colors.primary,
  actColHex = theme.colors.accent,
  labels,
  dotColor = "#FFFFFF",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nl = sizes.length;
  const base = hexToRgb(baseColHex);
  const act = hexToRgb(actColHex);
  const frac = interpolate(frame, [appearAt, appearAt + 50], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const pos = (k: number, i: number) => {
    const n = sizes[k];
    const x = PAD + (VW - 2 * PAD) * (k / (nl - 1));
    const y = 70 + (VH - 160) * ((i + 0.5) / n);
    return { x, y };
  };

  const edges: React.ReactNode[] = [];
  for (let k = 0; k < nl - 1; k++) {
    for (let i = 0; i < sizes[k]; i++) {
      for (let j = 0; j < sizes[k + 1]; j++) {
        const a = pos(k, i);
        const b = pos(k + 1, j);
        const delay = (k / Math.max(1, nl - 2)) * 0.55 + hash01(k * 13.1 + i * 7.7 + j * 3.3) * 0.12;
        const f = interpolate(frac, [delay, delay + 0.3], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        if (f <= 0) continue;
        const wgt = 0.25 + 0.75 * hash01(k * 91.7 + i * 37.3 + j * 17.9);
        let bright = 0.1 + 0.1 * wgt;
        let dot: React.ReactNode = null;
        if (cycle !== null) {
          const p = Math.min(1, Math.max(0, cycle - k));
          if (p > 0 && p < 1) {
            bright = Math.max(bright, 4 * p * (1 - p) * 1.2);
            const px = reverse ? b.x + (a.x - b.x) * p : a.x + (b.x - a.x) * p;
            const py = reverse ? b.y + (a.y - b.y) * p : a.y + (b.y - a.y) * p;
            dot = (
              <circle key={`d${k}-${i}-${j}`} cx={px} cy={py} r={7} fill={dotColor} filter="url(#nnGlow)" />
            );
          }
        }
        const ex = a.x + (b.x - a.x) * f;
        const ey = a.y + (b.y - a.y) * f;
        const col = mixRGB(EDGE_BASE, backprop ? hexToRgb(theme.colors.green) : act, Math.min(1, bright * 1.4));
        edges.push(
          <g key={`e${k}-${i}-${j}`}>
            <line
              x1={a.x}
              y1={a.y}
              x2={ex}
              y2={ey}
              stroke={col}
              strokeWidth={1 + 2.4 * wgt + 1.4 * bright}
              strokeLinecap="round"
              opacity={(0.16 + 0.5 * bright) * frac}
            />
            {dot}
          </g>
        );
      }
    }
  }

  const nodes: React.ReactNode[] = [];
  for (let k = 0; k < nl; k++) {
    for (let i = 0; i < sizes[k]; i++) {
      const { x, y } = pos(k, i);
      const delay = (k / Math.max(1, nl - 1)) * 24 + hash01(k * 5.3 + i * 11.9) * 5;
      const pop = spring({
        frame: frame - appearAt - delay,
        fps,
        config: theme.spring.bouncy,
      });
      if (pop <= 0) continue;
      const r = nodeR * pop;
      let lit = 0;
      if (cycle !== null) {
        lit = Math.exp(-Math.pow((cycle - k) / 0.75, 2));
      }
      const col = mixRGB(base, act, Math.min(1, lit));
      nodes.push(
        <g key={`n${k}-${i}`}>
          {lit > 0.15 ? (
            <circle cx={x} cy={y} r={r * 1.9} fill={actColHex} opacity={0.35 * lit} filter="url(#nnGlow)" />
          ) : null}
          <circle cx={x} cy={y} r={r} fill={theme.colors.bgAlt} stroke={col} strokeWidth={3} opacity={frac} />
          <circle
            cx={x}
            cy={y}
            r={Math.max(0.5, r * (0.28 + 0.5 * lit))}
            fill={col}
            opacity={(0.35 + 0.6 * lit) * frac}
          />
        </g>
      );
    }
  }

  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} width="100%" height="100%">
      <defs>
        <filter id="nnGlow" x="-250%" y="-250%" width="600%" height="600%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      {edges}
      {nodes}
      {labels
        ? labels.map((lab, k) =>
            lab ? (
              <text
                key={`l${k}`}
                x={pos(k, 0).x}
                y={VH - 18}
                textAnchor="middle"
                fontFamily={theme.fonts.body}
                fontSize={26}
                fill={theme.colors.textDim}
                opacity={frac * 0.9}
              >
                {lab}
              </text>
            ) : null
          )
        : null}
    </svg>
  );
};
