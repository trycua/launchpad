# Creating Videos

This guide explains how to create and structure videos in Launchpad.

## Creating a New Video Project

```bash
pnpm create-video
```

This interactive CLI will:
1. Ask for a video name (kebab-case, e.g., `product-launch`)
2. Ask for a display name (e.g., "Product Launch")
3. Let you choose video dimensions (1080p, 720p, 4K, square, vertical)
4. Scaffold all necessary files from `videos/_template`

## Video Project Structure

```
videos/your-video/
├── package.json
├── tsconfig.json
├── remotion.config.ts
├── next.config.js
├── public/                 # Video-specific assets
├── src/
│   ├── app/                # Next.js web player
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── remotion/
│   │   ├── Root.tsx        # Composition registry
│   │   ├── index.ts        # Entry point
│   │   └── scenes/         # Your video scenes
│   └── styles/
│       └── global.css
└── types/
    └── constants.ts        # Video dimensions, FPS
```

## Creating Scenes

### Basic Scene Structure

```tsx
import { AbsoluteFill, useCurrentFrame } from "remotion";

export const MY_SCENE_DURATION = 90;

export const MyScene: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: "#fff" }}>
      <h1>Frame: {frame}</h1>
    </AbsoluteFill>
  );
};
```

### Using Shared Components

```tsx
import { FadeIn, SlideUp } from "@launchpad/shared/components/animations";
import { COLORS } from "@launchpad/assets/brand";

export const MyScene: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.background.cream }}>
      <FadeIn durationInFrames={30} direction="up">
        <h1>Hello World</h1>
      </FadeIn>

      <SlideUp delay={15} distance={50}>
        <p>Subtitle appears after title</p>
      </SlideUp>
    </AbsoluteFill>
  );
};
```

### Register the Composition

Add your scene to `src/remotion/Root.tsx`:

```tsx
import { Composition } from "remotion";
import { MyScene, MY_SCENE_DURATION } from "./scenes/MyScene";
import { VIDEO_WIDTH, VIDEO_HEIGHT, VIDEO_FPS } from "../../types/constants";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MyScene"
        component={MyScene}
        durationInFrames={MY_SCENE_DURATION}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
    </>
  );
};
```

## Combining Scenes

Use `Series` to sequence multiple scenes:

```tsx
import { AbsoluteFill, Series, Audio, staticFile } from "remotion";
import { IntroScene, INTRO_DURATION } from "./IntroScene";
import { DemoScene, DEMO_DURATION } from "./DemoScene";
import { OutroScene, OUTRO_DURATION } from "./OutroScene";

export const FULL_VIDEO_DURATION = INTRO_DURATION + DEMO_DURATION + OUTRO_DURATION;

export const FullVideo: React.FC = () => {
  return (
    <AbsoluteFill>
      <Audio src={staticFile("music.wav")} volume={0.3} />

      <Series>
        <Series.Sequence durationInFrames={INTRO_DURATION}>
          <IntroScene />
        </Series.Sequence>

        <Series.Sequence durationInFrames={DEMO_DURATION}>
          <DemoScene />
        </Series.Sequence>

        <Series.Sequence durationInFrames={OUTRO_DURATION}>
          <OutroScene />
        </Series.Sequence>
      </Series>
    </AbsoluteFill>
  );
};
```

## Codex Tips

- Ask Codex to inspect an existing video package before creating new abstractions.
- Mention whether the change is scene-local, composition-level, or template-wide.
- Ask Codex to reuse `@launchpad/shared` and `@launchpad/assets` before creating custom helpers.
- For scaffolding changes, explicitly mention both `scripts/create-video.ts` and `videos/_template`.

## Rendering

```bash
pnpm --filter @launchpad/cuabench render
pnpm --filter @launchpad/cuabench render -- --scale=0.5
pnpm --filter @launchpad/cuabench render -- --composition=IntroScene
```