import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "./theme";
import { Chapter, Big, Bullets, Quiz, LoopBg, StagePill } from "./chrome";
import { XChromo, Chromatin, TetradDiagram, MeiosisFlow, ZygoteDiagram, CompareTable } from "./diagrams";
import { Panel, BeatOp } from "./scenes_a";

const TX = theme.colors.text;
const DIM = theme.colors.textDim;
const CY = theme.colors.accent;
const VI = theme.colors.primary;
const AM = theme.colors.amber;
const GN = theme.colors.green;
const PK = theme.colors.pink;
const RD = theme.colors.red;

/* =============== meiosis-I mini cell diagram (pairs behave as pairs) =============== */
export const MeioOne: React.FC<{ stage: "metaphase" | "anaphase" | "telophase"; t: number; width?: number }> = ({
  stage,
  t,
  width = 640,
}) => {
  const e = (a: number, b: number) => interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  const R = 250;
  const pull = stage === "anaphase" ? e(0.15, 0.9) : stage === "telophase" ? 1 : 0;
  const splitY = stage === "telophase" ? e(0.3, 0.8) : 0;
  const pairs = [
    { col: AM, col2: "#F59E0B", y0: -70 },
    { col: CY, col2: "#67E8F9", y0: 70 },
  ];
  return (
    <svg viewBox="-340 -340 680 680" style={{ width, height: width, overflow: "visible" }}>
      <defs>
        <radialGradient id="mg" cx="35%" cy="30%">
          <stop offset="0%" stopColor="rgba(34,211,238,0.10)" />
          <stop offset="100%" stopColor="rgba(124,58,237,0.04)" />
        </radialGradient>
      </defs>
      <ellipse rx={R} ry={R * (1 - 0.28 * splitY)} fill="url(#mg)" stroke={CY} strokeOpacity={0.7} strokeWidth={5} />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 185} 0)`}>
          <rect x={-8} y={-20} width={16} height={40} rx={8} fill={CY} transform="rotate(90)" />
        </g>
      ))}
      {stage !== "interphase" &&
        pairs.map((p, i) => {
          const y = pull > 0 ? interpolate(pull, [0, 1], [p.y0, p.y0 * 0.15 + i * 0]) : p.y0;
          return [-1, 1].map((s) => (
            <line key={`${i}${s}`} x1={s * 185} y1={0} x2={pull > 0 ? s * Math.max(20, 185 - 90 * pull) : 0} y2={y} stroke={p.col} strokeWidth={2.5} strokeOpacity={0.5} strokeDasharray={6} />
          ));
        })}
      {pairs.map((p, i) => {
        const dirY = p.y0 >= 0 ? 1 : -1;
        const yNow = stage === "metaphase" ? interpolate(e(0.05, 0.8), [0, 1], [p.y0 * 1.6, p.y0]) : interpolate(pull, [0, 1], [p.y0, dirY * 150]);
        return (
          <g key={i}>
            <XChromo x={-32} y={yNow} s={1.15} color={p.col} split={0} rot={90} />
            <XChromo x={32} y={yNow} s={1.15} color={p.col2} split={0} rot={90} />
          </g>
        );
      })}
      {stage === "telophase" && (
        <g>
          {[-1, 1].map((s) => (
            <g key={s} opacity={splitY}>
              <circle cx={s * 150} cy={0} r={100} fill="rgba(124,58,237,0.07)" stroke={VI} strokeOpacity={0.7} strokeWidth={4} />
              <text x={s * 150} y={-115} textAnchor="middle" fill={DIM} fontSize={24} fontFamily={theme.fonts.body}>n</text>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
};

/* ================================= 12 MEIOSIS DEFINITION (2100f) ================================= */
export const MeioDefScene: React.FC = () => {
  const frame = useCurrentFrame();
  const half = frame > 1000;
  return (
    <AbsoluteFill>
      <LoopBg name={half ? "l7" : "l1"} opacity={half ? 0.5 : 0.38} />
      <Chapter num="07" title="Meiosis" color={PK} sub="making gametes">
        <BeatOp from={12} to={980}>
          <Big size={84} delay={20}>
            1 parent → <span style={{ color: PK }}>4 daughter cells</span> with HALF the chromosomes
          </Big>
          <div style={{ marginTop: 44, maxWidth: 1560 }}>
            <Bullets
              items={[
                "Meiosis makes gametes — eggs and sperm (germ cells)",
                "Diploid (2n) → haploid (n): 46 chromosomes become 23",
                "Meiosis is sexual reproduction — it needs two divisions: meiosis I and meiosis II",
                "DNA replicates once, but the nucleus divides twice",
              ]}
              delay={30}
              size={35}
              color={PK}
              per={8}
            />
          </div>
        </BeatOp>
        <BeatOp from={1000} to={2090}>
          <Big size={60} delay={1010}>
            Two divisions, <span style={{ color: CY }}>four stages each</span>
          </Big>
          <div style={{ display: "flex", gap: 26, marginTop: 50 }}>
            {[
              ["MEIOSIS I", "reduces chromosome number by half", "Prophase I · Metaphase I · Anaphase I · Telophase I", CY],
              ["MEIOSIS II", "like mitosis — splits each cell again", "Prophase II · Metaphase II · Anaphase II · Telophase II", PK],
            ].map(([t, s, p, c], i) => (
              <Panel key={t} delay={1040 + i * 18} style={{ flex: 1 }}>
                <div style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 44, color: String(c) }}>{t}</div>
                <div style={{ fontFamily: theme.fonts.body, fontSize: 29, color: TX, marginTop: 12 }}>{s}</div>
                <div style={{ fontFamily: theme.fonts.body, fontSize: 25, color: DIM, marginTop: 14 }}>{p}</div>
              </Panel>
            ))}
          </div>
        </BeatOp>
      </Chapter>
    </AbsoluteFill>
  );
};

/* ================================= 13 SPERMATOGENESIS (1650f) ================================= */
export const SpermatogenesisScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [25, 140], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  const outT = interpolate(frame, [1590, 1635], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <LoopBg name="l2" opacity={0.25} />
      <Chapter num="08" title="Spermatogenesis" color={PK} sub="2n = 46 → four haploid sperm">
        <div style={{ display: "flex", alignItems: "center", gap: 30, opacity: outT }}>
          <div style={{ flex: 1 }}>
            <StagePill label="HUMAN EXAMPLE" color={PK} delay={8} />
            <div style={{ marginTop: 40 }}>
              <Bullets
                items={[
                  "Human sex cell starts diploid: 2n = 46",
                  "Meiosis I halves it: two cells with n = 23",
                  "Meiosis II splits them again: four sperm, each n = 23",
                  "Haploid (n) = one set · Diploid (2n) = two sets",
                ]}
                delay={20}
                size={33}
                color={AM}
                per={8}
              />
            </div>
          </div>
          <MeiosisFlow t={t} width={1180} start={46} label="sperm" />
        </div>
      </Chapter>
    </AbsoluteFill>
  );
};

/* ================================= 14 HOMOLOGOUS CHROMOSOMES (1650f) ================================= */
export const HomologousScene: React.FC = () => {
  const frame = useCurrentFrame();
  const locus = interpolate(frame, [180, 260], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <LoopBg name="l7" opacity={0.3} />
      <Chapter num="09" title="Homologous Chromosomes" color={CY} sub="matching pairs">
        <BeatOp from={12} to={780}>
          <Big size={64} delay={16}>
            Chromosomes come in <span style={{ color: CY }}>matching pairs</span>
          </Big>
          <div style={{ display: "flex", alignItems: "center", gap: 70, marginTop: 40 }}>
            <svg viewBox="-260 -190 520 380" style={{ width: 640, height: 470 }}>
              <g transform="rotate(-8)">
                <XChromo x={0} y={0} s={2.4} color={AM} glow={0.4} />
                {[[-38, -80], [30, 84]].map(([x, y], i) => (
                  <g key={i} opacity={locus}>
                    <circle cx={x} cy={y} r={12} fill={PK} />
                    <line x1={x} y1={y} x2={x + 60} y2={y - 46} stroke={PK} strokeWidth={3} />
                    <text x={x + 68} y={y - 50} fill={PK} fontSize={24} fontFamily={theme.fonts.body}>same locus</text>
                  </g>
                ))}
              </g>
              <g transform="translate(150 0) rotate(8)" opacity={locus}>
                <XChromo x={0} y={0} s={2.4} color={CY} glow={0.4} />
              </g>
            </svg>
            <div style={{ flex: 1 }}>
              <Bullets
                items={[
                  "A pair = one maternal + one paternal chromosome, similar in shape and size",
                  "They carry genes controlling the same inherited traits",
                  "Each gene sits at the same position (locus) on both chromosomes",
                  "Humans: 23 pairs — 22 pairs of autosomes + 1 pair of sex chromosomes",
                ]}
                delay={40}
                size={31}
                color={CY}
                per={8}
              />
            </div>
          </div>
        </BeatOp>
        <BeatOp from={800} to={1640}>
          <Big size={62} delay={810}>
            The sex chromosomes decide <span style={{ color: PK }}>XX or XY</span>
          </Big>
          <div style={{ display: "flex", gap: 40, marginTop: 60, justifyContent: "center" }}>
            {[
              ["XX", "FEMALE", CY],
              ["XY", "MALE", PK],
            ].map(([t, s, c], i) => (
              <Panel key={t} delay={840 + i * 18} style={{ width: 480, textAlign: "center", padding: "50px 30px" }}>
                <svg viewBox="-120 -100 240 200" style={{ width: 300, height: 250 }}>
                  <XChromo x={i === 0 ? -52 : -48} y={0} s={1.9} color={String(c)} />
                  {i === 0 ? <XChromo x={52} y={0} s={1.9} color={String(c)} /> : <line x1={-86} y1={60} x2={86} y2={-60} stroke={String(c)} strokeWidth={16} strokeLinecap="round" />}
                </svg>
                <div style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 40, color: String(c), marginTop: 10 }}>{t} — {s}</div>
              </Panel>
            ))}
          </div>
        </BeatOp>
      </Chapter>
    </AbsoluteFill>
  );
};

/* ================================= 15 PROPHASE I (2100f) ================================= */
export const ProphaseOneScene: React.FC = () => {
  const frame = useCurrentFrame();
  const tA = interpolate(frame, [25, 160], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  const tB = interpolate(frame, [1050, 1170], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  return (
    <AbsoluteFill>
      <LoopBg name="l4" opacity={0.25} />
      <Chapter num="10" title="Prophase I" color={AM} sub="the longest phase — 90% of meiosis">
        <BeatOp from={12} to={1000}>
          <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
            <div style={{ flex: 1 }}>
              <StagePill label="PROPHASE I" color={AM} delay={8} big />
              <div style={{ marginTop: 40 }}>
                <Bullets
                  items={[
                    "The longest and most complex phase — about 90% of meiosis",
                    "Chromosomes condense",
                    "Synapsis: homologous chromosomes pair up → a tetrad",
                    "A tetrad = 2 chromosomes = 4 chromatids (sister + non-sister)",
                  ]}
                  delay={20}
                  size={33}
                  color={AM}
                  per={8}
                />
              </div>
            </div>
            <TetradDiagram t={tA} width={620} />
          </div>
        </BeatOp>
        <BeatOp from={1020} to={2090}>
          <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
            <div style={{ flex: 1 }}>
              <Big size={58} delay={1030}>
                Crossing over = <span style={{ color: PK }}>variation</span>
              </Big>
              <div style={{ marginTop: 34 }}>
                <Bullets
                  items={[
                    "Non-sister chromatids break and reattach to each other",
                    "It happens at the chiasmata — the sites of crossing over",
                    "Result: chromosomes that are new combinations of genes",
                  ]}
                  delay={1060}
                  size={31}
                  color={PK}
                  per={8}
                />
              </div>
            </div>
            <TetradDiagram t={tB} width={680} />
          </div>
        </BeatOp>
      </Chapter>
    </AbsoluteFill>
  );
};

/* ================================= 16 MEIOSIS I (2100f) ================================= */
export const MeiosisOneScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [20, 120], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  const outT = interpolate(frame, [2040, 2085], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const step = frame > 1400 ? 2 : frame > 700 ? 1 : 0;
  const beats: [string, string, string][] = [
    ["METAPHASE I", "Tetrads align on the metaphase plate; orientation to the poles is random — independent assortment. The shortest phase.", CY],
    ["ANAPHASE I", "Homologous chromosomes separate and move to the poles — but sister chromatids stay together at their centromeres.", AM],
    ["TELOPHASE I", "Each pole now has a haploid set. Cytokinesis forms two haploid daughter cells.", GN],
  ];
  const stage = step === 0 ? "metaphase" : step === 1 ? "anaphase" : "telophase";
  return (
    <AbsoluteFill>
      <LoopBg name="l5" opacity={0.25} />
      <Chapter num="11" title="Meiosis I" color={CY} sub="the reduction division">
        <div style={{ display: "flex", alignItems: "center", gap: 40, opacity: outT }}>
          <MeioOne stage={stage as "metaphase" | "anaphase" | "telophase"} t={step === 2 ? interpolate(frame, [1420, 1600], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : t} width={620} />
          <div style={{ flex: 1 }}>
            <StagePill label={beats[step][0]} color={beats[step][2]} delay={4} />
            <div style={{ marginTop: 36, fontFamily: theme.fonts.body, fontSize: 36, color: TX, lineHeight: 1.45, maxWidth: 900, opacity: interpolate(frame, [20, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
              {beats[step][1]}
            </div>
            <div style={{ marginTop: 50, display: "flex", gap: 12 }}>
              {beats.map((b, i) => (
                <div key={i} style={{ height: 8, width: i === step ? 70 : 30, borderRadius: 4, background: i === step ? beats[step][2] : "rgba(255,255,255,0.15)" }} />
              ))}
            </div>
          </div>
        </div>
      </Chapter>
    </AbsoluteFill>
  );
};

/* ================================= 17 MEIOSIS II (2100f) ================================= */
export const MeiosisTwoScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (d: number) => spring({ frame: frame - d, fps, config: theme.spring.bouncy });
  const t = interpolate(frame, [1040, 1160], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  return (
    <AbsoluteFill>
      <LoopBg name="l10" opacity={0.3} />
      <Chapter num="12" title="Meiosis II" color={PK} sub="the equational division">
        <BeatOp from={12} to={1000}>
          <Big size={72} delay={18}>
            No interphase II — <span style={{ color: PK }}>no more DNA replication</span>
          </Big>
          <div style={{ marginTop: 40 }}>
            <Bullets items={["Meiosis II is basically mitosis, applied to both haploid cells", "The four phases repeat: prophase II → metaphase II → anaphase II → telophase II"]} delay={30} size={34} color={PK} per={8} />
          </div>
          <div style={{ display: "flex", gap: 22, marginTop: 60 }}>
            {["Prophase II — same as prophase in mitosis", "Metaphase II — chromosomes line up on the plate", "Anaphase II — sister chromatids finally separate", "Telophase II — nuclei form, cytokinesis follows"].map((s, i) => (
              <Panel key={i} delay={140 + i * 14} style={{ flex: 1, padding: 24 }}>
                <div style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 26, color: CY }}>{"II · " + ["PRO", "META", "ANA", "TELO"][i] + "PHASE"}</div>
                <div style={{ fontFamily: theme.fonts.body, fontSize: 23, color: DIM, marginTop: 8 }}>{s.split("— ")[1]}</div>
              </Panel>
            ))}
          </div>
        </BeatOp>
        <BeatOp from={1020} to={2090}>
          <Big size={64} delay={1030}>
            The result: <span style={{ color: GN }}>four haploid cells</span> — the gametes
          </Big>
          <div style={{ display: "flex", gap: 44, marginTop: 40, alignItems: "center" }}>
            <svg viewBox="-330 -170 660 340" style={{ width: 820, height: 420 }}>
              {[
                [-190, -70],
                [-190, 70],
                [190, -70],
                [190, 70],
              ].map(([x, y], i) => {
                const p = sp(1040 + i * 14);
                return (
                  <g key={i} opacity={p} transform={`translate(${interpolate(p, [0, 1], [x * 0.4, x])} ${interpolate(p, [0, 1], [y * 0.4, y])})`}>
                    <circle r={64} fill="rgba(34,211,238,0.08)" stroke={GN} strokeWidth={4} />
                    <circle r={28} fill="rgba(124,58,237,0.3)" stroke={VI} strokeWidth={3} />
                    <text y={104} textAnchor="middle" fill={DIM} fontSize={24} fontFamily={theme.fonts.body}>n = 23</text>
                  </g>
                );
              })}
              <text x={0} y={-140} textAnchor="middle" fill={GN} fontSize={30} fontFamily={theme.fonts.display} fontWeight={700} opacity={t}>
                gametes = sperm or egg
              </text>
            </svg>
            <div style={{ flex: 1 }}>
              <Bullets items={["Every gamete carries 23 chromosomes — one full set", "Chromosome number was halved in meiosis I; meiosis II separates the copies"]} delay={1080} size={31} color={GN} per={9} />
            </div>
          </div>
        </BeatOp>
      </Chapter>
    </AbsoluteFill>
  );
};

/* ================================= 18 FERTILIZATION (1650f) ================================= */
export const FertilizationScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [25, 140], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  return (
    <AbsoluteFill>
      <LoopBg name="l8" opacity={0.4} />
      <Chapter num="13" title="Fertilization" color={GN} sub="restoring the full set">
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 10 }}>
          <Big size={58} delay={16} align="center">
            <span style={{ color: PK }}>n</span> + <span style={{ color: CY }}>n</span> = <span style={{ color: GN }}>2n</span> — the chromosome number is restored
          </Big>
          <div style={{ marginTop: 40 }}>
            <ZygoteDiagram t={t} width={1360} />
          </div>
          <div style={{ marginTop: 30 }}>
            <Bullets items={["Fertilization = the fusion of a sperm and an egg", "A zygote is a fertilized egg — the first cell of a new organism, with 2n = 46"]} delay={170} size={31} color={GN} per={9} />
          </div>
        </div>
      </Chapter>
    </AbsoluteFill>
  );
};

/* ================================= 19 SHOWDOWN (1950f) ================================= */
export const ShowdownScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [12, 120], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  return (
    <AbsoluteFill>
      <LoopBg name="l1" opacity={0.3} />
      <Chapter num="14" title="Mitosis vs Meiosis" color={AM} sub="the final showdown">
        <BeatOp from={12} to={680}>
          <CompareTable
            t={t}
            title=""
            rows={[
              ["Daughter cells", "2 identical", "4 genetically different"],
              ["Chromosome number", "2n → 2n (same)", "2n → n (halved)"],
              ["Divisions", "One", "Two (I & II)"],
              ["Crossing over", "No", "Yes — in prophase I"],
              ["Produces", "Body cells: growth & repair", "Gametes: eggs & sperm"],
            ]}
          />
        </BeatOp>
        <BeatOp from={680} to={1290}>
          <Quiz
            q="Which event creates the genetic VARIATION in meiosis?"
            options={["Independent assortment only", "Crossing over in prophase I", "DNA replication"]}
            answer={1}
            explain="Crossing over at the chiasmata swaps segments between non-sister chromatids — new gene combinations!"
            qDelay={686}
            revealAt={880}
          />
        </BeatOp>
        <BeatOp from={1300} to={1940}>
          <Quiz
            q="A human sperm cell has how many chromosomes?"
            options={["46", "23", "92"]}
            answer={1}
            explain="Gametes are haploid: n = 23. Fertilization restores 2n = 46 in the zygote."
            qDelay={1306}
            revealAt={1490}
          />
        </BeatOp>
      </Chapter>
    </AbsoluteFill>
  );
};

/* ================================= 20 OUTRO (750f) ================================= */
export const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chips = ["INTERPHASE", "PROPHASE", "METAPHASE", "ANAPHASE", "TELOPHASE", "CYTOKINESIS", "MEIOSIS I", "MEIOSIS II", "FERTILIZATION"];
  return (
    <AbsoluteFill>
      <LoopBg name="l1" opacity={0.9} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(5,6,12,0.3) 0%, rgba(5,6,12,0.9) 100%)" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <div style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 96, color: TX, textAlign: "center", opacity: spring({ frame: frame - 6, fps, config: theme.spring.smooth }) }}>
          One cell. <span style={{ color: CY }}>Two copies.</span>
          <br />
          <span style={{ color: PK }}>Four gametes.</span> Infinite life.
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 60, flexWrap: "wrap", justifyContent: "center", maxWidth: 1300 }}>
          {chips.map((c, i) => {
            const p = spring({ frame: frame - 24 - i * 5, fps, config: theme.spring.snappy });
            return (
              <div
                key={c}
                style={{
                  fontFamily: theme.fonts.body,
                  fontSize: 24,
                  color: TX,
                  padding: "10px 20px",
                  borderRadius: 999,
                  border: "1px solid rgba(255,255,255,0.16)",
                  background: "rgba(255,255,255,0.05)",
                  opacity: p,
                  transform: `translateY(${interpolate(p, [0, 1], [24, 0])}px)`,
                }}
              >
                {c}
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 60, fontFamily: theme.fonts.body, fontSize: 30, color: DIM, opacity: interpolate(frame, [80, 110], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          Review your sheets — mitosis copies, meiosis creates.
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
