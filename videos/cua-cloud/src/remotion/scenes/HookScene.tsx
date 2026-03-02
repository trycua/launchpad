import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { GridBackground } from "../components/GridBackground";
import { SmoothReveal } from "../components/SmoothReveal";
import { GradientText } from "../components/GradientText";
import { AnimatedKoala } from "../components/AnimatedKoala";
import { CUA, cuaEasings, GRADIENTS, HOOK_DURATION } from "../theme";
import { loadFont } from "@remotion/google-fonts/Urbanist";

const { fontFamily } = loadFont();

export const HOOK_SCENE_DURATION = HOOK_DURATION;

// ---------------------------------------------------------------------------
// GradientWave — multi-layered SVG wave with heavy blur for hazy, dreamy feel
// ---------------------------------------------------------------------------
const GradientWave: React.FC<{ frame: number }> = ({ frame }) => {
	const width = 1920;
	const height = 180;
	const shift = frame * 1.5;

	const makeWavePath = (
		speed: number,
		amplitude: number,
		yOffset: number,
		phaseOffset: number,
	): string => {
		const points: string[] = [];
		for (let x = 0; x <= width; x += 4) {
			const y =
				yOffset +
				Math.sin((x + shift * speed + phaseOffset) * 0.006) * amplitude +
				Math.sin((x - shift * speed * 0.7 + phaseOffset) * 0.01) *
					(amplitude * 0.6) +
				Math.sin((x + shift * speed * 1.3 + phaseOffset) * 0.004) *
					(amplitude * 0.8);
			points.push(`${x},${y}`);
		}
		return `M0,${height} L${points.join(" L")} L${width},${height} Z`;
	};

	const layers = [
		{ speed: 2.0, amplitude: 30, yOffset: height * 0.55, phaseOffset: 0, opacity: 0.25 },
		{ speed: 1.4, amplitude: 22, yOffset: height * 0.45, phaseOffset: 200, opacity: 0.18 },
		{ speed: 2.5, amplitude: 18, yOffset: height * 0.6, phaseOffset: 500, opacity: 0.12 },
	];

	return (
		<div
			style={{
				position: "absolute",
				bottom: 0,
				left: 0,
				width,
				height,
				opacity: 0.2,
				filter: "blur(40px)",
				pointerEvents: "none",
			}}
		>
			<svg
				width={width}
				height={height}
				viewBox={`0 0 ${width} ${height}`}
				preserveAspectRatio="none"
			>
				<defs>
					<linearGradient id="hookWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
						<stop offset="0%" stopColor={CUA.brand.blue} />
						<stop offset="45%" stopColor={CUA.brand.green} />
						<stop offset="100%" stopColor={CUA.brand.deepBlue} />
					</linearGradient>
				</defs>
				{layers.map((layer, i) => (
					<path
						key={i}
						d={makeWavePath(
							layer.speed,
							layer.amplitude,
							layer.yOffset,
							layer.phaseOffset,
						)}
						fill="url(#hookWaveGrad)"
						opacity={layer.opacity}
					/>
				))}
			</svg>
		</div>
	);
};

// ---------------------------------------------------------------------------
// HookScene — "Meet CUA Cloud v2" (120 frames / 4s)
//
// Timeline:
//   0-3     Grid fades in
//   3-12    "Meet" appears HUGE at scale 3.0 with SmoothReveal blur
//   12-40   Camera pulls back 3.0 -> 1.0, "CUA Cloud" fades in
//   38-48   "v2" slides in from right (dramatic, no overshoot)
//   38-48   Koala fades in with blur
//   50-80   ZOOM IN on v2 — scale 1.0 -> 3.5, transformOrigin shifts right
//           "Meet", "CUA Cloud", and koala fade out with blur (50-62)
//           ONLY the gradient "v2" remains, filling the viewport
//   95-120  Fade out (opacity only, v2 is already zoomed huge)
// ---------------------------------------------------------------------------
export const HookScene: React.FC = () => {
	const frame = useCurrentFrame();

	// --- Grid fade-in: frames 0-3 ---
	const gridOpacity = interpolate(frame, [0, 3], [0, CUA.grid.opacity], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
	});

	// --- Blur fade-in for the whole composition container: frames 0-10 ---
	const containerBlur = interpolate(frame, [0, 10], [14, 0], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.reveal,
	});
	const containerEntryOpacity = interpolate(frame, [0, 10], [0, 1], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.reveal,
	});

	// --- Camera pull-back: frames 12-40, scale 3.0 -> 1.0 ---
	const zoomScale = interpolate(frame, [12, 40], [3.0, 1.0], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.dramatic,
	});

	// --- "CUA Cloud" reveal: frames 18-34 ---
	const cloudOpacity = interpolate(frame, [18, 34], [0, 1], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.dramatic,
	});
	const cloudTranslateY = interpolate(frame, [18, 34], [20, 0], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.dramatic,
	});
	// Blur fade-in for "CUA Cloud" text
	const cloudBlur = interpolate(frame, [18, 34], [12, 0], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.dramatic,
	});

	// --- "v2" slide-in from right: frames 38-48 (dramatic, no overshoot) ---
	const v2TranslateX = interpolate(frame, [38, 48], [300, 0], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.dramatic,
	});
	const v2Opacity = interpolate(frame, [38, 45], [0, 1], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.reveal,
	});
	// Blur fade-in for "v2"
	const v2EntryBlur = interpolate(frame, [38, 48], [15, 0], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.dramatic,
	});

	// --- AnimatedKoala fade-in with blur: frames 38-48 ---
	const koalaEntryOpacity = interpolate(frame, [38, 48], [0, 1], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.reveal,
	});
	const koalaEntryBlur = interpolate(frame, [38, 48], [14, 0], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.reveal,
	});

	// --- ZOOM IN on v2: frames 50-80, scale 1.0 -> 3.5 ---
	const v2ZoomScale = interpolate(frame, [50, 80], [1.0, 3.5], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.dramatic,
	});

	// transformOrigin X shifts from 50% -> 78% to center on v2
	const originX = interpolate(frame, [50, 80], [50, 78], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.dramatic,
	});

	// --- Fade out "Meet", "CUA Cloud", and koala during zoom: frames 50-62 ---
	const discardOpacity = interpolate(frame, [50, 62], [1, 0], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.exit,
	});
	const discardBlur = interpolate(frame, [50, 62], [0, 15], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.exit,
	});

	// --- Exit: frames 95-120, fade out only (already zoomed) ---
	const exitOpacity = interpolate(frame, [95, 120], [1, 0], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.exit,
	});

	// Composite scale: pull-back phase, then v2 zoom-in phase
	// Pull-back settles at 1.0 by frame 40. v2 zoom kicks in at frame 50.
	const compositeScale = frame < 50 ? zoomScale : zoomScale * v2ZoomScale;

	// Master opacity: full until exit phase
	const masterOpacity = frame < 95 ? 1 : exitOpacity;

	// transformOrigin: center during pull-back, shifts right during v2 zoom
	const transformOrigin = `${originX}% 50%`;

	// Koala composite opacity: entry then discard
	const koalaOpacity = frame < 50
		? koalaEntryOpacity
		: koalaEntryOpacity * discardOpacity;
	const koalaBlur = frame < 50
		? koalaEntryBlur
		: discardBlur;

	// "Meet" discard filter (SmoothReveal handles entry; we layer discard on top)
	const meetWrapOpacity = frame < 50 ? 1 : discardOpacity;
	const meetWrapBlur = frame < 50 ? 0 : discardBlur;

	// "CUA Cloud" composite: entry blur then discard blur
	const cloudCompositeOpacity = frame < 50
		? cloudOpacity
		: cloudOpacity * discardOpacity;
	const cloudCompositeBlur = frame < 50
		? cloudBlur
		: discardBlur;

	// "v2" entry blur (no discard — v2 stays visible)
	const v2Blur = v2EntryBlur;

	return (
		<GridBackground gridOpacity={gridOpacity}>
			{/* Animated gradient wave at bottom */}
			<GradientWave frame={frame} />

			<AbsoluteFill
				style={{
					justifyContent: "center",
					alignItems: "center",
					opacity: masterOpacity,
				}}
			>
				{/* Master container with blur fade-in, pulls back 3.0->1.0, then zooms into v2 1.0->3.5 */}
				<div
					style={{
						transform: `scale(${compositeScale})`,
						transformOrigin,
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						gap: 0,
						willChange: "transform, filter, opacity",
						filter: `blur(${containerBlur}px)`,
						opacity: containerEntryOpacity,
					}}
				>
					{/* "Meet" — BLASTS in at frame 3, enormous at scale(3.0) */}
					{/* Wrapper applies discard fade-out + blur during zoom phase */}
					<div
						style={{
							opacity: meetWrapOpacity,
							filter: `blur(${meetWrapBlur}px)`,
							willChange: "opacity, filter",
						}}
					>
						<SmoothReveal
							durationInFrames={9}
							delay={3}
							direction="up"
							distance={30}
							blurAmount={20}
						>
							<div
								style={{
									fontFamily,
									fontSize: 200,
									fontWeight: 800,
									letterSpacing: "-0.04em",
									lineHeight: 1.0,
									color: CUA.ink.strong,
									textAlign: "center",
									whiteSpace: "nowrap",
								}}
							>
								Meet
							</div>
						</SmoothReveal>
					</div>

					{/* "CUA Cloud" + "v2" row — revealed as camera pulls back */}
					<div
						style={{
							transform: `translateY(${cloudTranslateY}px)`,
							marginTop: -4,
							display: "flex",
							alignItems: "center",
							gap: 16,
						}}
					>
						{/* Koala to the left of text — blur fade-in, then discard during zoom */}
						<div
							style={{
								opacity: koalaOpacity,
								filter: `blur(${koalaBlur}px)`,
								willChange: "opacity, filter",
							}}
						>
							<AnimatedKoala
								size={60}
								blinkAt={[55]}
								lookDirection="right"
								lookStartFrame={40}
								antennaWiggle
							/>
						</div>

						{/* "CUA Cloud" text — blur fade-in, then discard during zoom */}
						<div
							style={{
								fontFamily,
								fontSize: 90,
								fontWeight: 800,
								letterSpacing: "-0.04em",
								lineHeight: 1.1,
								textAlign: "center",
								whiteSpace: "nowrap",
								color: CUA.ink.strong,
								opacity: cloudCompositeOpacity,
								filter: `blur(${cloudCompositeBlur}px)`,
								willChange: "opacity, filter",
							}}
						>
							CUA Cloud
						</div>

						{/* "v2" — slides in from right with blur, then becomes the hero via zoom */}
						<div
							style={{
								transform: `translateX(${v2TranslateX}px)`,
								opacity: v2Opacity,
								filter: `blur(${v2Blur}px)`,
								willChange: "transform, opacity, filter",
							}}
						>
							<GradientText
								gradient={GRADIENTS.brand3}
								style={{
									fontFamily,
									fontSize: 90,
									fontWeight: 800,
									letterSpacing: "-0.04em",
									lineHeight: 1.1,
								}}
							>
								v2
							</GradientText>
						</div>
					</div>
				</div>
			</AbsoluteFill>
		</GridBackground>
	);
};
