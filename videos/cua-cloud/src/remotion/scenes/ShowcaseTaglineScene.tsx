import React from "react";
import {
	AbsoluteFill,
	Img,
	useCurrentFrame,
	interpolate,
	Easing,
	staticFile,
} from "remotion";
import { GridBackground } from "../components/GridBackground";
import { SmoothReveal } from "../components/SmoothReveal";
import { GradientText } from "../components/GradientText";
import { AnimatedKoala } from "../components/AnimatedKoala";
import { CUA, GRADIENTS, SHOWCASE_TAGLINE_DURATION, cuaEasings } from "../theme";
import { loadFont } from "@remotion/google-fonts/Urbanist";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

const { fontFamily } = loadFont();
const { fontFamily: monoFamily } = loadMono();

export const SHOWCASE_TAGLINE_SCENE_DURATION = SHOWCASE_TAGLINE_DURATION;

// ---------------------------------------------------------------------------
// Card definitions — each represents a different agent activity
// ---------------------------------------------------------------------------

type ActivityType = "browsing" | "executing" | "navigating" | "typing" | "multitasking";

interface CardDef {
	type: ActivityType;
	label: string;
	/** Angle (radians) from which the card enters */
	entryAngle: number;
}

const CARDS: CardDef[] = [
	{ type: "browsing", label: "Browsing", entryAngle: (-3 * Math.PI) / 4 },
	{ type: "executing", label: "Executing", entryAngle: 0 },
	{ type: "navigating", label: "Navigating", entryAngle: (3 * Math.PI) / 4 },
	{ type: "typing", label: "Typing", entryAngle: -Math.PI / 4 },
	{ type: "multitasking", label: "Multitasking", entryAngle: Math.PI / 2 },
];

const CARD_WIDTH = 380;
const CARD_HEIGHT = 240;
const TITLE_BAR_HEIGHT = 28;

// ---------------------------------------------------------------------------
// macOS-style title bar with traffic lights
// ---------------------------------------------------------------------------

const TitleBar: React.FC<{ label: string }> = ({ label }) => (
	<div
		style={{
			height: TITLE_BAR_HEIGHT,
			background: "#1a1d23",
			borderTopLeftRadius: 8,
			borderTopRightRadius: 8,
			display: "flex",
			alignItems: "center",
			paddingLeft: 10,
			gap: 6,
		}}
	>
		<div style={{ width: 9, height: 9, borderRadius: "50%", background: "#ff5f57" }} />
		<div style={{ width: 9, height: 9, borderRadius: "50%", background: "#febc2e" }} />
		<div style={{ width: 9, height: 9, borderRadius: "50%", background: "#28c840" }} />
		<div
			style={{
				marginLeft: 12,
				fontFamily: monoFamily,
				fontSize: 10,
				fontWeight: 500,
				color: "rgba(255,255,255,0.4)",
				letterSpacing: "0.05em",
				textTransform: "uppercase",
			}}
		>
			{label}
		</div>
	</div>
);

// ---------------------------------------------------------------------------
// Agent cursor overlay — animated pointer at a given position
// ---------------------------------------------------------------------------

const AgentCursor: React.FC<{ x: number; y: number; visible: boolean }> = ({
	x,
	y,
	visible,
}) => {
	if (!visible) return null;
	return (
		<div
			style={{
				position: "absolute",
				left: x,
				top: y,
				width: 16,
				height: 20,
				zIndex: 20,
				filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.6))",
			}}
		>
			{/* Simple cursor arrow */}
			<svg width="16" height="20" viewBox="0 0 16 20" fill="none">
				<path
					d="M1 1L1 15L5.5 11L9.5 19L12 18L8 10L13.5 10L1 1Z"
					fill="white"
					stroke="#333"
					strokeWidth="1"
				/>
			</svg>
		</div>
	);
};

// ---------------------------------------------------------------------------
// Overlay window — a semi-transparent window panel overlaid on the desktop
// ---------------------------------------------------------------------------

interface OverlayWindowProps {
	top: number;
	left: number;
	width: number;
	height: number;
	title: string;
	accentColor: string;
	children?: React.ReactNode;
}

const OverlayWindow: React.FC<OverlayWindowProps> = ({
	top,
	left,
	width,
	height,
	title,
	accentColor,
	children,
}) => (
	<div
		style={{
			position: "absolute",
			top,
			left,
			width,
			height,
			borderRadius: 4,
			overflow: "hidden",
			border: `1px solid ${accentColor}44`,
			boxShadow: `0 4px 16px rgba(0,0,0,0.5)`,
			display: "flex",
			flexDirection: "column",
			zIndex: 10,
		}}
	>
		{/* Mini title bar */}
		<div
			style={{
				height: 16,
				background: `${accentColor}cc`,
				display: "flex",
				alignItems: "center",
				paddingLeft: 6,
				gap: 3,
			}}
		>
			<div style={{ width: 5, height: 5, borderRadius: "50%", background: "rgba(255,255,255,0.6)" }} />
			<div style={{ width: 5, height: 5, borderRadius: "50%", background: "rgba(255,255,255,0.4)" }} />
			<div style={{ width: 5, height: 5, borderRadius: "50%", background: "rgba(255,255,255,0.4)" }} />
			<div
				style={{
					marginLeft: 6,
					fontSize: 7,
					fontFamily: monoFamily,
					color: "rgba(255,255,255,0.8)",
					fontWeight: 500,
				}}
			>
				{title}
			</div>
		</div>
		{/* Content area */}
		<div
			style={{
				flex: 1,
				background: "rgba(14,16,20,0.85)",
				backdropFilter: "blur(2px)",
				padding: 6,
			}}
		>
			{children}
		</div>
	</div>
);

// ---------------------------------------------------------------------------
// Activity-specific overlays rendered on top of the desktop screenshot
// ---------------------------------------------------------------------------

const BrowsingOverlay: React.FC<{ frame: number; enterFrame: number }> = ({ frame, enterFrame }) => {
	const elapsed = Math.max(0, frame - enterFrame);
	const loadPct = interpolate(elapsed, [0, 60], [0, 100], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.entrance,
	});
	const cursorX = interpolate(elapsed, [0, 80], [60, 200], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.smooth,
	});
	const cursorY = interpolate(elapsed, [0, 80], [100, 60], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.smooth,
	});
	return (
		<>
			<OverlayWindow
				top={20}
				left={40}
				width={280}
				height={150}
				title="Browser — agent"
				accentColor="#61bcff"
			>
				{/* URL bar with loading progress */}
				<div
					style={{
						height: 10,
						borderRadius: 3,
						background: "rgba(255,255,255,0.07)",
						position: "relative",
						overflow: "hidden",
						marginBottom: 5,
					}}
				>
					<div
						style={{
							position: "absolute",
							top: 0,
							left: 0,
							height: "100%",
							width: `${loadPct}%`,
							background: "rgba(97,188,255,0.35)",
							borderRadius: 3,
						}}
					/>
				</div>
				{/* Page content skeleton */}
				<div style={{ height: 20, borderRadius: 3, background: "rgba(97,188,255,0.18)", marginBottom: 4 }} />
				<div style={{ height: 8, width: "80%", borderRadius: 2, background: "rgba(255,255,255,0.06)", marginBottom: 3 }} />
				<div style={{ height: 8, width: "65%", borderRadius: 2, background: "rgba(255,255,255,0.06)", marginBottom: 3 }} />
				<div style={{ height: 8, width: "72%", borderRadius: 2, background: "rgba(255,255,255,0.06)" }} />
			</OverlayWindow>
			<AgentCursor x={cursorX} y={cursorY} visible={elapsed > 10} />
		</>
	);
};

const ExecutingOverlay: React.FC<{ frame: number; enterFrame: number }> = ({ frame, enterFrame }) => {
	const elapsed = Math.max(0, frame - enterFrame);
	const visibleLines = Math.min(5, Math.floor(elapsed / 20));
	const cursorOn = Math.floor(frame / 15) % 2 === 0;
	return (
		<>
			<OverlayWindow
				top={50}
				left={60}
				width={260}
				height={120}
				title="Terminal — bash"
				accentColor="#4fd37e"
			>
				{Array.from({ length: visibleLines }).map((_, i) => (
					<div
						key={i}
						style={{
							height: 5,
							width: `${45 + (i * 11) % 30}%`,
							borderRadius: 2,
							background: "#4fd37e",
							opacity: 0.6,
							marginBottom: 3,
						}}
					/>
				))}
				{/* Blinking cursor line */}
				<div style={{ display: "flex", alignItems: "center", gap: 3 }}>
					<div style={{ height: 5, width: "18%", borderRadius: 2, background: "#4fd37e", opacity: 0.7 }} />
					<div
						style={{
							width: 5,
							height: 9,
							background: "#4fd37e",
							opacity: cursorOn ? 0.9 : 0,
							borderRadius: 1,
						}}
					/>
				</div>
			</OverlayWindow>
			<AgentCursor x={180} y={140} visible={elapsed > 8} />
		</>
	);
};

const NavigatingOverlay: React.FC<{ frame: number; enterFrame: number }> = ({ frame, enterFrame }) => {
	const elapsed = Math.max(0, frame - enterFrame);
	const cursorX = interpolate(elapsed, [0, 90], [100, 180], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.smooth,
	});
	const cursorY = interpolate(elapsed, [0, 90], [60, 120], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.smooth,
	});
	const iconColors = ["#61bcff", "#4fd37e", "#a78bfa", "#ffbd2e", "#61bcff", "#ff5f56"];
	return (
		<>
			<OverlayWindow
				top={25}
				left={50}
				width={270}
				height={140}
				title="File Manager — /home"
				accentColor="#a78bfa"
			>
				<div style={{ display: "flex", height: "100%" }}>
					{/* Sidebar */}
					<div
						style={{
							width: 45,
							borderRight: "1px solid rgba(255,255,255,0.06)",
							display: "flex",
							flexDirection: "column",
							gap: 4,
							paddingTop: 4,
							paddingRight: 4,
						}}
					>
						{[35, 28, 32].map((w, i) => (
							<div
								key={i}
								style={{
									height: 5,
									width: `${w}px`,
									borderRadius: 2,
									background: "rgba(255,255,255,0.08)",
								}}
							/>
						))}
					</div>
					{/* File grid */}
					<div style={{ flex: 1, padding: 6, display: "flex", flexWrap: "wrap", gap: 6, alignContent: "flex-start" }}>
						{iconColors.map((color, i) => (
							<div key={i} style={{ width: 18, height: 18, borderRadius: 3, background: color, opacity: 0.5 }} />
						))}
					</div>
				</div>
			</OverlayWindow>
			<AgentCursor x={cursorX} y={cursorY} visible={elapsed > 12} />
		</>
	);
};

const TypingOverlay: React.FC<{ frame: number; enterFrame: number }> = ({ frame, enterFrame }) => {
	const elapsed = Math.max(0, frame - enterFrame);
	const visibleLines = Math.min(6, Math.floor(elapsed / 25) + 1);
	const lineColors = ["#4fd37e", "#61bcff", "#f6f8fb", "#a78bfa", "#4fd37e", "#61bcff"];
	const lineWidths = [65, 50, 75, 38, 60, 45];
	return (
		<>
			<OverlayWindow
				top={30}
				left={45}
				width={275}
				height={145}
				title="Editor — main.py"
				accentColor="#61bcff"
			>
				{lineColors.slice(0, visibleLines).map((color, i) => (
					<div
						key={i}
						style={{
							height: 5,
							width: `${lineWidths[i]}%`,
							borderRadius: 2,
							background: color,
							opacity: 0.55,
							marginBottom: 3,
						}}
					/>
				))}
			</OverlayWindow>
			<AgentCursor x={220} y={90} visible={elapsed > 6} />
		</>
	);
};

const MultitaskingOverlay: React.FC<{ frame: number; enterFrame: number }> = ({ frame, enterFrame }) => {
	const elapsed = Math.max(0, frame - enterFrame);
	const cursorX = interpolate(elapsed, [0, 40, 80], [80, 200, 140], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
	});
	const cursorY = interpolate(elapsed, [0, 40, 80], [50, 100, 70], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
	});
	return (
		<>
			{/* Small browser window */}
			<OverlayWindow
				top={15}
				left={20}
				width={170}
				height={85}
				title="Browser"
				accentColor="#61bcff"
			>
				<div style={{ height: 8, borderRadius: 2, background: "rgba(97,188,255,0.2)", marginBottom: 3 }} />
				<div style={{ height: 5, width: "70%", borderRadius: 2, background: "rgba(255,255,255,0.06)" }} />
			</OverlayWindow>
			{/* Small terminal window */}
			<OverlayWindow
				top={60}
				left={130}
				width={160}
				height={75}
				title="Terminal"
				accentColor="#4fd37e"
			>
				<div style={{ height: 5, width: "55%", borderRadius: 2, background: "#4fd37e", opacity: 0.5, marginBottom: 3 }} />
				<div style={{ height: 5, width: "40%", borderRadius: 2, background: "#4fd37e", opacity: 0.4 }} />
			</OverlayWindow>
			{/* Small editor window */}
			<OverlayWindow
				top={105}
				left={55}
				width={150}
				height={70}
				title="Editor"
				accentColor="#a78bfa"
			>
				<div style={{ height: 5, width: "60%", borderRadius: 2, background: "#a78bfa", opacity: 0.5, marginBottom: 3 }} />
				<div style={{ height: 5, width: "45%", borderRadius: 2, background: "#f6f8fb", opacity: 0.3 }} />
			</OverlayWindow>
			<AgentCursor x={cursorX} y={cursorY} visible={elapsed > 10} />
		</>
	);
};

// ---------------------------------------------------------------------------
// DesktopScreenshot — real screenshot with activity overlays
// ---------------------------------------------------------------------------

interface DesktopScreenshotProps {
	type: ActivityType;
	label: string;
	frame: number;
	enterFrame: number;
}

const DesktopScreenshot: React.FC<DesktopScreenshotProps> = ({
	type,
	label,
	frame,
	enterFrame,
}) => {
	const renderOverlay = () => {
		switch (type) {
			case "browsing":
				return <BrowsingOverlay frame={frame} enterFrame={enterFrame} />;
			case "executing":
				return <ExecutingOverlay frame={frame} enterFrame={enterFrame} />;
			case "navigating":
				return <NavigatingOverlay frame={frame} enterFrame={enterFrame} />;
			case "typing":
				return <TypingOverlay frame={frame} enterFrame={enterFrame} />;
			case "multitasking":
				return <MultitaskingOverlay frame={frame} enterFrame={enterFrame} />;
		}
	};

	return (
		<div
			style={{
				width: CARD_WIDTH,
				height: CARD_HEIGHT,
				borderRadius: 8,
				border: "1px solid rgba(255, 255, 255, 0.08)",
				boxShadow: "0 8px 24px rgba(0, 0, 0, 0.4)",
				overflow: "hidden",
				display: "flex",
				flexDirection: "column",
			}}
		>
			<TitleBar label={label} />
			{/* Desktop screenshot with activity overlay */}
			<div
				style={{
					flex: 1,
					position: "relative",
					overflow: "hidden",
					background: "#0e1014",
				}}
			>
				<Img
					src={staticFile("desktop-screenshot.png")}
					style={{
						width: "100%",
						height: "100%",
						objectFit: "cover",
					}}
				/>
				{/* Activity overlay layer */}
				<div
					style={{
						position: "absolute",
						top: 0,
						left: 0,
						width: "100%",
						height: "100%",
					}}
				>
					{renderOverlay()}
				</div>
			</div>
		</div>
	);
};

// ---------------------------------------------------------------------------
// Positioning helpers
// ---------------------------------------------------------------------------

interface CardPosition {
	x: number;
	y: number;
	scale: number;
	rotateX: number;
	rotateY: number;
	opacity: number;
	blur: number;
}

/**
 * Phase 1 (frames 0-120): Cards enter from edges then orbit.
 * Phase 2 (frames 120-150): Cards converge inward and fade to zero opacity.
 */
const getCardPosition = (
	cardIndex: number,
	frame: number,
	totalCards: number,
	entryAngle: number,
): CardPosition => {
	const enterStart = 10 + cardIndex * 10;
	const progress = Math.max(0, frame - enterStart);

	// --- Phase 1: Entry + orbit (frames 0-120) ---

	// Radius: starts at 800, converges to 260 (backloaded via Easing.in(cubic))
	const entryRadiusProgress = interpolate(progress, [0, 70], [0, 1], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: Easing.in(Easing.cubic),
	});
	const orbitRadius = interpolate(entryRadiusProgress, [0, 1], [800, 260]);

	// Base angle from even distribution, blended from entryAngle
	const baseAngle = (cardIndex / totalCards) * Math.PI * 2;
	const currentAngle =
		entryAngle * (1 - entryRadiusProgress) + (baseAngle + frame * 0.008) * entryRadiusProgress;
	const orbitAngle = entryRadiusProgress >= 1 ? baseAngle + frame * 0.008 : currentAngle;

	// --- Phase 2: Convergence (frames 120-150) ---
	const convergeProgress = interpolate(frame, [120, 150], [0, 1], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: Easing.in(Easing.cubic),
	});

	// Radius shrinks from orbit position (260) to 0
	const radius = frame < 120
		? orbitRadius
		: interpolate(convergeProgress, [0, 1], [260, 0]);

	// Scale: entry 0.6->0.85, then convergence shrinks 0.85->0.4
	const entryScale = interpolate(entryRadiusProgress, [0, 1], [0.6, 0.85]);
	const scale = frame < 120
		? entryScale
		: interpolate(convergeProgress, [0, 1], [0.85, 0.4]);

	// Opacity: fade in during entry with smooth easing, fade to zero during convergence
	const entryOpacity = interpolate(progress, [0, 15], [0, 1], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.entrance,
	});
	const opacity = frame < 120
		? entryOpacity
		: interpolate(convergeProgress, [0, 1], [1, 0]);

	// Blur: starts at 12px and clears to 0 over the first 15 frames of entry
	const entryBlur = interpolate(progress, [0, 15], [12, 0], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.entrance,
	});
	const blur = frame < 120 ? entryBlur : 0;

	// Compute X/Y from polar coordinates (Y squished 0.6x for elliptical orbit)
	const x = Math.cos(orbitAngle) * radius;
	const y = Math.sin(orbitAngle) * radius * 0.6;

	// 3D tilt
	const rotateY = Math.cos(orbitAngle) * 12;
	const rotateX = 5 + Math.sin(frame * 0.03 + cardIndex) * 3;

	return { x, y, scale, rotateX, rotateY, opacity, blur };
};

// ---------------------------------------------------------------------------
// ShowcaseTaglineScene — 300 frames (10s)
// ---------------------------------------------------------------------------

export const ShowcaseTaglineScene: React.FC = () => {
	const frame = useCurrentFrame();

	// --- Wobble for cards ---
	const wobble = (index: number) => Math.sin(frame * 0.03 + index) * 8;

	// --- Eyebrow text: "BUILT FOR COMPUTER USE" ---
	// Fade out frames 130-150
	const eyebrowOpacity = interpolate(frame, [130, 150], [1, 0], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.exit,
	});

	// --- Grid pulse at frame 205 ---
	const gridPulse =
		frame >= 205 && frame <= 220
			? interpolate(frame, [205, 212, 220], [0.16, 0.4, 0.16], {
					extrapolateLeft: "clamp",
					extrapolateRight: "clamp",
				})
			: 0.16;

	const gridOpacity = frame < 5
		? interpolate(frame, [0, 5], [0, 0.16], {
				extrapolateLeft: "clamp",
				extrapolateRight: "clamp",
				easing: cuaEasings.entrance,
			})
		: gridPulse;

	// --- Koala fade in: frames 208-215 ---
	const koalaOpacity = interpolate(frame, [208, 215], [0, 1], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.entrance,
	});
	const koalaY = interpolate(frame, [208, 215], [15, 0], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.entrance,
	});

	// --- Master exit: frames 260-295 ---
	const exitOpacity = interpolate(frame, [260, 295], [1, 0], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.smooth,
	});

	const masterOpacity = frame < 260 ? 1 : exitOpacity;

	// --- Black hold: frames 295-300 ---
	if (frame >= 295) {
		return (
			<GridBackground gridOpacity={0}>
				<AbsoluteFill style={{ backgroundColor: CUA.bg.base }} />
			</GridBackground>
		);
	}

	return (
		<GridBackground gridOpacity={gridOpacity}>
			<AbsoluteFill
				style={{
					justifyContent: "center",
					alignItems: "center",
					opacity: masterOpacity,
				}}
			>
				{/* Eyebrow text: "BUILT FOR COMPUTER USE" */}
				<div
					style={{
						position: "absolute",
						top: 80,
						left: 0,
						right: 0,
						display: "flex",
						justifyContent: "center",
						opacity: eyebrowOpacity,
					}}
				>
					<SmoothReveal
						durationInFrames={10}
						delay={0}
						direction="up"
						distance={20}
						blurAmount={6}
					>
						<div
							style={{
								fontFamily: monoFamily,
								fontSize: 20,
								fontWeight: 500,
								textTransform: "uppercase",
								letterSpacing: "0.12em",
								color: CUA.ink.muted,
								textAlign: "center",
							}}
						>
							Built for computer use
						</div>
					</SmoothReveal>
				</div>

				{/* 3D perspective container for desktop cards */}
				<div
					style={{
						position: "absolute",
						top: "50%",
						left: "50%",
						width: 1,
						height: 1,
						perspective: 1200,
						transformStyle: "preserve-3d",
					}}
				>
					{CARDS.map((card, i) => {
						const pos = getCardPosition(i, frame, CARDS.length, card.entryAngle);

						// After convergence (frame 150+), cards are fully transparent — skip rendering
						if (frame >= 150) return null;

						const rotation = wobble(i);

						return (
							<div
								key={card.type}
								style={{
									position: "absolute",
									left: "50%",
									top: "50%",
									transform: `
										translate(-50%, -50%)
										translate(${pos.x}px, ${pos.y}px)
										scale(${pos.scale})
										rotateX(${pos.rotateX}deg)
										rotateY(${pos.rotateY}deg)
										rotate(${rotation}deg)
									`,
									opacity: pos.opacity,
									transformStyle: "preserve-3d",
									filter: pos.blur > 0 ? `blur(${pos.blur}px)` : undefined,
								}}
							>
								<DesktopScreenshot
									type={card.type}
									label={card.label}
									frame={frame}
									enterFrame={10 + i * 10}
								/>
							</div>
						);
					})}
				</div>

				{/* Tagline text block — centered */}
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						textAlign: "center",
						position: "relative",
						zIndex: 10,
					}}
				>
					{/* Line 1: "The infrastructure" — frames 145-175 */}
					<SmoothReveal
						durationInFrames={30}
						delay={145}
						direction="up"
						distance={30}
						blurAmount={12}
					>
						<div
							style={{
								fontFamily,
								fontSize: 88,
								fontWeight: 800,
								letterSpacing: "-0.04em",
								lineHeight: 1.05,
								color: CUA.ink.strong,
								textAlign: "center",
							}}
						>
							The infrastructure
						</div>
					</SmoothReveal>

					{/* Line 2: "your computer use agents" — frames 165-190 */}
					<SmoothReveal
						durationInFrames={25}
						delay={165}
						direction="up"
						distance={30}
						blurAmount={12}
					>
						<div
							style={{
								fontFamily,
								fontSize: 88,
								fontWeight: 800,
								letterSpacing: "-0.04em",
								lineHeight: 1.05,
								color: CUA.ink.strong,
								textAlign: "center",
							}}
						>
							your{" "}
							<GradientText gradient={GRADIENTS.brand5}>
								computer use agents
							</GradientText>
						</div>
					</SmoothReveal>

					{/* Line 3: "deserve." — frames 185-205 */}
					<SmoothReveal
						durationInFrames={20}
						delay={185}
						direction="up"
						distance={30}
						blurAmount={12}
					>
						<div
							style={{
								fontFamily,
								fontSize: 88,
								fontWeight: 800,
								letterSpacing: "-0.04em",
								lineHeight: 1.05,
								color: CUA.ink.strong,
								textAlign: "center",
							}}
						>
							deserve.
						</div>
					</SmoothReveal>

					{/* AnimatedKoala below text — fades in frames 208-215 */}
					<div
						style={{
							marginTop: 32,
							opacity: koalaOpacity,
							transform: `translateY(${koalaY}px)`,
							display: "flex",
							justifyContent: "center",
						}}
					>
						<AnimatedKoala
							size={45}
							blinkAt={[230, 260]}
							antennaWiggle
						/>
					</div>
				</div>
			</AbsoluteFill>
		</GridBackground>
	);
};
