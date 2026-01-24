import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Easing,
  Sequence,
  Audio,
  staticFile,
} from "remotion";
import { loadFont, fontFamily } from "@remotion/google-fonts/Inter";

loadFont("normal", {
  subsets: ["latin"],
  weights: ["400", "500", "600", "700", "800"],
});

// Clean white design system
const COLORS = {
  bg: "#FFFFFF",
  bgSubtle: "#F8FAFC",
  text: "#0F172A",
  textMuted: "#64748B",
  accent: "#0066FF",
  accentLight: "#E0EDFF",
};

// Word-by-word intro animation
const LINE1_WORDS = [
  { word: "Radiologists", appearFrame: 15 },
  { word: "spend", appearFrame: 22 },
  { word: "hours", appearFrame: 29 },
  { word: "writing", appearFrame: 36 },
  { word: "reports.", appearFrame: 43 },
];

const SLIDE_DURATION = 10;

// Second line timing
const LINE2_START = 75;
const LINE2_WORDS = [
  { word: "Every.", appearFrame: LINE2_START },
  { word: "Single.", appearFrame: LINE2_START + 12 },
  { word: "Day.", appearFrame: LINE2_START + 24 },
];

// Transition timing
const FADE_OUT_START = 130;
const FADE_OUT_DURATION = 20;

// Third message timing
const LINE3_START = 160;
const LINE3_TEXT = "What if AI could help?";

export const INTRO_SCENE_DURATION = 210; // 7 seconds at 30fps

export const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();

  // Fade out line 1 and 2
  const fadeOutOpacity = frame >= FADE_OUT_START
    ? interpolate(frame, [FADE_OUT_START, FADE_OUT_START + FADE_OUT_DURATION], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  // Line 3 fade in
  const line3Opacity = frame >= LINE3_START
    ? interpolate(frame, [LINE3_START, LINE3_START + 15], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const line3Scale = frame >= LINE3_START
    ? interpolate(frame, [LINE3_START, LINE3_START + 15], [0.95, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      })
    : 0.95;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {/* Main content container */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 32,
          maxWidth: 1200,
          padding: "0 80px",
        }}
      >
        {/* Line 1: "Radiologists spend hours writing reports." */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 18,
            opacity: fadeOutOpacity,
          }}
        >
          {LINE1_WORDS.map((wordData, idx) => {
            const isVisible = frame >= wordData.appearFrame;
            if (!isVisible) return null;

            const framesSinceAppear = frame - wordData.appearFrame;
            const slideProgress = interpolate(
              framesSinceAppear,
              [0, SLIDE_DURATION],
              [0, 1],
              {
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              }
            );

            const translateY = interpolate(slideProgress, [0, 1], [40, 0]);
            const opacity = interpolate(framesSinceAppear, [0, SLIDE_DURATION * 0.6], [0, 1], {
              extrapolateRight: "clamp",
            });

            // Highlight "hours" in accent color
            const isHighlighted = wordData.word === "hours";

            return (
              <span
                key={idx}
                style={{
                  fontSize: 72,
                  fontWeight: 600,
                  color: isHighlighted ? COLORS.accent : COLORS.text,
                  transform: `translateY(${translateY}px)`,
                  opacity,
                  fontFamily,
                  letterSpacing: "-0.02em",
                }}
              >
                {wordData.word}
              </span>
            );
          })}
        </div>

        {/* Line 2: "Every. Single. Day." */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 24,
            marginTop: 8,
            opacity: fadeOutOpacity,
          }}
        >
          {LINE2_WORDS.map((wordData, idx) => {
            const isVisible = frame >= wordData.appearFrame;
            if (!isVisible) return null;

            const framesSinceAppear = frame - wordData.appearFrame;
            const slideProgress = interpolate(
              framesSinceAppear,
              [0, SLIDE_DURATION],
              [0, 1],
              {
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              }
            );

            const translateY = interpolate(slideProgress, [0, 1], [30, 0]);
            const opacity = interpolate(framesSinceAppear, [0, SLIDE_DURATION * 0.5], [0, 1], {
              extrapolateRight: "clamp",
            });

            // Scale effect
            const scale = interpolate(
              framesSinceAppear,
              [0, 8, 16],
              [0.9, 1.05, 1],
              {
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              }
            );

            return (
              <span
                key={idx}
                style={{
                  fontSize: 48,
                  fontWeight: 700,
                  color: COLORS.textMuted,
                  transform: `translateY(${translateY}px) scale(${scale})`,
                  opacity,
                  fontFamily,
                  letterSpacing: "-0.01em",
                }}
              >
                {wordData.word}
              </span>
            );
          })}
        </div>

        {/* Line 3: "What if AI could help?" */}
        {frame >= LINE3_START && (
          <div
            style={{
              position: "absolute",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              opacity: line3Opacity,
              transform: `scale(${line3Scale})`,
            }}
          >
            <span
              style={{
                fontSize: 80,
                fontWeight: 600,
                color: COLORS.text,
                fontFamily,
                letterSpacing: "-0.02em",
              }}
            >
              What if{" "}
              <span style={{ color: COLORS.accent }}>AI</span>
              {" "}could help?
            </span>
          </div>
        )}
      </div>

      {/* Sound effects */}
      {LINE1_WORDS.map((wordData, idx) => (
        <Sequence key={`line1-sound-${idx}`} from={wordData.appearFrame}>
          <Audio src={staticFile("whoosh.wav")} volume={0.15} />
        </Sequence>
      ))}

      {LINE2_WORDS.map((wordData, idx) => (
        <Sequence key={`line2-sound-${idx}`} from={wordData.appearFrame}>
          <Audio src={staticFile("pop.wav")} volume={0.25} />
        </Sequence>
      ))}

      <Sequence from={LINE3_START}>
        <Audio src={staticFile("deep-whoosh.wav")} volume={0.3} />
      </Sequence>
    </AbsoluteFill>
  );
};
