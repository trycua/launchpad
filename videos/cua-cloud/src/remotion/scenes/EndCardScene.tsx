import React from "react";
import {
	AbsoluteFill,
	useCurrentFrame,
	interpolate,
	Easing,
} from "remotion";
import { GridBackground } from "../components/GridBackground";
import { SmoothReveal } from "../components/SmoothReveal";
import { AnimatedKoala } from "../components/AnimatedKoala";
import { CUA, cuaEasings, ENDCARD_DURATION } from "../theme";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont } from "@remotion/google-fonts/Urbanist";

const { fontFamily } = loadFont();
const { fontFamily: monoFamily } = loadMono();

export const ENDCARD_SCENE_DURATION = ENDCARD_DURATION;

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
					<linearGradient id="endcardWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
						<stop offset="0%" stopColor="#61bcff" />
						<stop offset="45%" stopColor="#4fd37e" />
						<stop offset="100%" stopColor="#2d84c6" />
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
						fill="url(#endcardWaveGrad)"
						opacity={layer.opacity}
					/>
				))}
			</svg>
		</div>
	);
};

export const EndCardScene: React.FC = () => {
	const frame = useCurrentFrame();

	// ---------------------------------------------------------------------------
	// Koala entrance: frames 0-25
	// Starts HUGE (scale 2.0), scales down to 1.0 with blur clearing
	// ---------------------------------------------------------------------------
	const koalaScaleDown = interpolate(frame, [0, 25], [2.0, 1.0], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.smooth,
	});

	const koalaFadeIn = interpolate(frame, [0, 12], [0, 1], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
	});

	const koalaBlur = interpolate(frame, [0, 25], [15, 0], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.smooth,
	});

	// ---------------------------------------------------------------------------
	// CTA button: frames 35-50 bounce entrance with blur fade-in
	// ---------------------------------------------------------------------------
	const ctaScale = interpolate(frame, [35, 50], [0, 1.0], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.entrance,
	});

	const ctaOpacity = interpolate(frame, [35, 43], [0, 1], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
	});

	const ctaBlur = interpolate(frame, [35, 50], [12, 0], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: Easing.out(Easing.cubic),
	});

	// ---------------------------------------------------------------------------
	// Koala look direction (adjusted +5 frames)
	// Frame 40-55: Koala blinks at 45. Looks left at 50.
	// Frame 55-65: Koala looks right at 60.
	// Frame 65-70: Koala blinks at 65. Back to center.
	// ---------------------------------------------------------------------------
	let koalaLookDirection: "left" | "center" | "right" = "center";
	let koalaLookStartFrame = 0;

	if (frame >= 50 && frame < 60) {
		koalaLookDirection = "left";
		koalaLookStartFrame = 50;
	} else if (frame >= 60 && frame < 70) {
		koalaLookDirection = "right";
		koalaLookStartFrame = 60;
	} else if (frame >= 70) {
		koalaLookDirection = "center";
		koalaLookStartFrame = 70;
	}

	// ---------------------------------------------------------------------------
	// Breathing animation: frames 65-180
	// Subtle scale oscillation between 1.0 and 1.02
	// ---------------------------------------------------------------------------
	const breatheScale =
		frame >= 65 && frame < 180
			? Math.sin(frame * 0.08) * 0.02 + 1.0
			: 1.0;

	// ---------------------------------------------------------------------------
	// Exit: frames 200-250
	// Scale UP slightly (1.0 -> 1.15) while fading out — cinematic zoom-into-black
	// ---------------------------------------------------------------------------
	const exitScale = interpolate(frame, [200, 250], [1.0, 1.15], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.smooth,
	});

	const exitOpacity = interpolate(frame, [200, 250], [1, 0], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.exit,
	});

	// Combine scales: entrance (first 25 frames), then breathe, then exit
	let compositionScale: number;
	if (frame < 25) {
		compositionScale = koalaScaleDown;
	} else if (frame >= 200) {
		compositionScale = exitScale * breatheScale;
	} else {
		compositionScale = breatheScale;
	}

	const masterOpacity = frame < 200 ? koalaFadeIn : koalaFadeIn * exitOpacity;

	// Frames 250+: black
	if (frame >= 250) {
		return (
			<GridBackground gridOpacity={0}>
				<AbsoluteFill style={{ backgroundColor: CUA.bg.base }} />
			</GridBackground>
		);
	}

	return (
		<GridBackground>
			{/* Animated gradient wave at bottom */}
			<GradientWave frame={frame} />

			<AbsoluteFill
				style={{
					justifyContent: "center",
					alignItems: "center",
				}}
			>
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						gap: 28,
						opacity: masterOpacity,
						transform: `scale(${compositionScale})`,
						filter: frame < 25 ? `blur(${koalaBlur}px)` : undefined,
						willChange: "transform, opacity, filter",
					}}
				>
					{/* Animated Koala — big and centered */}
					<AnimatedKoala
						size={250}
						blinkAt={[45, 65]}
						lookDirection={koalaLookDirection}
						lookStartFrame={koalaLookStartFrame}
						antennaWiggle
					/>

					{/* "cua.ai" text — SmoothReveal from frame 25 */}
					<SmoothReveal
						durationInFrames={15}
						delay={25}
						direction="up"
						distance={15}
						blurAmount={6}
					>
						<div
							style={{
								fontFamily: monoFamily,
								fontSize: 28,
								fontWeight: 400,
								color: CUA.ink.muted,
								textAlign: "center",
							}}
						>
							cua.ai
						</div>
					</SmoothReveal>

					{/* "Try now ->" CTA pill button — bounce entrance from frame 35 with blur */}
					<div
						style={{
							opacity: ctaOpacity,
							transform: `scale(${ctaScale})`,
							filter: frame >= 35 && frame < 50 ? `blur(${ctaBlur}px)` : undefined,
							marginTop: 4,
						}}
					>
						<div
							style={{
								borderRadius: 999,
								background: CUA.brand.blue,
								boxShadow: `0 0 24px ${CUA.brand.glow}, 0 0 0 1px rgba(97, 188, 255, 0.2)`,
								color: "white",
								fontFamily,
								fontSize: 24,
								fontWeight: 600,
								padding: "18px 44px",
								display: "inline-flex",
								alignItems: "center",
								gap: 10,
							}}
						>
							Try now
							<span style={{ fontSize: 22 }}>&rarr;</span>
						</div>
					</div>
				</div>
			</AbsoluteFill>
		</GridBackground>
	);
};
