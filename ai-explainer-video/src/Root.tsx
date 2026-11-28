import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, staticFile, interpolate, useCurrentFrame } from "remotion";
import { theme, DURATION } from "./theme";
import { BgMesh, Stars, Grade, Grain, Vignette, ProgressBar } from "./components/Overlays";
import { Intro } from "./scenes/Intro";
import { DataScene } from "./scenes/DataScene";
import { NetworkScene } from "./scenes/NetworkScene";
import { TrainingScene } from "./scenes/TrainingScene";
import { InferenceScene } from "./scenes/InferenceScene";
import { FlywheelScene } from "./scenes/FlywheelScene";
import { OutroScene } from "./scenes/OutroScene";

const CUTS = [200, 480, 880, 1360, 1680, 1840];

const Sfx: React.FC = () => {
  return (
    <>
      {CUTS.map((c) => (
        <React.Fragment key={c}>
          <Sequence from={c - 46}>
            <Audio src={staticFile("sfx/riser.wav")} volume={0.5} />
          </Sequence>
          <Sequence from={c - 2}>
            <Audio src={staticFile("sfx/whoosh.wav")} volume={0.5} />
          </Sequence>
          <Sequence from={c}>
            <Audio src={staticFile("sfx/bass_hit.wav")} volume={0.6} />
          </Sequence>
        </React.Fragment>
      ))}
      {Array.from({ length: 9 }, (_, i) => 520 + i * 7).map((f) => (
        <Sequence key={`p${f}`} from={f}>
          <Audio src={staticFile("sfx/pop.wav")} volume={0.3} />
        </Sequence>
      ))}
      {Array.from({ length: 7 }, (_, i) => 1528 + i * 5).map((f) => (
        <Sequence key={`t${f}`} from={f}>
          <Audio src={staticFile("sfx/tick.wav")} volume={0.3} />
        </Sequence>
      ))}
      <Sequence from={1235}>
        <Audio src={staticFile("sfx/shimmer.wav")} volume={0.4} />
      </Sequence>
      <Sequence from={1562}>
        <Audio src={staticFile("sfx/shimmer.wav")} volume={0.4} />
      </Sequence>
      <Sequence from={1906}>
        <Audio src={staticFile("sfx/chime.wav")} volume={0.5} />
      </Sequence>
    </>
  );
};

const FadeBlack: React.FC = () => {
  const frame = useCurrentFrame();
  const o =
    interpolate(frame, [0, 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) +
    interpolate(frame, [1966, 1980], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: "#000", opacity: Math.min(1, o), pointerEvents: "none" }} />;
};

const Main: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: theme.colors.bg }}>
      <BgMesh />
      <Stars />
      <Sequence from={0} durationInFrames={200}>
        <Intro />
      </Sequence>
      <Sequence from={200} durationInFrames={280}>
        <DataScene />
      </Sequence>
      <Sequence from={480} durationInFrames={400}>
        <NetworkScene />
      </Sequence>
      <Sequence from={880} durationInFrames={480}>
        <TrainingScene />
      </Sequence>
      <Sequence from={1360} durationInFrames={320}>
        <InferenceScene />
      </Sequence>
      <Sequence from={1680} durationInFrames={160}>
        <FlywheelScene />
      </Sequence>
      <Sequence from={1840} durationInFrames={140}>
        <OutroScene />
      </Sequence>
      <Audio src={staticFile("sfx/music.wav")} volume={0.22} />
      <Sfx />
      <Grade />
      <Grain />
      <Vignette />
      <ProgressBar />
      <FadeBlack />
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="AIExplainer"
      component={Main}
      durationInFrames={DURATION}
      fps={30}
      width={1920}
      height={1080}
    />
  );
};
