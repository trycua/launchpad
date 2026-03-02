import { AbsoluteFill, Series } from "remotion";
import { HookScene, HOOK_SCENE_DURATION } from "./HookScene";
import { DemoScene, DEMO_SCENE_DURATION } from "./DemoScene";
import { ShowcaseTaglineScene, SHOWCASE_TAGLINE_SCENE_DURATION } from "./ShowcaseTaglineScene";
import { EndCardScene, ENDCARD_SCENE_DURATION } from "./EndCardScene";

export const FULL_VIDEO_DURATION =
	HOOK_SCENE_DURATION +
	DEMO_SCENE_DURATION +
	SHOWCASE_TAGLINE_SCENE_DURATION +
	ENDCARD_SCENE_DURATION;

export const FullVideo: React.FC = () => {
	return (
		<AbsoluteFill>
			<Series>
				<Series.Sequence durationInFrames={HOOK_SCENE_DURATION}>
					<HookScene />
				</Series.Sequence>

				<Series.Sequence durationInFrames={DEMO_SCENE_DURATION}>
					<DemoScene />
				</Series.Sequence>

				<Series.Sequence durationInFrames={SHOWCASE_TAGLINE_SCENE_DURATION}>
					<ShowcaseTaglineScene />
				</Series.Sequence>

				<Series.Sequence durationInFrames={ENDCARD_SCENE_DURATION}>
					<EndCardScene />
				</Series.Sequence>
			</Series>
		</AbsoluteFill>
	);
};
