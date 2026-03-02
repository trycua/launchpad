import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from "remotion";
import { GridBackground } from "../components/GridBackground";
import { SmoothReveal } from "../components/SmoothReveal";
import { BrowserFrame } from "../components/BrowserFrame";
import { AnimatedCursor } from "../components/AnimatedCursor";
import { GradientText } from "../components/GradientText";
import { CUA, cuaEasings, DEMO_DURATION } from "../theme";
import { loadFont } from "@remotion/google-fonts/Urbanist";

const { fontFamily } = loadFont();

export const DEMO_SCENE_DURATION = DEMO_DURATION;

// ---------------------------------------------------------------------------
// SpecItem — small spec display with icon
// ---------------------------------------------------------------------------
const SpecItem: React.FC<{ icon: string; label: string }> = ({
	icon,
	label,
}) => {
	const iconPath =
		icon === "cpu"
			? "M4 4h8v8H4zM6 1v3m4-3v3M6 12v3m4-3v3M1 6h3m-3 4h3M12 6h3m-3 4h3"
			: icon === "ram"
				? "M2 5h12v6H2zM4 5V3m4 2V3m4 2V3M4 11v2m4-2v2m4-2v2"
				: "M3 3h10v10H3zM7 7h2v2H7z";

	return (
		<div style={{ display: "flex", alignItems: "center", gap: 6 }}>
			<svg
				width="14"
				height="14"
				viewBox="0 0 16 16"
				fill="none"
				style={{ opacity: 0.5 }}
			>
				<path
					d={iconPath}
					stroke="white"
					strokeWidth="1.2"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</svg>
			<span
				style={{
					fontFamily,
					fontSize: 14,
					color: CUA.ink.muted,
				}}
			>
				{label}
			</span>
		</div>
	);
};

// ---------------------------------------------------------------------------
// SandboxCard — "just-falcon" style running sandbox card
// Purple/blue gradient header, green dot, specs, Open in Browser button
// ---------------------------------------------------------------------------
const SandboxCard: React.FC<{
	name: string;
	statusDotColor: string;
	statusLabel?: string;
	showContent?: boolean;
	contentOpacity?: number;
}> = ({
	name,
	statusDotColor,
	statusLabel,
	showContent = true,
	contentOpacity = 1,
}) => {
	return (
		<div
			style={{
				width: 280,
				height: 380,
				borderRadius: 12,
				border: "1px solid rgba(255, 255, 255, 0.1)",
				overflow: "hidden",
				display: "flex",
				flexDirection: "column",
				background: "#1a1d23",
			}}
		>
			{/* Gradient header */}
			<div
				style={{
					height: "40%",
					background:
						"linear-gradient(135deg, #7c5cbf 0%, #6a8fd8 50%, #b794e8 100%)",
					flexShrink: 0,
				}}
			/>

			{/* Body */}
			<div
				style={{
					flex: 1,
					padding: "16px 18px",
					display: "flex",
					flexDirection: "column",
					gap: 12,
					opacity: showContent ? contentOpacity : 0,
				}}
			>
				{/* Name row */}
				<div style={{ display: "flex", alignItems: "center", gap: 10 }}>
					<div
						style={{
							width: 10,
							height: 10,
							borderRadius: "50%",
							background: statusDotColor,
							flexShrink: 0,
							boxShadow:
								statusDotColor === CUA.brand.green
									? `0 0 8px rgba(79, 211, 126, 0.5)`
									: "none",
						}}
					/>
					<span
						style={{
							fontFamily,
							fontSize: 18,
							fontWeight: 700,
							color: "white",
						}}
					>
						{name}
					</span>
					{/* Copy icon */}
					<svg
						width="16"
						height="16"
						viewBox="0 0 16 16"
						fill="none"
						style={{ opacity: 0.4 }}
					>
						<rect
							x="4"
							y="4"
							width="10"
							height="10"
							rx="2"
							stroke="white"
							strokeWidth="1.5"
						/>
						<path
							d="M2 12V3a1 1 0 011-1h9"
							stroke="white"
							strokeWidth="1.5"
							strokeLinecap="round"
						/>
					</svg>
					{/* Gear icon */}
					<svg
						width="16"
						height="16"
						viewBox="0 0 16 16"
						fill="none"
						style={{ opacity: 0.4, marginLeft: "auto" }}
					>
						<circle cx="8" cy="8" r="3" stroke="white" strokeWidth="1.5" />
						<path
							d="M8 1v2m0 10v2m-7-7h2m10 0h2M3.05 3.05l1.41 1.41m7.08 7.08l1.41 1.41M3.05 12.95l1.41-1.41m7.08-7.08l1.41-1.41"
							stroke="white"
							strokeWidth="1.2"
							strokeLinecap="round"
						/>
					</svg>
				</div>

				{/* Status label (for provisioning card) */}
				{statusLabel && (
					<div
						style={{
							fontFamily,
							fontSize: 13,
							color:
								statusDotColor === CUA.brand.green
									? CUA.brand.green
									: CUA.brand.blue,
							fontWeight: 600,
						}}
					>
						{statusLabel}
					</div>
				)}

				{/* "Never" muted text */}
				<div style={{ fontFamily, fontSize: 14, color: CUA.ink.muted }}>
					Never
				</div>

				{/* Specs row */}
				<div style={{ display: "flex", gap: 16, alignItems: "center" }}>
					<SpecItem icon="cpu" label="1 vCPU" />
					<SpecItem icon="ram" label="4GB RAM" />
					<SpecItem icon="storage" label="20GB" />
				</div>

				{/* Open in Browser button */}
				<div
					style={{
						marginTop: "auto",
						padding: "10px 0",
						borderRadius: 8,
						border: "1px solid rgba(255, 255, 255, 0.15)",
						textAlign: "center",
						fontFamily,
						fontSize: 14,
						fontWeight: 500,
						color: CUA.ink.body,
					}}
				>
					Open in Browser
				</div>
			</div>
		</div>
	);
};

// ---------------------------------------------------------------------------
// AddNewSandboxCard — dashed border placeholder card
// ---------------------------------------------------------------------------
const AddNewSandboxCard: React.FC<{
	glowing?: boolean;
}> = ({ glowing = false }) => {
	return (
		<div
			style={{
				width: 280,
				height: 380,
				borderRadius: 12,
				border: glowing
					? `2px solid ${CUA.brand.blue}`
					: "1px dashed rgba(255, 255, 255, 0.2)",
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				justifyContent: "center",
				gap: 12,
				background: "transparent",
				boxShadow: glowing
					? `0 0 20px rgba(97, 188, 255, 0.25), inset 0 0 20px rgba(97, 188, 255, 0.05)`
					: "none",
			}}
		>
			{/* Plus icon */}
			<div
				style={{
					fontSize: 48,
					color: CUA.ink.muted,
					lineHeight: 1,
					fontWeight: 300,
				}}
			>
				+
			</div>
			{/* Label */}
			<div
				style={{
					fontFamily,
					fontSize: 16,
					color: CUA.ink.muted,
				}}
			>
				Add New Sandbox
			</div>
		</div>
	);
};

// ---------------------------------------------------------------------------
// NewCardMaterialize — the card that appears after clicking "Add New Sandbox"
// Scales from center, header first, then body content fades in
// ---------------------------------------------------------------------------
const NewCardMaterialize: React.FC<{
	frame: number;
	startFrame: number;
}> = ({ frame, startFrame }) => {
	const localFrame = frame - startFrame;

	// Card scales in from 0 to 1 over 15 frames
	const cardScale = interpolate(localFrame, [0, 15], [0, 1], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.entrance,
	});

	// Body content fades in after header appears (starts at frame +10)
	const bodyOpacity = interpolate(localFrame, [10, 22], [0, 1], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.reveal,
	});

	// Provisioning -> Running transition at frame 140 (absolute)
	const isRunning = frame >= 140;
	const dotColor = isRunning ? CUA.brand.green : CUA.brand.blue;
	const statusLabel = isRunning ? "Running" : "Provisioning";

	if (localFrame < 0) return null;

	return (
		<div
			style={{
				transform: `scale(${cardScale})`,
				transformOrigin: "center center",
			}}
		>
			<SandboxCard
				name="warm-panda"
				statusDotColor={dotColor}
				statusLabel={statusLabel}
				showContent={true}
				contentOpacity={bodyOpacity}
			/>
		</div>
	);
};

// ---------------------------------------------------------------------------
// DashboardContent — the grid of cards inside the browser
// ---------------------------------------------------------------------------
const DashboardContent: React.FC<{
	frame: number;
	showAddCard: boolean;
	addCardGlowing: boolean;
	showNewCard: boolean;
}> = ({ frame, showAddCard, addCardGlowing, showNewCard }) => {
	return (
		<div
			style={{
				width: "100%",
				height: "100%",
				background: "#0d0e11",
				fontFamily,
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				position: "relative",
				overflow: "hidden",
			}}
		>
			<div
				style={{
					display: "flex",
					gap: 24,
					alignItems: "center",
					justifyContent: "center",
				}}
			>
				{/* Slot 1: Add New Sandbox card OR the materializing new card */}
				{showAddCard && !showNewCard && (
					<AddNewSandboxCard glowing={addCardGlowing} />
				)}
				{showNewCard && (
					<NewCardMaterialize frame={frame} startFrame={115} />
				)}

				{/* Slot 2: Existing running sandbox "just-falcon" */}
				<SandboxCard
					name="just-falcon"
					statusDotColor={CUA.brand.green}
				/>
			</div>
		</div>
	);
};

// ---------------------------------------------------------------------------
// Cursor positions for Part 2 interaction
// ---------------------------------------------------------------------------
const CURSOR_POSITIONS = [
	{ x: 1200, y: 700, frame: 95, click: false },   // Enter from bottom-right
	{ x: 820, y: 490, frame: 108, click: false },    // Glide to "Add New Sandbox" center
	{ x: 820, y: 490, frame: 110, click: true },     // Click
	{ x: 900, y: 550, frame: 130, click: false },    // Drift away
];

// ---------------------------------------------------------------------------
// DemoScene — 210 frames
// Part 1 (0-80): Word-by-word storytelling, text ONLY
// Part 2 (80-210): Dashboard UI demo, visuals ONLY
// ---------------------------------------------------------------------------
export const DemoScene: React.FC = () => {
	const frame = useCurrentFrame();

	// ===================================================================
	// PART 1 (frames 0-80): Word-by-word text reveal
	// ===================================================================

	// All three lines fade out together at frames 72-80
	const textGroupFade = interpolate(frame, [72, 80], [1, 0], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.exit,
	});

	// ===================================================================
	// PART 2 (frames 80-210): Browser + Dashboard
	// ===================================================================

	// Browser scale: 0.85 -> 1.15 (entrance), zoom to 1.5 during click, hold 1.5 -> 1.55
	const browserEntryScale = interpolate(frame, [80, 100], [0.85, 1.15], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: Easing.out(Easing.cubic),
	});
	const browserCinematicScale = interpolate(frame, [100, 170], [1.15, 1.5], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.dramatic,
	});
	const browserHoldScale = interpolate(frame, [170, 200], [1.5, 1.55], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.smooth,
	});

	const browserScale =
		frame < 100
			? browserEntryScale
			: frame < 170
				? browserCinematicScale
				: browserHoldScale;

	// Browser opacity: fade in 80-90, hold, fade out 185-205
	const browserOpacity = interpolate(
		frame,
		[80, 90, 185, 205],
		[0, 1, 1, 0],
		{
			extrapolateLeft: "clamp",
			extrapolateRight: "clamp",
			easing: cuaEasings.smooth,
		},
	);

	// Browser blur: starts blurry and clears up (matches SmoothReveal blur effect)
	const browserBlur = interpolate(frame, [80, 100], [15, 0], {
		extrapolateLeft: "clamp",
		extrapolateRight: "clamp",
		easing: cuaEasings.dramatic,
	});

	// Card interaction states
	const addCardGlowing = frame >= 110 && frame < 118;
	const showNewCard = frame >= 115;

	return (
		<GridBackground>
			{/* ============================================= */}
			{/* PART 1: Word-by-word text (frames 0-80)       */}
			{/* ============================================= */}
			{frame < 80 && (
				<AbsoluteFill
					style={{
						justifyContent: "center",
						alignItems: "center",
						pointerEvents: "none",
						zIndex: 10,
						opacity: frame >= 72 ? textGroupFade : 1,
					}}
				>
					<div
						style={{
							display: "flex",
							flexDirection: "column",
							alignItems: "center",
							gap: 8,
						}}
					>
						{/* "Instantly" — frames 0-20 */}
						<SmoothReveal
							durationInFrames={20}
							delay={0}
							direction="up"
							distance={30}
							blurAmount={12}
						>
							<div
								style={{
									fontFamily,
									fontSize: 100,
									fontWeight: 800,
									color: "white",
									letterSpacing: "-0.03em",
									textAlign: "center",
									lineHeight: 1.1,
								}}
							>
								Instantly
							</div>
						</SmoothReveal>

						{/* "get a sandbox" — frames 25-45 */}
						{frame >= 25 && (
							<SmoothReveal
								durationInFrames={20}
								delay={25}
								direction="up"
								distance={25}
								blurAmount={10}
							>
								<div
									style={{
										fontFamily,
										fontSize: 72,
										fontWeight: 600,
										color: CUA.ink.body,
										letterSpacing: "-0.02em",
										textAlign: "center",
										lineHeight: 1.15,
									}}
								>
									get a sandbox
								</div>
							</SmoothReveal>
						)}

						{/* "that's yours." — frames 50-70 */}
						{frame >= 50 && (
							<SmoothReveal
								durationInFrames={20}
								delay={50}
								direction="up"
								distance={25}
								blurAmount={10}
							>
								<div
									style={{
										fontFamily,
										fontSize: 72,
										fontWeight: 800,
										color: "white",
										letterSpacing: "-0.02em",
										textAlign: "center",
										lineHeight: 1.15,
									}}
								>
									that&apos;s{" "}
									<GradientText>yours.</GradientText>
								</div>
							</SmoothReveal>
						)}
					</div>
				</AbsoluteFill>
			)}

			{/* ============================================= */}
			{/* PART 2: Browser + Dashboard (frames 80-210)   */}
			{/* ============================================= */}
			{frame >= 80 && frame < 210 && (
				<AbsoluteFill
					style={{
						justifyContent: "center",
						alignItems: "center",
					}}
				>
					<div
						style={{
							opacity: browserOpacity,
							transform: `scale(${browserScale})`,
							transformOrigin: "center center",
							position: "relative",
							filter: frame >= 80 && frame < 100 ? `blur(${browserBlur}px)` : undefined,
						}}
					>
						<BrowserFrame width={1400} height={820}>
							<DashboardContent
								frame={frame}
								showAddCard={!showNewCard}
								addCardGlowing={addCardGlowing}
								showNewCard={showNewCard}
							/>
						</BrowserFrame>

					</div>
				</AbsoluteFill>
			)}

			{/* Animated cursor */}
			{frame >= 95 && frame <= 140 && (
				<AnimatedCursor positions={CURSOR_POSITIONS} />
			)}
		</GridBackground>
	);
};
