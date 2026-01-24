import React from "react";
import { Sequence, Audio, staticFile } from "remotion";
import { IntroScene, INTRO_SCENE_DURATION } from "./IntroScene";
import { FeaturesScene, FEATURES_SCENE_DURATION } from "./FeaturesScene";
import { DemoScene, DEMO_SCENE_DURATION } from "./DemoScene";
import { OutroScene, OUTRO_SCENE_DURATION } from "./OutroScene";

// Scene timing
const INTRO_START = 0;
const FEATURES_START = INTRO_START + INTRO_SCENE_DURATION;
const DEMO_START = FEATURES_START + FEATURES_SCENE_DURATION;
const OUTRO_START = DEMO_START + DEMO_SCENE_DURATION;

// Total duration
export const FULL_VIDEO_DURATION =
  INTRO_SCENE_DURATION +
  FEATURES_SCENE_DURATION +
  DEMO_SCENE_DURATION +
  OUTRO_SCENE_DURATION;

export const FullVideo: React.FC = () => {
  return (
    <>
      {/* Background music */}
      <Audio
        src={staticFile("background-music.wav")}
        volume={0.08}
        startFrom={0}
      />

      {/* Scene 1: Intro - Problem statement */}
      <Sequence from={INTRO_START} durationInFrames={INTRO_SCENE_DURATION}>
        <IntroScene />
      </Sequence>

      {/* Scene 2: Features - Key product features */}
      <Sequence from={FEATURES_START} durationInFrames={FEATURES_SCENE_DURATION}>
        <FeaturesScene />
      </Sequence>

      {/* Scene 3: Demo - Product in action */}
      <Sequence from={DEMO_START} durationInFrames={DEMO_SCENE_DURATION}>
        <DemoScene />
      </Sequence>

      {/* Scene 4: Outro - CTA */}
      <Sequence from={OUTRO_START} durationInFrames={OUTRO_SCENE_DURATION}>
        <OutroScene />
      </Sequence>
    </>
  );
};
