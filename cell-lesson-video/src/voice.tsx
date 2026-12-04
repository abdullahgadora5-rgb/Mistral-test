import React from "react";
import { Audio, Sequence, staticFile } from "remotion";

/* Voiceover track — one clip per beat, frame = global start frame (30fps).
   Generated with edge-tts (en-US-AndrewNeural, rate +14%) — see /tmp/gen_voice.py */
type Cue = [id: string, frame: number];

export const VO_CUES: Cue[] = [
  ["title", 40],
  ["cell_1", 1216],
  ["cell_2", 1248],
  ["cell_3", 1984],
  ["cell_4", 2654],
  ["mitodef_1", 3316],
  ["mitodef_2", 4094],
  ["twojobs", 4960],
  ["cycle", 6614],
  ["interphase", 7814],
  ["prophase", 9464],
  ["metaphase", 11114],
  ["anaphase", 12764],
  ["telophase", 14414],
  ["mitorev_1", 16066],
  ["mitorev_2", 16734],
  ["mitorev_quiz", 17320],
  ["meiodef_1", 17866],
  ["meiodef_2", 18864],
  ["spermato", 19964],
  ["homol_1", 21616],
  ["homol_2", 22414],
  ["prop1_1", 23266],
  ["prop1_2", 24274],
  ["meio1_1", 25364],
  ["meio1_2", 26064],
  ["meio1_3", 26764],
  ["meio2_1", 27466],
  ["meio2_2", 28474],
  ["fert", 29564],
  ["show_1", 31216],
  ["show_2", 31894],
  ["show_3", 32514],
  ["outro", 33164],
];

export const Voiceover: React.FC = () => (
  <>
    {VO_CUES.map(([id, frame]) => (
      <Sequence key={id} from={frame} name={`vo-${id}`}>
        <Audio src={staticFile(`voice/${id}.mp3`)} volume={0.95} />
      </Sequence>
    ))}
  </>
);
