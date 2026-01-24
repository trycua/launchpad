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
import { loadFont as loadMono, fontFamily as monoFamily } from "@remotion/google-fonts/JetBrainsMono";

loadFont("normal", {
  subsets: ["latin"],
  weights: ["400", "500", "600", "700"],
});

loadMono("normal", {
  subsets: ["latin"],
  weights: ["400", "500"],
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
  success: "#10B981",
  error: "#EF4444",
};

// Typing animation text - voice dictation simulation
const DICTATION_TEXT = "Exame de tomografia computadorizada de tórax sem contraste. Parênquima pulmonar com atenuação preservada. Ausência de nódulos ou massas. Mediastino de aspecto normal...";

// Structured report output
const STRUCTURED_REPORT = [
  { label: "Modalidade", value: "TC Tórax" },
  { label: "Contraste", value: "Sem contraste" },
  { label: "Parênquima", value: "Atenuação preservada" },
  { label: "Nódulos", value: "Ausentes" },
  { label: "Mediastino", value: "Normal" },
];

// Critical finding alert
const CRITICAL_FINDING = {
  type: "Pneumotórax",
  severity: "Crit",
  action: "Revisar antes de assinar",
};

// Timing
const UI_APPEAR_START = 0;
const UI_APPEAR_DURATION = 20;
const TYPING_START = 30;
const TYPING_SPEED = 1;
const TYPING_DURATION = Math.min(DICTATION_TEXT.length * TYPING_SPEED, 90);
const STRUCTURED_START = TYPING_START + TYPING_DURATION + 20;
const FIELD_STAGGER = 6;
const CRITICAL_ALERT_START = STRUCTURED_START + STRUCTURED_REPORT.length * FIELD_STAGGER + 30;

// Title words
const TITLE_WORDS = [
  { word: "Veja", appearFrame: 5 },
  { word: "em", appearFrame: 10 },
  { word: "ação", appearFrame: 15 },
];

export const DEMO_SCENE_DURATION = 270; // 9 seconds

export const DemoScene: React.FC = () => {
  const frame = useCurrentFrame();

  // UI panel appear animation
  const uiAppearProgress = frame >= UI_APPEAR_START
    ? interpolate(frame, [UI_APPEAR_START, UI_APPEAR_START + UI_APPEAR_DURATION], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      })
    : 0;

  const uiScale = interpolate(uiAppearProgress, [0, 1], [0.95, 1]);
  const uiOpacity = interpolate(uiAppearProgress, [0, 1], [0, 1]);

  // Typing animation
  const typingFrame = Math.max(0, frame - TYPING_START);
  const charsToShow = Math.min(Math.floor(typingFrame / TYPING_SPEED), DICTATION_TEXT.length);
  const displayedText = DICTATION_TEXT.slice(0, charsToShow);
  const isTypingComplete = charsToShow >= DICTATION_TEXT.length || frame >= TYPING_START + TYPING_DURATION;
  const cursorVisible = (frame % 20 < 10) || !isTypingComplete;

  // Waveform animation for voice input
  const isVoiceActive = frame >= TYPING_START && frame < TYPING_START + TYPING_DURATION;
  const waveformBars = useMemo(() => {
    return Array.from({ length: 24 }, (_, i) => {
      const phase = (frame * 0.3 + i * 0.5) % (Math.PI * 2);
      const height = isVoiceActive
        ? 8 + Math.sin(phase) * 12 + Math.random() * 8
        : 4;
      return height;
    });
  }, [frame, isVoiceActive]);

  // Critical alert pulse
  const alertVisible = frame >= CRITICAL_ALERT_START;
  const alertPulse = alertVisible
    ? Math.sin((frame - CRITICAL_ALERT_START) * 0.15) * 0.5 + 0.5
    : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {/* Title at top */}
      <div
        style={{
          position: "absolute",
          top: 50,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: 14,
        }}
      >
        {TITLE_WORDS.map((wordData, idx) => {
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

          const translateY = interpolate(slideProgress, [0, 1], [25, 0]);
          const opacity = interpolate(framesSinceAppear, [0, 8], [0, 1], {
            extrapolateRight: "clamp",
          });

          return (
            <span
              key={idx}
              style={{
                fontSize: 48,
                fontWeight: 600,
                color: COLORS.text,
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

      {/* Main UI mockup container */}
      <div
        style={{
          display: "flex",
          gap: 20,
          transform: `scale(${uiScale})`,
          opacity: uiOpacity,
          marginTop: 30,
        }}
      >
        {/* Left panel - Voice dictation input */}
        <div
          style={{
            width: 540,
            backgroundColor: COLORS.bg,
            borderRadius: 16,
            border: `1px solid ${COLORS.border}`,
            overflow: "hidden",
            boxShadow: "0 4px 24px rgba(0, 0, 0, 0.06)",
          }}
        >
          {/* Panel header */}
          <div
            style={{
              padding: "14px 18px",
              borderBottom: `1px solid ${COLORS.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: COLORS.bgSubtle,
            }}
          >
            <span
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: COLORS.text,
                fontFamily,
              }}
            >
              Ditado por Voz
            </span>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  backgroundColor: isVoiceActive ? COLORS.success : COLORS.border,
                  boxShadow: isVoiceActive ? `0 0 8px ${COLORS.success}` : "none",
                }}
              />
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 500,
                  color: isVoiceActive ? COLORS.success : COLORS.textMuted,
                  fontFamily,
                }}
              >
                {isVoiceActive ? "Gravando..." : "Pronto"}
              </span>
            </div>
          </div>

          {/* Waveform visualization */}
          <div
            style={{
              padding: "16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 3,
              height: 50,
              backgroundColor: COLORS.accentLight,
            }}
          >
            {waveformBars.map((height, i) => (
              <div
                key={i}
                style={{
                  width: 3,
                  height: height,
                  backgroundColor: isVoiceActive ? COLORS.accent : COLORS.border,
                  borderRadius: 2,
                  transition: "height 0.05s ease",
                }}
              />
            ))}
          </div>

          {/* Dictation text area */}
          <div
            style={{
              padding: 18,
              minHeight: 180,
            }}
          >
            <div
              style={{
                fontSize: 14,
                fontFamily: monoFamily,
                color: COLORS.text,
                lineHeight: 1.8,
              }}
            >
              {displayedText}
              {cursorVisible && frame >= TYPING_START && (
                <span
                  style={{
                    display: "inline-block",
                    width: 2,
                    height: 16,
                    backgroundColor: COLORS.accent,
                    marginLeft: 2,
                    verticalAlign: "middle",
                  }}
                />
              )}
            </div>
          </div>
        </div>

        {/* Right panel - Structured report output */}
        <div
          style={{
            width: 420,
            backgroundColor: COLORS.bg,
            borderRadius: 16,
            border: `1px solid ${COLORS.border}`,
            overflow: "hidden",
            boxShadow: "0 4px 24px rgba(0, 0, 0, 0.06)",
          }}
        >
          {/* Panel header */}
          <div
            style={{
              padding: "14px 18px",
              borderBottom: `1px solid ${COLORS.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: COLORS.bgSubtle,
            }}
          >
            <span
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: COLORS.text,
                fontFamily,
              }}
            >
              Laudo Estruturado
            </span>
            <div
              style={{
                padding: "4px 10px",
                backgroundColor: `${COLORS.success}15`,
                borderRadius: 16,
                display: "flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              <div
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  backgroundColor: COLORS.success,
                }}
              />
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: COLORS.success,
                  fontFamily,
                }}
              >
                LaudAI
              </span>
            </div>
          </div>

          {/* Structured fields */}
          <div
            style={{
              padding: 16,
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            {STRUCTURED_REPORT.map((field, idx) => {
              const fieldAppearFrame = STRUCTURED_START + idx * FIELD_STAGGER;
              const isVisible = frame >= fieldAppearFrame;
              if (!isVisible) return null;

              const framesSinceAppear = frame - fieldAppearFrame;
              const opacity = interpolate(framesSinceAppear, [0, 8], [0, 1], {
                extrapolateRight: "clamp",
              });
              const translateX = interpolate(
                framesSinceAppear,
                [0, 8],
                [15, 0],
                {
                  extrapolateRight: "clamp",
                  easing: Easing.out(Easing.cubic),
                }
              );

              return (
                <div
                  key={field.label}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "10px 14px",
                    backgroundColor: COLORS.bgSubtle,
                    borderRadius: 8,
                    opacity,
                    transform: `translateX(${translateX}px)`,
                  }}
                >
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 500,
                      color: COLORS.textMuted,
                      fontFamily,
                    }}
                  >
                    {field.label}
                  </span>
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: COLORS.text,
                      fontFamily,
                    }}
                  >
                    {field.value}
                  </span>
                </div>
              );
            })}

            {/* Critical finding alert - Crit Enterprise feature */}
            {alertVisible && (
              <div
                style={{
                  marginTop: 12,
                  padding: 14,
                  backgroundColor: `${COLORS.error}08`,
                  border: `1px solid ${COLORS.error}30`,
                  borderRadius: 10,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  opacity: interpolate(
                    frame - CRITICAL_ALERT_START,
                    [0, 10],
                    [0, 1],
                    { extrapolateRight: "clamp" }
                  ),
                  transform: `scale(${interpolate(
                    frame - CRITICAL_ALERT_START,
                    [0, 10],
                    [0.97, 1],
                    { extrapolateRight: "clamp" }
                  )})`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  {/* Warning icon */}
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 2L2 22h20L12 2z"
                      stroke={COLORS.error}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M12 9v4M12 17h.01"
                      stroke={COLORS.error}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: COLORS.error,
                      fontFamily,
                    }}
                  >
                    Crit: Achado Crítico
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontSize: 13,
                      color: COLORS.text,
                      fontFamily,
                    }}
                  >
                    {CRITICAL_FINDING.type}
                  </span>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: COLORS.error,
                      padding: "3px 8px",
                      backgroundColor: `${COLORS.error}15`,
                      borderRadius: 4,
                      fontFamily,
                    }}
                  >
                    {CRITICAL_FINDING.action}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sound effects */}
      {TITLE_WORDS.map((wordData, idx) => (
        <Sequence key={`title-sound-${idx}`} from={wordData.appearFrame}>
          <Audio src={staticFile("whoosh.wav")} volume={0.15} />
        </Sequence>
      ))}

      {/* Typing sound */}
      <Sequence from={TYPING_START} durationInFrames={TYPING_DURATION}>
        <Audio src={staticFile("typing.wav")} volume={0.25} />
      </Sequence>

      {/* Field appear sounds */}
      {STRUCTURED_REPORT.map((_, idx) => (
        <Sequence key={`field-sound-${idx}`} from={STRUCTURED_START + idx * FIELD_STAGGER}>
          <Audio src={staticFile("pop.wav")} volume={0.2} />
        </Sequence>
      ))}

      {/* Critical alert sound */}
      <Sequence from={CRITICAL_ALERT_START}>
        <Audio src={staticFile("pop.wav")} volume={0.35} />
      </Sequence>
    </AbsoluteFill>
  );
};
