import React from "react";
import { Composition } from "remotion";
import { VIDEO_WIDTH, VIDEO_HEIGHT, VIDEO_FPS } from "../../types/constants";
import { IntroScene, INTRO_SCENE_DURATION } from "./scenes/IntroScene";
import { ProblemScene, PROBLEM_SCENE_DURATION } from "./scenes/ProblemScene";
import { FeaturesScene, FEATURES_SCENE_DURATION } from "./scenes/FeaturesScene";
import { DemoScene, DEMO_SCENE_DURATION } from "./scenes/DemoScene";
import { OutroScene, OUTRO_SCENE_DURATION } from "./scenes/OutroScene";
import { FullVideo, FULL_VIDEO_DURATION } from "./scenes/FullVideo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Full video composition */}
      <Composition
        id="LaudosLaunchFull"
        component={FullVideo}
        durationInFrames={FULL_VIDEO_DURATION}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />

      {/* Individual scene compositions for preview */}
      <Composition
        id="IntroScene"
        component={IntroScene}
        durationInFrames={INTRO_SCENE_DURATION}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />

      <Composition
        id="ProblemScene"
        component={ProblemScene}
        durationInFrames={PROBLEM_SCENE_DURATION}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />

      <Composition
        id="FeaturesScene"
        component={FeaturesScene}
        durationInFrames={FEATURES_SCENE_DURATION}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />

      <Composition
        id="DemoScene"
        component={DemoScene}
        durationInFrames={DEMO_SCENE_DURATION}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />

      <Composition
        id="OutroScene"
        component={OutroScene}
        durationInFrames={OUTRO_SCENE_DURATION}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
    </>
  );
};
