import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, staticFile } from "remotion";
import { theme, DURATION } from "./theme";
import { Grade, Grain, Vignette, ProgressBar } from "./components/Overlays";
import { Voiceover } from "./voice";
import { L1, L2, L3, L4, L5, L6, L7, L8, L9, L10 } from "./three/loops";
import { TitleScene, CellBasicsScene, MitoDefScene, TwoJobsScene, CycleOverviewScene, StageScene, MitoReviewScene } from "./scenes_a";
import {
  MeioDefScene,
  SpermatogenesisScene,
  HomologousScene,
  ProphaseOneScene,
  MeiosisOneScene,
  MeiosisTwoScene,
  FertilizationScene,
  ShowdownScene,
  OutroScene,
} from "./scenes_b";

/* v2 tight cut — 33,900 frames ≈ 18.8 min */
export const CUTS = [
  1200, 3300, 4950, 6600, 7800, 9450, 11100, 12750, 14400, 16050, 17850, 19950, 21600, 23250, 25350, 27450, 29550, 31200, 33150,
];

const Sfx: React.FC = () => (
  <>
    {CUTS.map((c) => (
      <React.Fragment key={c}>
        <Sequence from={c - 46}>
          <Audio src={staticFile("sfx/riser.wav")} volume={0.4} />
        </Sequence>
        <Sequence from={c - 2}>
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.45} />
        </Sequence>
        <Sequence from={c}>
          <Audio src={staticFile("sfx/bass_hit.wav")} volume={0.5} />
        </Sequence>
      </React.Fragment>
    ))}
    {[16050, 33150].map((f) => (
      <Sequence key={`ch${f}`} from={f}>
        <Audio src={staticFile("sfx/chime.wav")} volume={0.4} />
      </Sequence>
    ))}
  </>
);

const Main: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: theme.colors.bg }}>
      <Sequence from={0} durationInFrames={1200} name="01-Title">
        <TitleScene />
      </Sequence>
      <Sequence from={1200} durationInFrames={2100} name="02-CellBasics">
        <CellBasicsScene />
      </Sequence>
      <Sequence from={3300} durationInFrames={1650} name="03-MitosisDefinition">
        <MitoDefScene />
      </Sequence>
      <Sequence from={4950} durationInFrames={1650} name="04-TwoJobs">
        <TwoJobsScene />
      </Sequence>
      <Sequence from={6600} durationInFrames={1200} name="05-Roadmap">
        <CycleOverviewScene />
      </Sequence>
      <Sequence from={7800} durationInFrames={1650} name="06-Interphase">
        <StageScene num="05" stage="interphase" title="Interphase" tagline="prepare & copy" loop="l3"
          bullets={[
            "The cell prepares for division — it is NOT dividing yet",
            "DNA is replicated — every chromosome is copied exactly",
            "Organelles are replicated — the cell stocks up on machinery",
            "The cell increases in size",
            "Identical preparation in animal and plant cells",
          ]}
        />
      </Sequence>
      <Sequence from={9450} durationInFrames={1650} name="07-Prophase">
        <StageScene num="06" stage="prophase" title="Prophase" tagline="pack & aim" loop="l4"
          bullets={[
            "Chromosomes continue to condense — DNA packs into tight X shapes",
            "Centrioles move to each pole of the cell",
            "The nuclear envelope dissolves — the DNA is now exposed",
            "Spindle fibers begin to reach across the cell",
          ]}
        />
      </Sequence>
      <Sequence from={11100} durationInFrames={1650} name="08-Metaphase">
        <StageScene num="07" stage="metaphase" title="Metaphase" tagline="line up" loop="l5"
          bullets={[
            "The cell prepares the chromosomes for division",
            "Chromosomes line up at the center of the cell — the metaphase plate",
            "Spindle fibers attach from the poles to each chromosome at the centromere",
            "Identical in animal and plant cells",
          ]}
        />
      </Sequence>
      <Sequence from={12750} durationInFrames={1650} name="09-Anaphase">
        <StageScene num="08" stage="anaphase" title="Anaphase" tagline="pull apart" loop="l9"
          bullets={[
            "The chromosomes divide",
            "Spindle fibers pull the chromosomes apart toward the poles",
            "Half of each chromosome — a chromatid — moves to each daughter cell",
            "Every new cell receives one complete copy of the DNA",
          ]}
        />
      </Sequence>
      <Sequence from={14400} durationInFrames={1650} name="10-Telophase">
        <StageScene num="09" stage="telophase" title="Telophase" tagline="two cells emerge" loop="l6" plantSplit
          bullets={[
            "The cytoplasm divides",
            "DNA spreads out — two nuclei form",
            "Animal cell: the membrane pinches in — the cleavage furrow",
            "Plant cell: a new cell wall — the cell plate — forms between the nuclei",
          ]}
        />
      </Sequence>
      <Sequence from={16050} durationInFrames={1800} name="11-MitosisReview">
        <MitoReviewScene />
      </Sequence>
      <Sequence from={17850} durationInFrames={2100} name="12-MeiosisDefinition">
        <MeioDefScene />
      </Sequence>
      <Sequence from={19950} durationInFrames={1650} name="13-Spermatogenesis">
        <SpermatogenesisScene />
      </Sequence>
      <Sequence from={21600} durationInFrames={1650} name="14-Homologous">
        <HomologousScene />
      </Sequence>
      <Sequence from={23250} durationInFrames={2100} name="15-ProphaseI">
        <ProphaseOneScene />
      </Sequence>
      <Sequence from={25350} durationInFrames={2100} name="16-MeiosisI">
        <MeiosisOneScene />
      </Sequence>
      <Sequence from={27450} durationInFrames={2100} name="17-MeiosisII">
        <MeiosisTwoScene />
      </Sequence>
      <Sequence from={29550} durationInFrames={1650} name="18-Fertilization">
        <FertilizationScene />
      </Sequence>
      <Sequence from={31200} durationInFrames={1950} name="19-Showdown">
        <ShowdownScene />
      </Sequence>
      <Sequence from={33150} durationInFrames={750} name="20-Outro">
        <OutroScene />
      </Sequence>
      <Grade />
      <Grain />
      <Vignette />
      <ProgressBar />
      <Voiceover />
      <Sfx />
      <Audio src={staticFile("sfx/music_loop.wav")} volume={0.16} loop />
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="CellLesson" component={Main} durationInFrames={DURATION} fps={30} width={1920} height={1080} />
      <Composition id="L1" component={L1} durationInFrames={150} fps={30} width={1920} height={1080} />
      <Composition id="L2" component={L2} durationInFrames={150} fps={30} width={1920} height={1080} />
      <Composition id="L3" component={L3} durationInFrames={150} fps={30} width={1920} height={1080} />
      <Composition id="L4" component={L4} durationInFrames={150} fps={30} width={1920} height={1080} />
      <Composition id="L5" component={L5} durationInFrames={150} fps={30} width={1920} height={1080} />
      <Composition id="L6" component={L6} durationInFrames={150} fps={30} width={1920} height={1080} />
      <Composition id="L7" component={L7} durationInFrames={150} fps={30} width={1920} height={1080} />
      <Composition id="L8" component={L8} durationInFrames={150} fps={30} width={1920} height={1080} />
      <Composition id="L9" component={L9} durationInFrames={150} fps={30} width={1920} height={1080} />
      <Composition id="L10" component={L10} durationInFrames={150} fps={30} width={1920} height={1080} />
    </>
  );
};
