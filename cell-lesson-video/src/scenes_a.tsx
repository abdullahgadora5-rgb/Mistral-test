import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "./theme";
import { Chapter, Big, Bullets, Quiz, LoopBg, Fade, StagePill } from "./chrome";
import { StageCell, XChromo, Chromatin } from "./diagrams";

const TX = theme.colors.text;
const DIM = theme.colors.textDim;
const CY = theme.colors.accent;
const VI = theme.colors.primary;
const AM = theme.colors.amber;
const GN = theme.colors.green;
const PK = theme.colors.pink;

/* glass panel */
export const Panel: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  delay?: number;
  dir?: number;
}> = ({ children, style, delay = 0, dir = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: theme.spring.smooth });
  return (
    <div
      style={{
        background: "rgba(255,255,255,0.035)",
        border: "1px solid rgba(255,255,255,0.09)",
        borderRadius: 26,
        padding: 40,
        opacity: p,
        transform: `translateX(${interpolate(p, [0, 1], [dir === 0 ? 0 : dir * 60, 0])}px) scale(${interpolate(p, [0, 1], [0.96, 1])})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const progress = (a: number, b: number) => {
  const f = useCurrentFrame();
  return interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};

/* ================================= 01 TITLE ================================= */
export const TitleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const pT = spring({ frame: frame - 30, fps, config: theme.spring.smooth });
  const agenda = ["MITOSIS — 5 stages", "CYTOKINESIS", "MEIOSIS I & II", "FERTILIZATION", "REVIEW QUIZ"];
  const out = interpolate(frame, [durationInFrames - 30, durationInFrames - 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <LoopBg name="l1" opacity={0.95} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(5,6,12,0.25) 0%, rgba(5,6,12,0.85) 100%)" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", opacity: 1 - out }}>
        <div style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 30, color: CY, letterSpacing: "0.35em", opacity: spring({ frame: frame - 16, fps }) }}>
          THE COMPLETE VISUAL LESSON
        </div>
        <div style={{ display: "flex", gap: 26, marginTop: 18 }}>
          {"CELL DIVISION".split("").map((c, i) => {
            const sp = spring({ frame: frame - 30 - i * 3.2, fps, config: theme.spring.bouncy });
            return (
              <span
                key={i}
                style={{
                  fontFamily: theme.fonts.display,
                  fontWeight: 700,
                  fontSize: 148,
                  color: TX,
                  display: "inline-block",
                  opacity: sp,
                  transform: `translateY(${interpolate(sp, [0, 1], [80, 0])}px) rotate(${interpolate(sp, [0, 1], [-6, 0])}deg)`,
                  textShadow: "0 0 80px rgba(34,211,238,0.35)",
                }}
              >
                {c}
              </span>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 40, marginTop: 14, opacity: pT }}>
          <span style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 54, color: CY }}>MITOSIS</span>
          <span style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 54, color: DIM }}>&</span>
          <span style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 54, color: PK }}>MEIOSIS</span>
        </div>
        <div style={{ display: "flex", gap: 14, marginTop: 60, flexWrap: "wrap", justifyContent: "center", maxWidth: 1250 }}>
          {agenda.map((a, i) => {
            const sp = spring({ frame: frame - 90 - i * 9, fps, config: theme.spring.snappy });
            return (
              <div
                key={a}
                style={{
                  fontFamily: theme.fonts.body,
                  fontSize: 26,
                  color: TX,
                  padding: "12px 24px",
                  borderRadius: 999,
                  border: "1px solid rgba(255,255,255,0.16)",
                  background: "rgba(255,255,255,0.04)",
                  opacity: sp,
                  transform: `translateY(${interpolate(sp, [0, 1], [30, 0])}px)`,
                }}
              >
                {a}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ================================= 02 CELL BASICS ================================= */
const AnatomyCell: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (d: number) => spring({ frame: frame - d, fps, config: theme.spring.smooth });
  const labels: [string, number, number, string, number][] = [
    ["Cell membrane", -10, -275, CY, 30],
    ["Cytoplasm", -285, 40, DIM, 50],
    ["Nucleus — the control center", 90, -120, VI, 60],
    ["DNA — the instruction manual", 150, 90, AM, 75],
    ["Organelles — tiny machines", -300, 200, GN, 90],
  ];
  return (
    <svg viewBox="-400 -330 800 660" style={{ width: 820, height: 680, overflow: "visible" }}>
      <circle r={290} fill="rgba(34,211,238,0.05)" stroke={CY} strokeWidth={5} opacity={sp(10)} />
      <circle r={150} fill="rgba(124,58,237,0.10)" stroke={VI} strokeWidth={4} opacity={sp(40)} />
      <Chromatin x={-30} y={-10} s={1.15} opacity={sp(60)} />
      <Chromatin x={45} y={30} s={0.9} color={theme.colors.pink} opacity={sp(68)} />
      {[
        [-140, 120],
        [-100, -170],
        [110, -60],
        [160, 60],
        [-40, 190],
      ].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`} opacity={sp(75 + i * 4)}>
          <ellipse rx={26} ry={15} fill="rgba(52,211,153,0.5)" stroke={GN} strokeWidth={2.5} transform={`rotate(${i * 37})`} />
        </g>
      ))}
      {labels.map(([txt, x, y, c, d], i) => {
        const p = sp(d);
        return (
          <g key={i} opacity={p} transform={`translate(${x} ${y})`}>
            <line x1={0} y1={0} x2={interpolate(p, [0, 1], [0, i === 4 ? 120 : i === 1 ? 90 : 40])} y2={i === 4 ? -60 : i === 1 ? -20 : 40} stroke={c} strokeWidth={2.5} opacity={0.7} />
            <text x={i === 4 ? 130 : i === 1 ? 100 : 46} y={i === 4 ? -66 : i === 1 ? -26 : 46} fill={c} fontSize={28} fontFamily={theme.fonts.body} fontWeight={600}>
              {txt}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const CellBasicsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const why = frame > 620;
  const spW = (d: number) => spring({ frame: frame - d, fps, config: theme.spring.bouncy });
  const chromoT = interpolate(frame, [1750, 1950], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const chromoBack = interpolate(frame, [2750, 2950], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <LoopBg name="l1" opacity={0.4} />
      <Chapter num="01" title="The Cell" sub="before we divide anything">
        {/* beat 1: statement */}
        <div style={{ opacity: interpolate(frame, [30, 60, 560, 620], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          <Big size={76}>
            Every living thing is <span style={{ color: CY }}>built from cells</span>
          </Big>
          <div style={{ marginTop: 24, fontFamily: theme.fonts.body, fontSize: 32, color: DIM }}>
            And every cell comes from a cell that divided.
          </div>
        </div>
        {/* beat 2: anatomy */}
        <div style={{ opacity: interpolate(frame, [620, 660, 1180, 1240], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          <div style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 46, color: TX, marginBottom: 10 }}>Meet a cell</div>
          <AnatomyCell />
        </div>
        {/* beat 3: why divide */}
        <div style={{ opacity: interpolate(frame, [1240, 1290, 1740, 1790], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          <div style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 52, color: TX }}>Why do cells divide?</div>
          <div style={{ display: "flex", gap: 30, marginTop: 60 }}>
            {[
              ["GROWTH", "more cells = bigger organism", CY],
              ["REPAIR", "replace damaged cells", GN],
              ["REPRODUCTION", "make eggs & sperm", PK],
            ].map(([t, s, c], i) => (
              <Panel key={t} delay={1290 + i * 14 - 1240} style={{ width: 430, textAlign: "center" }}>
                <div style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 40, color: c }}>{t}</div>
                <div style={{ fontFamily: theme.fonts.body, fontSize: 27, color: DIM, marginTop: 12 }}>{s}</div>
              </Panel>
            ))}
          </div>
        </div>
        {/* beat 4: chromosomes */}
        <div style={{ opacity: interpolate(frame, [1790, 1840], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * chromoBack }}>
          <div style={{ display: "flex", alignItems: "center", gap: 60 }}>
            <svg viewBox="-160 -160 320 320" style={{ width: 400, height: 400, flexShrink: 0 }}>
              <Chromatin x={0} y={0} s={1.6} opacity={1 - chromoT} />
              <XChromo x={0} y={0} s={2.6} condensed={chromoT} glow={chromoT} />
            </svg>
            <div>
              <Big size={62}>
                DNA is packaged into <span style={{ color: AM }}>chromosomes</span>
              </Big>
              <div style={{ marginTop: 26, fontFamily: theme.fonts.body, fontSize: 32, color: DIM, maxWidth: 900 }}>
                Tight, tidy X-shaped bundles — the form DNA takes when a cell gets ready to divide.
              </div>
              <div style={{ marginTop: 30 }}>
                <Bullets items={["Human body cells hold 46 chromosomes", "Chromosomes carry the genes that make you, you"]} delay={2000 - 1790} color={AM} />
              </div>
            </div>
          </div>
        </div>
      </Chapter>
    </AbsoluteFill>
  );
};

/* ================================= 03 MITOSIS DEFINITION ================================= */
export const MitoDefScene: React.FC = () => {
  const frame = useCurrentFrame();
  const half = frame > 1800;
  return (
    <AbsoluteFill>
      <LoopBg name={half ? "l2" : "l1"} opacity={half ? 0.55 : 0.4} />
      <Chapter num="02" title="Mitosis" color={CY} sub="the copy machine">
        <div style={{ opacity: interpolate(frame, [30, 60, 1740, 1800], [0, 1, 1, 0.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          <Big size={88}>
            1 parent cell → <span style={{ color: CY }}>2 identical</span> daughter cells
          </Big>
          <div style={{ marginTop: 46, maxWidth: 1400 }}>
            <Bullets
              items={[
                "Mitosis = the process of cell division that produces two daughter cells from one parent cell",
                "The daughters are identical to one another — and to the original parent",
                "This is how you grow, and how cuts heal",
              ]}
              delay={60}
              size={36}
              color={CY}
            />
          </div>
        </div>
        <div style={{ opacity: interpolate(frame, [1800, 1860], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          <Big size={70}>
            What actually divides? First the <span style={{ color: AM }}>nucleus</span> — the DNA
          </Big>
          <div style={{ marginTop: 40, display: "flex", gap: 24 }}>
            <Panel delay={1860} style={{ flex: 1 }}>
              <div style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 36, color: AM }}>MITOSIS (nuclear division)</div>
              <div style={{ fontFamily: theme.fonts.body, fontSize: 30, color: DIM, marginTop: 10 }}>Dividing up the genetic material — the DNA</div>
            </Panel>
            <Panel delay={1890} dir={1} style={{ flex: 1 }}>
              <div style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 36, color: PK }}>…then the cytoplasm splits too</div>
              <div style={{ fontFamily: theme.fonts.body, fontSize: 30, color: DIM, marginTop: 10 }}>That second step is called cytokinesis → next chapter</div>
            </Panel>
          </div>
        </div>
      </Chapter>
    </AbsoluteFill>
  );
};

/* ================================= 04 TWO JOBS ================================= */
export const TwoJobsScene: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <LoopBg name="l3" opacity={0.35} />
      <Chapter num="03" title="Two Jobs" color={AM} sub="nucleus first, cytoplasm second">
        <Big size={64} delay={20}>
          Cell division is <span style={{ color: AM }}>two separate jobs</span>
        </Big>
        <div style={{ display: "flex", gap: 28, marginTop: 50 }}>
          <Panel delay={50} dir={-1} style={{ flex: 1.1 }}>
            <div style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 42, color: CY }}>1 · MITOSIS</div>
            <div style={{ fontFamily: theme.fonts.body, fontSize: 30, color: TX, marginTop: 14 }}>Nuclear division</div>
            <div style={{ fontFamily: theme.fonts.body, fontSize: 28, color: DIM, marginTop: 8 }}>Dividing up the genetic material (DNA)</div>
            <svg viewBox="-170 -170 340 340" style={{ width: 330, height: 330, marginTop: 20 }}>
              <XChromo x={0} y={0} s={2.2} color={AM} glow={0.7} />
              <text y={150} textAnchor="middle" fill={AM} fontSize={24} fontFamily={theme.fonts.body}>DNA → copied → sorted</text>
            </svg>
          </Panel>
          <Panel delay={90} dir={1} style={{ flex: 1.1 }}>
            <div style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 42, color: PK }}>2 · CYTOKINESIS</div>
            <div style={{ fontFamily: theme.fonts.body, fontSize: 30, color: TX, marginTop: 14 }}>Cytoplasmic division</div>
            <div style={{ fontFamily: theme.fonts.body, fontSize: 28, color: DIM, marginTop: 8 }}>Usually between late anaphase and the end of telophase</div>
            <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                <div style={{ width: 14, height: 14, borderRadius: 7, background: GN }} />
                <div style={{ fontFamily: theme.fonts.body, fontSize: 29, color: TX }}>
                  <b style={{ color: GN }}>Plants:</b> cell plate forms
                </div>
              </div>
              <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                <div style={{ width: 14, height: 14, borderRadius: 7, background: "#FA5C6E" }} />
                <div style={{ fontFamily: theme.fonts.body, fontSize: 29, color: TX }}>
                  <b style={{ color: "#FA5C6E" }}>Animals:</b> cleavage — the membrane pinches in
                </div>
              </div>
            </div>
          </Panel>
        </div>
      </Chapter>
    </AbsoluteFill>
  );
};

/* ================================= 05 CYCLE OVERVIEW ================================= */
export const CycleOverviewScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stages: [string, string, string][] = [
    ["INTERPHASE", "prepare & copy", DIM],
    ["PROPHASE", "condense", CY],
    ["METAPHASE", "line up", AM],
    ["ANAPHASE", "pull apart", theme.colors.red],
    ["TELOPHASE", "split", GN],
  ];
  return (
    <AbsoluteFill>
      <LoopBg name="l4" opacity={0.4} />
      <Chapter num="04" title="The Roadmap" color={VI} sub="one division, five stages">
        <Big size={66} delay={16}>
          Mitosis in <span style={{ color: VI }}>five stages</span>
        </Big>
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 90 }}>
          {stages.map(([name, s, c], i) => {
            const p = spring({ frame: frame - 60 - i * 16, fps, config: theme.spring.bouncy });
            return (
              <React.Fragment key={name}>
                {i > 0 && (
                  <div style={{ fontSize: 44, color: DIM, opacity: p }}>→</div>
                )}
                <div
                  style={{
                    width: 260,
                    padding: "26px 20px",
                    borderRadius: 20,
                    background: "rgba(255,255,255,0.045)",
                    border: `2px solid ${c}55`,
                    textAlign: "center",
                    opacity: p,
                    transform: `translateY(${interpolate(p, [0, 1], [50, 0])}px)`,
                    boxShadow: `0 0 ${30 * p}px ${c}22`,
                  }}
                >
                  <div style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 33, color: c }}>{name}</div>
                  <div style={{ fontFamily: theme.fonts.body, fontSize: 24, color: DIM, marginTop: 8 }}>{s}</div>
                </div>
              </React.Fragment>
            );
          })}
        </div>
        <div style={{ marginTop: 70, opacity: interpolate(frame, [180, 210], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          <Bullets items={["Interphase = preparation: the cell is NOT dividing yet, it is getting ready", "Then four stages of division: prophase → metaphase → anaphase → telophase"]} delay={186} size={32} color={VI} />
        </div>
      </Chapter>
    </AbsoluteFill>
  );
};

/* ================================= 06-10 STAGE SCENES ================================= */
export const StageScene: React.FC<{
  num: string;
  stage: "interphase" | "prophase" | "metaphase" | "anaphase" | "telophase";
  title: string;
  tagline: string;
  bullets: string[];
  loop: string;
  plantSplit?: boolean;
}> = ({ num, stage, title, tagline, bullets, loop, plantSplit = false }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [40, 200], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });
  const tOut = interpolate(frame, [2440, 2560], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const local = (frame - 1790) as number;
  return (
    <AbsoluteFill>
      <LoopBg name={loop} opacity={0.32} />
      <Chapter num={num} title={title} color={CY} sub={tagline}>
        <div style={{ display: "flex", alignItems: "center", gap: 40, opacity: tOut }}>
          <div style={{ flexShrink: 0 }}>
            {plantSplit ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ fontFamily: theme.fonts.body, fontSize: 21, color: "#FA5C6E", marginLeft: 24 }}>ANIMAL — cleavage furrow</div>
                <StageCell stage={stage} t={t} width={395} />
                <div style={{ fontFamily: theme.fonts.body, fontSize: 21, color: GN, marginLeft: 24 }}>PLANT — cell plate</div>
                <StageCell stage={stage} t={t} plant width={395} />
              </div>
            ) : (
              <StageCell stage={stage} t={t} width={840} />
            )}
          </div>
          <div style={{ flex: 1 }}>
            <StagePill label={title.toUpperCase()} delay={10} big color={CY} />
            <div style={{ marginTop: 34 }}>
              <Bullets items={bullets} delay={40} size={34} color={AM} per={16} />
            </div>
          </div>
        </div>
        {/* plant vs animal note for late stages */}
        {plantSplit && local > 0 && null}
      </Chapter>
    </AbsoluteFill>
  );
};

/* ================================= 11 MITOSIS REVIEW ================================= */
export const MitoReviewScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (d: number) => spring({ frame: frame - d, fps, config: theme.spring.bouncy });
  const half = frame > 1750;
  const quizAt = 2350;
  return (
    <AbsoluteFill>
      <LoopBg name="l6" opacity={0.35} />
      <Chapter num="06" title="Mitosis — Review" color={GN} sub="outcome + plant vs animal">
        <div style={{ opacity: interpolate(frame, [30, 60, 1690, 1750], [0, 1, 1, 0.12], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          <Big size={72} delay={24}>
            The outcome: <span style={{ color: GN }}>same chromosome number, every time</span>
          </Big>
          <div style={{ display: "flex", alignItems: "center", gap: 44, marginTop: 60 }}>
            <Panel delay={60} style={{ textAlign: "center", padding: "30px 50px" }}>
              <div style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 74, color: CY }}>2n</div>
              <div style={{ fontFamily: theme.fonts.body, fontSize: 24, color: DIM }}>parent</div>
            </Panel>
            <div style={{ fontFamily: theme.fonts.display, fontSize: 70, color: TX, opacity: sp(90) }}>→</div>
            <Panel delay={110} style={{ textAlign: "center", padding: "30px 50px" }}>
              <div style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 74, color: GN }}>2n · 2n</div>
              <div style={{ fontFamily: theme.fonts.body, fontSize: 24, color: DIM }}>two identical daughters</div>
            </Panel>
          </div>
          <div style={{ marginTop: 46, maxWidth: 1500 }}>
            <Bullets
              items={[
                "1 parent cell → 2 identical daughter cells",
                "Chromosome number stays the same from one generation to the next",
              ]}
              delay={140}
              size={33}
              color={GN}
            />
          </div>
        </div>
        <div style={{ opacity: interpolate(frame, [1750, 1800], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, width: 1560 }}>
            <div />
            <div style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 34, color: CY, textAlign: "center" }}>PLANT CELL</div>
            <div style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 34, color: PK, textAlign: "center" }}>ANIMAL CELL</div>
            {[
              ["Centrioles", "Absent", "Present", PK],
              ["Cytokinesis", "Cell plate formation", "Cleavage furrow", GN],
            ].map(([k, a, b, c], i) => (
              <React.Fragment key={k}>
                <div style={{ fontFamily: theme.fonts.body, fontSize: 30, color: DIM, alignSelf: "center", opacity: sp(1820 + i * 16) }}>{k}</div>
                <div style={{ border: `1.5px solid ${c}55`, background: `${c}11`, borderRadius: 14, padding: "22px 20px", textAlign: "center", fontFamily: theme.fonts.body, fontSize: 30, color: TX, opacity: sp(1820 + i * 16), transform: `scale(${interpolate(sp(1820 + i * 16), [0, 1], [0.9, 1])})` }}>{a}</div>
                <div style={{ border: `1.5px solid ${c}55`, background: `${c}11`, borderRadius: 14, padding: "22px 20px", textAlign: "center", fontFamily: theme.fonts.body, fontSize: 30, color: TX, opacity: sp(1834 + i * 16), transform: `scale(${interpolate(sp(1834 + i * 16), [0, 1], [0.9, 1])})` }}>{b}</div>
              </React.Fragment>
            ))}
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, opacity: interpolate(frame, [quizAt, quizAt + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          <Quiz
            q="What forms when a PLANT cell divides its cytoplasm?"
            options={["A cleavage furrow", "A cell plate", "A new nucleus"]}
            answer={1}
            explain="Plants build a cell plate between the two nuclei. Animals use a cleavage furrow."
            revealAt={quizAt + 130}
          />
        </div>
      </Chapter>
    </AbsoluteFill>
  );
};
