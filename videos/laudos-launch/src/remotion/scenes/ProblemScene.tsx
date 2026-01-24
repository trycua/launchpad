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
  error: "#EF4444",
  errorLight: "#FEE2E2",
  border: "#E2E8F0",
};

// Timing
const TITLE_START = 10;
const LEGACY_UI_START = 40;
const PROBLEMS_START = 90;
const PROBLEM_STAGGER = 25;
const TRANSITION_START = 220;

// Legacy software problems
const PROBLEMS = [
  {
    icon: "old",
    text: "Interfaces ultrapassadas dos anos 2000",
  },
  {
    icon: "inconsistent",
    text: "Laudos sem padronização",
  },
  {
    icon: "manual",
    text: "100% trabalho manual",
  },
  {
    icon: "slow",
    text: "Sem inteligência artificial",
  },
];

export const PROBLEM_SCENE_DURATION = 270; // 9 seconds

export const ProblemScene: React.FC = () => {
  const frame = useCurrentFrame();

  // Title animation
  const titleOpacity = frame >= TITLE_START
    ? interpolate(frame, [TITLE_START, TITLE_START + 15], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  // Legacy UI fade in
  const legacyOpacity = frame >= LEGACY_UI_START
    ? interpolate(frame, [LEGACY_UI_START, LEGACY_UI_START + 20], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  // Transition out
  const transitionOpacity = frame >= TRANSITION_START
    ? interpolate(frame, [TRANSITION_START, TRANSITION_START + 20], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        justifyContent: "center",
        alignItems: "center",
        opacity: transitionOpacity,
      }}
    >
      {/* Title */}
      <div
        style={{
          position: "absolute",
          top: 60,
          opacity: titleOpacity,
        }}
      >
        <span
          style={{
            fontSize: 48,
            fontWeight: 600,
            color: COLORS.text,
            fontFamily,
            letterSpacing: "-0.02em",
          }}
        >
          As soluções atuais são{" "}
          <span style={{ color: COLORS.error }}>ultrapassadas</span>
        </span>
      </div>

      {/* Main content - Legacy UI mockup */}
      <div
        style={{
          display: "flex",
          gap: 40,
          alignItems: "flex-start",
          opacity: legacyOpacity,
          marginTop: 20,
        }}
      >
        {/* Legacy software mockup */}
        <div
          style={{
            width: 500,
            backgroundColor: "#F0F0F0",
            borderRadius: 8,
            border: "3px solid #999",
            overflow: "hidden",
            boxShadow: "4px 4px 0 #666",
          }}
        >
          {/* Old-style title bar */}
          <div
            style={{
              background: "linear-gradient(180deg, #0A246A 0%, #0A246A 50%, #084 50%, #0A246A 100%)",
              padding: "4px 8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "#FFF",
                fontFamily: "Tahoma, sans-serif",
              }}
            >
              Sistema de Laudos v2.1 - [Sem Licença]
            </span>
            <div style={{ display: "flex", gap: 2 }}>
              <div style={{ width: 16, height: 14, background: "#C0C0C0", border: "1px solid #000", fontSize: 10, textAlign: "center", lineHeight: "12px" }}>_</div>
              <div style={{ width: 16, height: 14, background: "#C0C0C0", border: "1px solid #000", fontSize: 10, textAlign: "center", lineHeight: "12px" }}>☐</div>
              <div style={{ width: 16, height: 14, background: "#C0C0C0", border: "1px solid #000", fontSize: 10, textAlign: "center", lineHeight: "12px", color: "#000" }}>X</div>
            </div>
          </div>

          {/* Old toolbar */}
          <div
            style={{
              background: "#E0E0E0",
              padding: "4px",
              borderBottom: "1px solid #999",
              display: "flex",
              gap: 4,
            }}
          >
            {["Arquivo", "Editar", "Laudo", "Ajuda"].map((item) => (
              <span
                key={item}
                style={{
                  fontSize: 11,
                  color: "#000",
                  padding: "2px 6px",
                  fontFamily: "Tahoma, sans-serif",
                }}
              >
                {item}
              </span>
            ))}
          </div>

          {/* Content area with old form */}
          <div
            style={{
              padding: 12,
              background: "#F0F0F0",
              minHeight: 280,
            }}
          >
            {/* Form fields old style */}
            {[
              { label: "Paciente:", value: "JOÃO DA SILVA" },
              { label: "Data:", value: "24/01/2026" },
              { label: "Exame:", value: "TOMOGRAFIA" },
            ].map((field, i) => (
              <div
                key={field.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <span
                  style={{
                    fontSize: 11,
                    color: "#000",
                    width: 70,
                    fontFamily: "Tahoma, sans-serif",
                  }}
                >
                  {field.label}
                </span>
                <div
                  style={{
                    flex: 1,
                    background: "#FFF",
                    border: "2px inset #888",
                    padding: "2px 4px",
                    fontSize: 11,
                    fontFamily: "Tahoma, sans-serif",
                  }}
                >
                  {field.value}
                </div>
              </div>
            ))}

            {/* Text area */}
            <div
              style={{
                marginTop: 12,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  color: "#000",
                  fontFamily: "Tahoma, sans-serif",
                }}
              >
                Laudo:
              </span>
              <div
                style={{
                  marginTop: 4,
                  background: "#FFF",
                  border: "2px inset #888",
                  padding: 8,
                  height: 120,
                  fontSize: 11,
                  fontFamily: "Courier New, monospace",
                  color: "#000",
                  lineHeight: 1.4,
                }}
              >
                LAUDO RADIOLOGICO{"\n"}
                {"\n"}
                Exame: TC de torax s/ contraste{"\n"}
                {"\n"}
                TECNICA: cortes axiais...{"\n"}
                {"\n"}
                {">>>"} DIGITE SEU LAUDO AQUI {"<<<"}
              </div>
            </div>

            {/* Old buttons */}
            <div
              style={{
                display: "flex",
                gap: 8,
                marginTop: 12,
                justifyContent: "center",
              }}
            >
              {["Salvar", "Imprimir", "Cancelar"].map((btn) => (
                <div
                  key={btn}
                  style={{
                    padding: "4px 16px",
                    background: "#C0C0C0",
                    border: "2px outset #FFF",
                    fontSize: 11,
                    fontFamily: "Tahoma, sans-serif",
                    cursor: "pointer",
                  }}
                >
                  {btn}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Problems list */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 16,
            paddingTop: 20,
          }}
        >
          {PROBLEMS.map((problem, idx) => {
            const problemAppearFrame = PROBLEMS_START + idx * PROBLEM_STAGGER;
            const isVisible = frame >= problemAppearFrame;
            if (!isVisible) return null;

            const framesSinceAppear = frame - problemAppearFrame;
            const opacity = interpolate(framesSinceAppear, [0, 12], [0, 1], {
              extrapolateRight: "clamp",
            });
            const translateX = interpolate(
              framesSinceAppear,
              [0, 12],
              [30, 0],
              {
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              }
            );

            return (
              <div
                key={problem.text}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  opacity,
                  transform: `translateX(${translateX}px)`,
                }}
              >
                {/* X icon */}
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    backgroundColor: COLORS.errorLight,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M18 6L6 18M6 6l12 12"
                      stroke={COLORS.error}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <span
                  style={{
                    fontSize: 20,
                    fontWeight: 500,
                    color: COLORS.text,
                    fontFamily,
                  }}
                >
                  {problem.text}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sound effects */}
      <Sequence from={TITLE_START}>
        <Audio src={staticFile("whoosh.wav")} volume={0.2} />
      </Sequence>

      <Sequence from={LEGACY_UI_START}>
        <Audio src={staticFile("pop.wav")} volume={0.25} />
      </Sequence>

      {PROBLEMS.map((_, idx) => (
        <Sequence key={`problem-sound-${idx}`} from={PROBLEMS_START + idx * PROBLEM_STAGGER}>
          <Audio src={staticFile("pop.wav")} volume={0.2} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
