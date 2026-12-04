import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { theme } from "./theme";

const CY = theme.colors.accent;
const VI = theme.colors.primary;
const AM = theme.colors.amber;
const OR = "#F59E0B";
const PK = theme.colors.pink;
const TX = theme.colors.text;
const DIM = theme.colors.textDim;

const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

/* ============================ chromosome (SVG X) ============================ */
export const XChromo: React.FC<{
  x: number;
  y: number;
  s?: number;
  rot?: number;
  color?: string;
  split?: number; // 0..1 chromatids apart (vertical separation)
  condensed?: number; // 0 fuzzy, 1 compact
  glow?: number;
}> = ({ x, y, s = 1, rot = 0, color = AM, split = 0, condensed = 1, glow = 0 }) => {
  const arm = 34 * s * (0.35 + 0.65 * condensed);
  const w = 7.5 * s * (0.5 + 0.5 * condensed);
  const sep = 20 * s * split;
  const op = 0.55 + 0.45 * condensed;
  const L = (x2: number, y2: number) => (
    <line x1={0} y1={0} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={op} />
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} filter={glow > 0 ? `drop-shadow(0 0 ${10 * glow}px ${color})` : undefined}>
      {split > 0.02 ? (
        <>
          <g transform={`translate(0 ${-sep})`}>
            {L(-arm * 0.55, -arm)}
            {L(arm * 0.55, -arm)}
          </g>
          <g transform={`translate(0 ${sep})`}>
            {L(-arm * 0.55, arm)}
            {L(arm * 0.55, arm)}
          </g>
        </>
      ) : (
        <>
          {L(-arm * 0.55, -arm)}
          {L(arm * 0.55, -arm)}
          {L(-arm * 0.55, arm)}
          {L(arm * 0.55, arm)}
        </>
      )}
      {condensed > 0.3 && split < 0.02 && <circle r={w * 0.8} fill={color} />}
    </g>
  );
};

/* fuzzy chromatin strand */
export const Chromatin: React.FC<{ x: number; y: number; s?: number; color?: string; opacity?: number }> = ({
  x,
  y,
  s = 1,
  color = AM,
  opacity = 1,
}) => {
  const d = `M ${-26 * s} ${-8 * s} q ${10 * s} ${-16 * s} ${20 * s} ${-2 * s} q ${12 * s} ${12 * s} ${24 * s} ${2 * s} q ${10 * s} ${8 * s} ${18 * s} ${-6 * s} q ${10 * s} ${-10 * s} ${16 * s} ${2 * s}`;
  const d2 = `M ${-20 * s} ${14 * s} q ${14 * s} ${10 * s} ${26 * s} ${0} q ${12 * s} ${-10 * s} ${24 * s} ${4 * s} q ${10 * s} ${8 * s} ${18 * s} ${-2 * s}`;
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <path d={d} fill="none" stroke={color} strokeWidth={4.5 * s} strokeLinecap="round" />
      <path d={d2} fill="none" stroke={color} strokeWidth={4.5 * s} strokeLinecap="round" opacity={0.7} />
    </g>
  );
};

/* ============================ mitosis / meiosis cell diagram ============================ */
export type Stage = "interphase" | "prophase" | "metaphase" | "anaphase" | "telophase";

export const StageCell: React.FC<{
  stage: Stage;
  t: number; // 0..1 progress through the stage
  plant?: boolean;
  width?: number;
  color2?: string;
}> = ({ stage, t, plant = false, width = 760, color2 = OR }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = (a: number, b: number) => interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut });
  const tt = Math.sin(frame / 26) * 0.02;

  const R = 290; // cell radius
  const pol = 210;
  // shared params
  const envelopeOp = stage === "interphase" || stage === "prophase" ? (stage === "prophase" ? 1 - e(0.55, 0.95) : 1) : stage === "telophase" ? e(0.25, 0.7) : 0;
  const chromCond = stage === "interphase" ? 0 : stage === "prophase" ? e(0.05, 0.55) : 1;
  const centP = stage === "prophase" ? e(0.25, 0.8) : stage === "interphase" ? 0 : 1;
  const px = pol * centP;
  const pinch = stage === "telophase" ? e(0.45, 0.95) : 0;
  const split = stage === "anaphase" ? e(0.15, 0.9) : stage === "telophase" ? 1 : 0;
  const spindle = stage === "prophase" ? e(0.6, 1) * 0.6 : stage === "telophase" ? 1 - e(0.5, 0.9) : stage === "interphase" ? 0 : 1;
  const cellGrow = stage === "interphase" ? 1 + e(0.1, 0.9) * 0.12 : 1;

  // chromosome layout per stage (2 homologous pairs shown = 4 X's)
  const scatter = [
    [-90, -110, 20],
    [95, -80, -25],
    [-70, 100, -15],
    [85, 115, 30],
  ];
  const equator = [
    [0, -150, 0],
    [0, -50, 0],
    [0, 50, 0],
    [0, 150, 0],
  ];
  const cols = [AM, color2, AM, color2];

  const chroma = scatter.map(([x, y, r], i) => {
    if (stage === "interphase") return null;
    let tx = x, ty = y, rot = r;
    if (stage === "prophase") {
      const m = e(0.1, 0.8);
      tx = interpolate(m, [0, 1], [x * 0.8, x * 0.55]);
      ty = interpolate(m, [0, 1], [y * 0.8, y * 0.55]);
    } else if (stage === "metaphase") {
      const m = e(0.05, 0.8);
      tx = interpolate(m, [0, 1], [x * 0.55, equator[i][0]]);
      ty = interpolate(m, [0, 1], [y * 0.55, equator[i][1]]);
      rot = interpolate(m, [0, 1], [r, 90 + (i % 2) * 12]);
    } else if (stage === "anaphase" || stage === "telophase") {
      const m = stage === "anaphase" ? e(0.1, 0.95) : 1;
      const ey = equator[i][1];
      const dirY = ey >= 0 ? 1 : -1;
      ty = interpolate(m, [0, 1], [ey, dirY * 170]);
      tx = 0;
      rot = 90;
    }
    return { tx, ty, rot, i };
  });

  const fiberDash = (p: number) => ({
    strokeDasharray: 6,
    strokeDashoffset: 6 - 6 * p,
    opacity: p,
  });

  const membraneRx = R * cellGrow * (1 - 0.16 * pinch);
  const wob = 1 + tt;

  return (
    <svg viewBox="-420 -420 840 840" style={{ width, height: width, overflow: "visible" }}>
      <defs>
        <radialGradient id="cellG" cx="35%" cy="30%">
          <stop offset="0%" stopColor="rgba(34,211,238,0.10)" />
          <stop offset="100%" stopColor="rgba(124,58,237,0.05)" />
        </radialGradient>
        <filter id="soft"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>

      {/* cytoplasm */}
      <ellipse rx={membraneRx * wob} ry={R * cellGrow * (1 - 0.3 * pinch)} fill="url(#cellG)" stroke={CY} strokeOpacity={0.75} strokeWidth={5} />
      <ellipse rx={membraneRx * wob} ry={R * cellGrow * (1 - 0.3 * pinch)} fill="none" stroke={CY} strokeOpacity={0.25} strokeWidth={16} filter="url(#soft)" />

      {/* cell plate (plant, telophase) */}
      {plant && stage === "telophase" && (
        <g opacity={e(0.5, 0.95)}>
          <rect x={-14} y={-R * 0.7} width={28 * e(0.5, 0.95)} height={R * 1.4} rx={10} fill="#34D399" opacity={0.75} />
          <rect x={0} y={-R * 0.72} width={4} height={R * 1.44} fill="#A7F3D0" />
        </g>
      )}
      {/* cleavage furrow (animal, telophase) */}
      {!plant && stage === "telophase" && (
        <g opacity={pinch}>
          <circle cx={membraneRx} cy={0} r={10} fill="#FA5C6E" opacity={0.85} />
          <path d={`M ${membraneRx - 26} -34 Q ${membraneRx - 66} 0 ${membraneRx - 26} 34`} fill="none" stroke="#FA5C6E" strokeWidth={5} strokeLinecap="round" />
        </g>
      )}

      {/* spindle poles + fibers */}
      {spindle > 0.02 && (
        <g>
          {[-1, 1].map((s) => (
            <g key={s} transform={`translate(${s * px} 0)`}>
              <rect x={-9} y={-22} width={18} height={44} rx={9} fill={CY} opacity={0.95} transform="rotate(90)" />
              {[-40, 0, 40].map((a) => (
                <line key={a} x1={0} y1={0} x2={s * -30} y2={a} stroke={CY} strokeWidth={2.5} opacity={0.4 * spindle} transform="rotate(90)" />
              ))}
            </g>
          ))}
          {stage !== "telophase" &&
            chroma?.map((c) =>
              c
                ? [
                    <line key={`fl${c.i}`} x1={-px} y1={0} x2={c.tx} y2={c.ty} stroke={AM} strokeWidth={3} strokeOpacity={0.55} {...fiberDash(spindle)} />,
                    <line key={`fr${c.i}`} x1={px} y1={0} x2={c.tx} y2={c.ty} stroke={AM} strokeWidth={3} strokeOpacity={0.55} {...fiberDash(spindle)} />,
                  ]
                : null
            )}
        </g>
      )}

      {/* nucleus envelope */}
      {envelopeOp > 0.02 && (
        <circle r={185} fill="rgba(124,58,237,0.06)" stroke={VI} strokeOpacity={0.7 * envelopeOp} strokeWidth={4} strokeDasharray={stage === "prophase" ? `${20 * envelopeOp} 14` : undefined} />
      )}

      {/* chromatin (interphase) */}
      {stage === "interphase" && (
        <g>
          <circle r={185} fill="rgba(124,58,237,0.06)" stroke={VI} strokeOpacity={0.7} strokeWidth={4} />
          <Chromatin x={-70} y={-60} s={1.25} />
          <Chromatin x={70} y={-40} s={1.1} color={color2} />
          <Chromatin x={-50} y={70} s={1.15} color={color2} />
          <Chromatin x={80} y={80} s={1.2} />
          {/* DNA replication: a second set fades in */}
          <g opacity={e(0.35, 0.85)}>
            <Chromatin x={-90} y={-20} s={1.0} opacity={0.8} />
            <Chromatin x={60} y={30} s={1.0} color={color2} opacity={0.8} />
          </g>
          <text x={0} y={-235} textAnchor="middle" fill={DIM} fontSize={30} fontFamily={theme.fonts.body} opacity={e(0.35, 0.85)}>DNA replicates →</text>
        </g>
      )}

      {/* chromosomes */}
      {chroma?.map((c) =>
        c ? (
          <XChromo key={c.i} x={c.tx} y={c.ty} rot={c.rot} color={cols[c.i]} condensed={chromCond} split={split} s={1.25} glow={split > 0.5 ? 0.6 : 0} />
        ) : null
      )}

      {/* daughter nuclei (telophase) */}
      {stage === "telophase" && (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              <circle cx={s * 150 * (0.5 + 0.5 * pinch)} cy={0} r={120} fill="rgba(124,58,237,0.07)" stroke={VI} strokeOpacity={0.7} strokeWidth={4} opacity={e(0.15, 0.6)} />
              <text x={s * 150 * (0.5 + 0.5 * pinch)} y={168} textAnchor="middle" fill={TX} fontSize={30} fontFamily={theme.fonts.body} opacity={e(0.6, 0.95)}>
                {plant ? "cell plate" : "cleavage"} →
              </text>
            </g>
          ))}
        </g>
      )}

      {/* ---- teaching annotations ---- */}
      {stage === "prophase" && t > 0.55 && (
        <text x={0} y={-250} textAnchor="middle" fill={DIM} fontSize={27} fontFamily={theme.fonts.body} opacity={e(0.55, 0.8)}>
          nuclear envelope dissolves
        </text>
      )}
      {stage === "metaphase" && t > 0.55 && (
        <g opacity={e(0.55, 0.85)}>
          <text x={-335} y={8} fill={AM} fontSize={26} fontFamily={theme.fonts.body}>metaphase</text>
          <text x={-335} y={40} fill={AM} fontSize={26} fontFamily={theme.fonts.body}>plate</text>
          <line x1={-250} y1={0} x2={-42} y2={0} stroke={AM} strokeWidth={2.5} strokeDasharray="8 8" opacity={0.8} />
          <text x={150} y={-210} fill={DIM} fontSize={26} fontFamily={theme.fonts.body}>centromere</text>
          <line x1={150} y1={-198} x2={22} y2={-150} stroke={DIM} strokeWidth={2.5} opacity={0.7} />
          <text x={120} y={215} fill={CY} fontSize={26} fontFamily={theme.fonts.body}>spindle fibers from poles</text>
        </g>
      )}
      {stage === "anaphase" && t > 0.5 && (
        <text x={0} y={-250} textAnchor="middle" fill={AM} fontSize={27} fontFamily={theme.fonts.body} opacity={e(0.5, 0.8)}>
          chromatids pulled to opposite poles
        </text>
      )}
    </svg>
  );
};

/* ============================ tetrad + crossing over ============================ */
export const TetradDiagram: React.FC<{ t: number; width?: number }> = ({ t, width = 700 }) => {
  const e = (a: number, b: number) => interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut });
  const frame = useCurrentFrame();
  const approach = e(0.05, 0.4); // synapsis: chromosomes come together
  const chiasma = e(0.45, 0.65);
  const swap = e(0.65, 0.95);
  const gap = interpolate(approach, [0, 1], [90, 34]);
  const pulse = 0.6 + Math.sin(frame / 8) * 0.4;
  return (
    <svg viewBox="-350 -350 700 700" style={{ width, height: width, overflow: "visible" }}>
      <text x={0} y={-290} textAnchor="middle" fill={DIM} fontSize={28} fontFamily={theme.fonts.body}>
        {approach < 0.95 ? "Synapsis → tetrad (4 chromatids)" : "Crossing over at the chiasma"}
      </text>
      {/* paternal (amber) left, maternal (cyan) right */}
      {[0, 1].map((side) => {
        const cx = side === 0 ? -gap : gap;
        const col = side === 0 ? AM : CY;
        const other = side === 0 ? CY : AM;
        return (
          <g key={side} transform={`translate(${cx} 0) rotate(${side === 0 ? 14 : -14})`}>
            {/* two sister chromatids */}
            {[1, -1].map((sy) => (
              <g key={sy} transform={`translate(${sy * 26 * (1 - approach * 0.4)} 0)`}>
                <line x1={-52} y1={-120} x2={52} y2={120} stroke={col} strokeWidth={11} strokeLinecap="round" />
                {/* crossing-over tip: other colour, grows downward from chiasma */}
                <line x1={interpolate(swap, [0, 1], [16, 52])} y1={interpolate(swap, [0, 1], [37, 120])} x2={52} y2={120}
                  stroke={other} strokeWidth={11} strokeLinecap="round" opacity={swap} />
              </g>
            ))}
          </g>
        );
      })}
      {/* chiasma marker */}
      {chiasma > 0.02 && (
        <g opacity={chiasma}>
          <circle cx={0} cy={54} r={14} fill={PK} opacity={0.9} filter={`drop-shadow(0 0 ${14 * pulse}px ${PK})`} />
          <line x1={70} y1={150} x2={12} y2={62} stroke={PK} strokeWidth={3} />
          <text x={78} y={162} fill={PK} fontSize={26} fontFamily={theme.fonts.body}>chiasma</text>
        </g>
      )}
      <text x={-190} y={230} fill={AM} fontSize={24} fontFamily={theme.fonts.body}>paternal</text>
      <text x={110} y={230} fill={CY} fontSize={24} fontFamily={theme.fonts.body}>maternal</text>
      <text x={0} y={290} textAnchor="middle" fill={TX} fontSize={26} fontFamily={theme.fonts.display} opacity={swap}>
        = new gene combinations (variation!)
      </text>
    </svg>
  );
};

/* ============================ meiosis flow (spermatogenesis) ============================ */
export const MeiosisFlow: React.FC<{ t: number; width?: number; start?: number; label?: string }> = ({
  t,
  width = 1560,
  start = 46,
  label = "sperm",
}) => {
  const e = (a: number, b: number) => interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut });
  const CellN: React.FC<{ x: number; y: number; n: string; op: number; col?: string; r?: number }> = ({ x, y, n, op, col = CY, r = 62 }) => (
    <g transform={`translate(${x} ${y})`} opacity={op}>
      <circle r={r} fill="rgba(34,211,238,0.08)" stroke={col} strokeWidth={4.5} />
      <circle r={r * 0.45} fill="rgba(124,58,237,0.25)" stroke={VI} strokeWidth={3} />
      <text y={r + 44} textAnchor="middle" fill={TX} fontSize={30} fontFamily={theme.fonts.display} fontWeight={700}>{n}</text>
    </g>
  );
  const Arrow: React.FC<{ x: number; y: number; op: number; label: string }> = ({ x, y, op, label }) => (
    <g opacity={op} transform={`translate(${x} ${y})`}>
      <line x1={-70} y1={0} x2={62} y2={0} stroke={AM} strokeWidth={5} strokeDasharray={140} strokeDashoffset={140 - 140 * op} />
      <path d="M 62 -12 L 86 0 L 62 12 Z" fill={AM} />
      <text y={-24} textAnchor="middle" fill={AM} fontSize={24} fontFamily={theme.fonts.body}>{label}</text>
    </g>
  );
  const tail = (x: number, y: number, dir: number, op: number) => (
    <g opacity={op} transform={`translate(${x} ${y})`}>
      <path d={`M 0 0 q ${40 * dir} 26 ${78 * dir} 60 q ${20 * dir} 18 ${34 * dir} 8`} fill="none" stroke={PK} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
  return (
    <svg viewBox="-620 -230 1240 460" style={{ width, height: width * 0.37, overflow: "visible" }}>
      <CellN x={-480} y={0} n={`2n = ${start}`} op={1} />
      <Arrow x={-290} y={0} op={e(0.1, 0.3)} label="meiosis I" />
      <CellN x={-120} y={-70} n={`n = ${start / 2}`} op={e(0.3, 0.5)} r={48} />
      <CellN x={-120} y={70} n={`n = ${start / 2}`} op={e(0.36, 0.56)} r={48} />
      <Arrow x={60} y={0} op={e(0.55, 0.75)} label="meiosis II" />
      {[0, 1, 2, 3].map((i) => {
        const op = e(0.75, 0.95 + i * 0.05);
        const y = -105 + i * 70;
        return (
          <g key={i} opacity={1}>
            <g transform={`translate(${300} ${y})`} opacity={op}>
              <circle r={30} fill="rgba(34,211,238,0.08)" stroke={CY} strokeWidth={3.5} />
              <circle r={13} fill="rgba(124,58,237,0.3)" stroke={VI} strokeWidth={2.5} />
            </g>
            {tail(330, y, 1, op)}
            <text x={300} y={y + 58} textAnchor="middle" fill={DIM} fontSize={22} fontFamily={theme.fonts.body} opacity={op}>
              n = {start / 2}
            </text>
          </g>
        );
      })}
      <text x={-480} y={130} textAnchor="middle" fill={DIM} fontSize={24} fontFamily={theme.fonts.body} opacity={e(0, 0.1)}>diploid parent</text>
      <text x={430} y={210} textAnchor="middle" fill={PK} fontSize={26} fontFamily={theme.fonts.display} opacity={e(0.9, 1)}>4 × {label} — haploid (n)</text>
    </svg>
  );
};

/* ============================ fertilization ============================ */
export const ZygoteDiagram: React.FC<{ t: number; width?: number }> = ({ t, width = 1400 }) => {
  const e = (a: number, b: number) => interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut });
  const frame = useCurrentFrame();
  const swim = e(0.05, 0.5);
  const fuse = e(0.55, 0.8);
  const sx = interpolate(swim, [0, 1], [-430, -120]);
  const sy = Math.sin(frame / 14) * 26 * (1 - fuse);
  return (
    <svg viewBox="-700 -300 1400 600" style={{ width, height: width * 0.43, overflow: "visible" }}>
      {/* egg */}
      <g transform={`translate(${150 + 60 * fuse} 0)`}>
        <circle r={150} fill="rgba(34,211,238,0.08)" stroke={CY} strokeWidth={6} />
        <circle r={62} fill="rgba(124,58,237,0.3)" stroke={VI} strokeWidth={4} />
        <text y={210} textAnchor="middle" fill={CY} fontSize={28} fontFamily={theme.fonts.display} fontWeight={700}>egg — n = 23</text>
      </g>
      {/* sperm */}
      <g transform={`translate(${sx} ${sy})`} opacity={1 - fuse * 0.4}>
        <circle r={34} fill="rgba(244,114,182,0.15)" stroke={PK} strokeWidth={5} />
        <path d="M -30 0 q -50 30 -96 66 q -22 18 -36 8" fill="none" stroke={PK} strokeWidth={5} strokeLinecap="round" />
        <text y={-70} textAnchor="middle" fill={PK} fontSize={28} fontFamily={theme.fonts.display} fontWeight={700}>sperm — n = 23</text>
      </g>
      {/* plus + zygote */}
      <text x={-20} y={16} textAnchor="middle" fill={TX} fontSize={54} fontFamily={theme.fonts.display} fontWeight={700} opacity={e(0.45, 0.6)}>+</text>
      {fuse > 0.02 && (
        <g opacity={fuse}>
          <text x={150} y={-240} textAnchor="middle" fill={theme.colors.green} fontSize={40} fontFamily={theme.fonts.display} fontWeight={700}>
            zygote — 2n = 46
          </text>
          <text x={150} y={-198} textAnchor="middle" fill={DIM} fontSize={26} fontFamily={theme.fonts.body}>
            fertilized egg — first cell of a new organism
          </text>
        </g>
      )}
    </svg>
  );
};

/* ============================ comparison table ============================ */
export const CompareTable: React.FC<{
  t: number;
  title: string;
  rows: [string, string, string][];
  width?: number;
}> = ({ t, title, rows, width = 1560 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ width, display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 40, color: TX, marginBottom: 8 }}>{title}</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
        {["", "MITOSIS", "MEIOSIS"].map((h, i) => (
          <div key={h + i} style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 30, color: i === 2 ? theme.colors.pink : theme.colors.accent, textAlign: i ? "center" : "left" }}>
            {h}
          </div>
        ))}
        {rows.map(([k, a, b], ri) => {
          const p = spring({ frame: frame - ri * 14 - 6, fps, config: theme.spring.smooth });
          return (
            <React.Fragment key={k}>
              <div style={{ fontFamily: theme.fonts.body, fontSize: 26, color: DIM, opacity: p, transform: `translateX(${interpolate(p, [0, 1], [-24, 0])}px)` }}>{k}</div>
              <div style={{ fontFamily: theme.fonts.body, fontSize: 27, color: TX, background: "rgba(34,211,238,0.07)", border: "1px solid rgba(34,211,238,0.25)", borderRadius: 12, padding: "12px 16px", textAlign: "center", opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.92, 1])})` }}>{a}</div>
              <div style={{ fontFamily: theme.fonts.body, fontSize: 27, color: TX, background: "rgba(244,114,182,0.07)", border: "1px solid rgba(244,114,182,0.3)", borderRadius: 12, padding: "12px 16px", textAlign: "center", opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.92, 1])})` }}>{b}</div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
