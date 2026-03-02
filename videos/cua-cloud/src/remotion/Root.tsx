import { Composition } from "remotion";
import { HookScene, HOOK_SCENE_DURATION } from "./scenes/HookScene";
import { DemoScene, DEMO_SCENE_DURATION } from "./scenes/DemoScene";
import { ShowcaseTaglineScene, SHOWCASE_TAGLINE_SCENE_DURATION } from "./scenes/ShowcaseTaglineScene";
import { EndCardScene, ENDCARD_SCENE_DURATION } from "./scenes/EndCardScene";
import { FullVideo, FULL_VIDEO_DURATION } from "./scenes/FullVideo";
import { VIDEO_WIDTH, VIDEO_HEIGHT, VIDEO_FPS } from "../../types/constants";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="CuaCloudHook"
        component={HookScene}
        durationInFrames={HOOK_SCENE_DURATION}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
      <Composition
        id="CuaCloudDemo"
        component={DemoScene}
        durationInFrames={DEMO_SCENE_DURATION}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
      <Composition
        id="CuaCloudShowcaseTagline"
        component={ShowcaseTaglineScene}
        durationInFrames={SHOWCASE_TAGLINE_SCENE_DURATION}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
      <Composition
        id="CuaCloudEndCard"
        component={EndCardScene}
        durationInFrames={ENDCARD_SCENE_DURATION}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
      <Composition
        id="CuaCloudFull"
        component={FullVideo}
        durationInFrames={FULL_VIDEO_DURATION}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
    </>
  );
};
