import React from "react";

export const DataIcon: React.FC<{ size: number; color: string; style?: React.CSSProperties }> = ({
  size,
  color,
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" style={style}>
    <ellipse cx="24" cy="12" rx="15" ry="6" fill="none" stroke={color} strokeWidth="3" />
    <path d="M9 12 v22 c0 3.3 6.7 6 15 6 s15 -2.7 15 -6 V12" fill="none" stroke={color} strokeWidth="3" />
    <path d="M9 23 c0 3.3 6.7 6 15 6 s15 -2.7 15 -6" fill="none" stroke={color} strokeWidth="3" opacity="0.6" />
  </svg>
);

export const NetIcon: React.FC<{ size: number; color: string; style?: React.CSSProperties }> = ({
  size,
  color,
  style,
}) => {
  const pts: [number, number][] = [
    [24, 8],
    [8, 38],
    [40, 38],
    [24, 26],
  ];
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" style={style}>
      {pts.map((a, i) =>
        pts.slice(i + 1).map((b, j) => (
          <line key={`${i}-${j}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth="2" opacity="0.55" />
        ))
      )}
      {pts.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r="5" fill={color} />
      ))}
    </svg>
  );
};

export const TrainIcon: React.FC<{ size: number; color: string; style?: React.CSSProperties }> = ({
  size,
  color,
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" style={style}>
    <path d="M24 6 a18 18 0 1 0 18 18" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
    <polygon points="42,14 46,26 34,24" fill={color} />
  </svg>
);

export const BoltIcon: React.FC<{ size: number; color: string; style?: React.CSSProperties }> = ({
  size,
  color,
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" style={style}>
    <polygon points="27,4 12,28 22,28 19,44 36,20 26,20" fill={color} />
  </svg>
);

export const CheckIcon: React.FC<{ size: number; color: string; style?: React.CSSProperties }> = ({
  size,
  color,
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" style={style}>
    <path d="M10 26 L20 36 L38 14" fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const CrossIcon: React.FC<{ size: number; color: string; style?: React.CSSProperties }> = ({
  size,
  color,
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" style={style}>
    <path d="M12 12 L36 36 M36 12 L12 36" fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" />
  </svg>
);
