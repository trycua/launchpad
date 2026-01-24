import React, { useMemo } from "react";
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
  border: "#E2E8F0",
};

// Scramble effect for logo reveal
const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
const LOGO_TEXT = "laudos.ai";

// Seeded random for consistent scramble
const seededRandom = (seed: number) => {
  const x = Math.sin(seed * 9999) * 10000;
  return x - Math.floor(x);
};

// Timing
const TAGLINE_START = 10;
const TAGLINE_WORDS = [
  { word: "Seu", appearFrame: TAGLINE_START },
  { word: "assistente", appearFrame: TAGLINE_START + 6 },
  { word: "de", appearFrame: TAGLINE_START + 12 },
  { word: "laudos", appearFrame: TAGLINE_START + 18 },
  { word: "com", appearFrame: TAGLINE_START + 24 },
  { word: "IA", appearFrame: TAGLINE_START + 30 },
  { word: "agêntica.", appearFrame: TAGLINE_START + 36 },
];

const LOGO_APPEAR_START = 65;
const LOGO_SCRAMBLE_DURATION = 25;

const CTA_START = LOGO_APPEAR_START + LOGO_SCRAMBLE_DURATION + 15;

// Stats that appear at the bottom
const STATS = [
  { value: "100%", label: "Nuvem" },
  { value: "LGPD", label: "Compliance" },
  { value: "LaudAI", label: "Potência" },
];
const STATS_START = CTA_START + 20;
const STATS_STAGGER = 10;

export const OUTRO_SCENE_DURATION = 180; // 6 seconds

export const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();

  // Logo scramble effect
  const decryptedLogoText = useMemo(() => {
    if (frame < LOGO_APPEAR_START) return "";

    const framesSinceReveal = frame - LOGO_APPEAR_START;

    return LOGO_TEXT.split("").map((char, idx) => {
      const charRevealFrame = idx * 2;
      const framesSinceCharStart = framesSinceReveal - charRevealFrame;

      if (framesSinceCharStart >= 10) {
        return char;
      } else if (framesSinceCharStart >= 0) {
        const seed = idx * 100 + frame;
        const randomIdx = Math.floor(seededRandom(seed) * SCRAMBLE_CHARS.length);
        return SCRAMBLE_CHARS[randomIdx];
      } else {
        const seed = idx * 100 + frame;
        const randomIdx = Math.floor(seededRandom(seed) * SCRAMBLE_CHARS.length);
        return SCRAMBLE_CHARS[randomIdx];
      }
    }).join("");
  }, [frame]);

  // Logo appear progress
  const logoAppearProgress = frame >= LOGO_APPEAR_START
    ? interpolate(frame, [LOGO_APPEAR_START, LOGO_APPEAR_START + 15], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      })
    : 0;

  const logoScale = interpolate(logoAppearProgress, [0, 1], [0.9, 1]);
  const logoOpacity = interpolate(logoAppearProgress, [0, 1], [0, 1]);

  // CTA button appear
  const ctaOpacity = frame >= CTA_START
    ? interpolate(frame, [CTA_START, CTA_START + 15], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const ctaScale = frame >= CTA_START
    ? interpolate(frame, [CTA_START, CTA_START + 15], [0.95, 1], {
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
      {/* Main content */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
        }}
      >
        {/* Tagline */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 14,
            maxWidth: 900,
          }}
        >
          {TAGLINE_WORDS.map((wordData, idx) => {
            const isVisible = frame >= wordData.appearFrame;
            if (!isVisible) return null;

            const framesSinceAppear = frame - wordData.appearFrame;
            const slideProgress = interpolate(
              framesSinceAppear,
              [0, 10],
              [0, 1],
              {
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              }
            );

            const translateY = interpolate(slideProgress, [0, 1], [30, 0]);
            const opacity = interpolate(framesSinceAppear, [0, 8], [0, 1], {
              extrapolateRight: "clamp",
            });

            const isHighlighted = wordData.word === "IA" || wordData.word === "agêntica.";

            return (
              <span
                key={idx}
                style={{
                  fontSize: 48,
                  fontWeight: isHighlighted ? 700 : 500,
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

        {/* Logo "laudos.ai" with scramble effect */}
        {frame >= LOGO_APPEAR_START && (
          <div
            style={{
              marginTop: 32,
              opacity: logoOpacity,
              transform: `scale(${logoScale})`,
            }}
          >
            <span
              style={{
                fontSize: 100,
                fontWeight: 700,
                color: COLORS.text,
                letterSpacing: "-0.03em",
                fontFamily,
              }}
            >
              {decryptedLogoText.replace(".ai", "")}
              <span style={{ color: COLORS.accent }}>.ai</span>
            </span>
          </div>
        )}

        {/* CTA Button */}
        {frame >= CTA_START && (
          <div
            style={{
              marginTop: 32,
              opacity: ctaOpacity,
              transform: `scale(${ctaScale})`,
            }}
          >
            <div
              style={{
                padding: "16px 40px",
                backgroundColor: COLORS.accent,
                borderRadius: 12,
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <span
                style={{
                  fontSize: 20,
                  fontWeight: 600,
                  color: "#FFFFFF",
                  fontFamily,
                }}
              >
                Comece grátis
              </span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 12h14M12 5l7 7-7 7"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        )}

        {/* Stats row */}
        <div
          style={{
            display: "flex",
            gap: 60,
            marginTop: 40,
          }}
        >
          {STATS.map((stat, idx) => {
            const statAppearFrame = STATS_START + idx * STATS_STAGGER;
            const isVisible = frame >= statAppearFrame;
            if (!isVisible) return null;

            const framesSinceAppear = frame - statAppearFrame;
            const opacity = interpolate(framesSinceAppear, [0, 10], [0, 1], {
              extrapolateRight: "clamp",
            });
            const translateY = interpolate(
              framesSinceAppear,
              [0, 10],
              [15, 0],
              {
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              }
            );

            return (
              <div
                key={stat.label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 6,
                  opacity,
                  transform: `translateY(${translateY}px)`,
                }}
              >
                <span
                  style={{
                    fontSize: 28,
                    fontWeight: 700,
                    color: COLORS.accent,
                    fontFamily,
                  }}
                >
                  {stat.value}
                </span>
                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: COLORS.textMuted,
                    fontFamily,
                  }}
                >
                  {stat.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom URL */}
      <div
        style={{
          position: "absolute",
          bottom: 50,
          opacity: interpolate(
            frame,
            [STATS_START + 30, STATS_START + 40],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          ),
        }}
      >
        <span
          style={{
            fontSize: 20,
            fontWeight: 500,
            color: COLORS.textMuted,
            fontFamily,
          }}
        >
          www.laudos.ai
        </span>
      </div>

      {/* Sound effects */}
      {TAGLINE_WORDS.map((wordData, idx) => (
        <Sequence key={`tagline-sound-${idx}`} from={wordData.appearFrame}>
          <Audio src={staticFile("whoosh.wav")} volume={0.15} />
        </Sequence>
      ))}

      {/* Logo reveal sound */}
      <Sequence from={LOGO_APPEAR_START}>
        <Audio src={staticFile("unscramble.wav")} volume={0.3} playbackRate={2} />
      </Sequence>

      {/* CTA sound */}
      <Sequence from={CTA_START}>
        <Audio src={staticFile("pop.wav")} volume={0.3} />
      </Sequence>

      {STATS.map((_, idx) => (
        <Sequence key={`stat-sound-${idx}`} from={STATS_START + idx * STATS_STAGGER}>
          <Audio src={staticFile("pop.wav")} volume={0.2} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
