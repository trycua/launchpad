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
  weights: ["400", "500", "600", "700"],
});

// Clean white design system
const COLORS = {
  bg: "#FFFFFF",
  bgSubtle: "#F8FAFC",
  bgDark: "#1E293B",
  text: "#0F172A",
  textMuted: "#64748B",
  accent: "#0066FF",
  accentLight: "#E0EDFF",
  border: "#E2E8F0",
  success: "#10B981",
  error: "#EF4444",
  warning: "#F59E0B",
};

// Laudo completo que será digitado
const LAUDO_SECTIONS = [
  {
    title: "TÉCNICA",
    content: "Tomografia computadorizada de tórax sem contraste intravenoso.",
  },
  {
    title: "ACHADOS",
    content: "Parênquima pulmonar com atenuação preservada, sem evidência de nódulos, massas ou consolidações. Ausência de derrame pleural. Mediastino de aspecto habitual.",
  },
  {
    title: "IMPRESSÃO",
    content: "Exame sem alterações significativas.",
  },
];

// Timing
const UI_APPEAR_START = 0;
const UI_APPEAR_DURATION = 20;
const TYPING_START = 35;
const SECTION_DURATION = 60;
const AI_SUGGESTION_START = 180;
const SIGN_BUTTON_START = 230;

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

  // Calculate which section is being typed
  const typingFrame = Math.max(0, frame - TYPING_START);
  const currentSectionIndex = Math.min(
    Math.floor(typingFrame / SECTION_DURATION),
    LAUDO_SECTIONS.length - 1
  );
  const frameInSection = typingFrame % SECTION_DURATION;

  // Typing progress within current section
  const currentSection = LAUDO_SECTIONS[currentSectionIndex];
  const charsToShow = Math.min(
    Math.floor(frameInSection * 2),
    currentSection?.content.length || 0
  );

  // Cursor blink
  const cursorVisible = frame % 20 < 10;

  // AI suggestion appear
  const aiSuggestionOpacity = frame >= AI_SUGGESTION_START
    ? interpolate(frame, [AI_SUGGESTION_START, AI_SUGGESTION_START + 15], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  // Sign button appear
  const signButtonOpacity = frame >= SIGN_BUTTON_START
    ? interpolate(frame, [SIGN_BUTTON_START, SIGN_BUTTON_START + 15], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bgSubtle,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {/* Main UI - Full Report Interface */}
      <div
        style={{
          width: 1100,
          height: 620,
          backgroundColor: COLORS.bg,
          borderRadius: 16,
          border: `1px solid ${COLORS.border}`,
          overflow: "hidden",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.08)",
          transform: `scale(${uiScale})`,
          opacity: uiOpacity,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Top Header Bar */}
        <div
          style={{
            padding: "12px 20px",
            borderBottom: `1px solid ${COLORS.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: COLORS.bg,
          }}
        >
          {/* Left - Logo and patient info */}
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <span
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: COLORS.text,
                fontFamily,
              }}
            >
              laudos<span style={{ color: COLORS.accent }}>.ai</span>
            </span>
            <div style={{ height: 24, width: 1, backgroundColor: COLORS.border }} />
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.text, fontFamily }}>
                Maria Silva Santos
              </span>
              <span style={{ fontSize: 11, color: COLORS.textMuted, fontFamily }}>
                TC Tórax • 24/01/2026 • ID: 847291
              </span>
            </div>
          </div>

          {/* Right - Status and actions */}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                padding: "6px 12px",
                backgroundColor: `${COLORS.success}15`,
                borderRadius: 20,
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: COLORS.success }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: COLORS.success, fontFamily }}>
                LaudAI Ativo
              </span>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div style={{ display: "flex", flex: 1 }}>
          {/* Left Sidebar - Exam info */}
          <div
            style={{
              width: 200,
              borderRight: `1px solid ${COLORS.border}`,
              padding: 16,
              backgroundColor: COLORS.bgSubtle,
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <div>
              <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.textMuted, fontFamily, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Informações
              </span>
              <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
                {[
                  { label: "Modalidade", value: "TC" },
                  { label: "Região", value: "Tórax" },
                  { label: "Contraste", value: "Não" },
                  { label: "Urgência", value: "Normal" },
                ].map((item) => (
                  <div key={item.label} style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ fontSize: 12, color: COLORS.textMuted, fontFamily }}>{item.label}</span>
                    <span style={{ fontSize: 12, fontWeight: 500, color: COLORS.text, fontFamily }}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ height: 1, backgroundColor: COLORS.border }} />

            <div>
              <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.textMuted, fontFamily, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Histórico
              </span>
              <div style={{ marginTop: 10, fontSize: 12, color: COLORS.textMuted, fontFamily, lineHeight: 1.5 }}>
                Paciente sem queixas respiratórias. Exame de rotina.
              </div>
            </div>
          </div>

          {/* Center - Report Editor */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
            {/* Toolbar */}
            <div
              style={{
                padding: "10px 20px",
                borderBottom: `1px solid ${COLORS.border}`,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              {["B", "I", "U", "H1", "H2", "•"].map((tool) => (
                <div
                  key={tool}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 6,
                    backgroundColor: COLORS.bgSubtle,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 13,
                    fontWeight: tool === "B" ? 700 : 400,
                    fontStyle: tool === "I" ? "italic" : "normal",
                    textDecoration: tool === "U" ? "underline" : "none",
                    color: COLORS.textMuted,
                    fontFamily,
                  }}
                >
                  {tool}
                </div>
              ))}
              <div style={{ flex: 1 }} />
              <div
                style={{
                  padding: "6px 12px",
                  backgroundColor: COLORS.accentLight,
                  borderRadius: 6,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M12 1a4 4 0 0 0-4 4v7a4 4 0 0 0 8 0V5a4 4 0 0 0-4-4z" stroke={COLORS.accent} strokeWidth="2" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" stroke={COLORS.accent} strokeWidth="2" />
                </svg>
                <span style={{ fontSize: 12, fontWeight: 500, color: COLORS.accent, fontFamily }}>
                  Ditado
                </span>
              </div>
            </div>

            {/* Editor Content */}
            <div style={{ flex: 1, padding: 24, overflowY: "auto" }}>
              {LAUDO_SECTIONS.map((section, sectionIdx) => {
                const sectionStartFrame = TYPING_START + sectionIdx * SECTION_DURATION;
                const isActive = frame >= sectionStartFrame;
                const isCurrent = sectionIdx === currentSectionIndex && frame >= TYPING_START;

                if (!isActive) return null;

                const sectionFrame = frame - sectionStartFrame;
                const sectionChars = isCurrent ? charsToShow : section.content.length;

                return (
                  <div key={section.title} style={{ marginBottom: 20 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: COLORS.accent,
                        fontFamily,
                        marginBottom: 8,
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                      }}
                    >
                      {section.title}
                    </div>
                    <div
                      style={{
                        fontSize: 15,
                        color: COLORS.text,
                        fontFamily,
                        lineHeight: 1.7,
                      }}
                    >
                      {section.content.slice(0, sectionChars)}
                      {isCurrent && cursorVisible && (
                        <span
                          style={{
                            display: "inline-block",
                            width: 2,
                            height: 18,
                            backgroundColor: COLORS.accent,
                            marginLeft: 1,
                            verticalAlign: "middle",
                          }}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Action Bar */}
            <div
              style={{
                padding: "12px 20px",
                borderTop: `1px solid ${COLORS.border}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span style={{ fontSize: 12, color: COLORS.textMuted, fontFamily }}>
                Última edição: agora
              </span>
              <div style={{ display: "flex", gap: 10, opacity: signButtonOpacity }}>
                <div
                  style={{
                    padding: "10px 20px",
                    backgroundColor: COLORS.bgSubtle,
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: 500,
                    color: COLORS.textMuted,
                    fontFamily,
                  }}
                >
                  Salvar rascunho
                </div>
                <div
                  style={{
                    padding: "10px 24px",
                    backgroundColor: COLORS.accent,
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#FFF",
                    fontFamily,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M20 6L9 17l-5-5" stroke="#FFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Assinar laudo
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar - AI Suggestions */}
          <div
            style={{
              width: 240,
              borderLeft: `1px solid ${COLORS.border}`,
              padding: 16,
              backgroundColor: COLORS.bg,
              display: "flex",
              flexDirection: "column",
              gap: 16,
              opacity: aiSuggestionOpacity,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M12 2C8.5 2 6 4.5 6 7.5c0 1.5.5 2.8 1.3 3.8L12 17l4.7-5.7c.8-1 1.3-2.3 1.3-3.8C18 4.5 15.5 2 12 2z" stroke={COLORS.accent} strokeWidth="2" />
                <circle cx="10" cy="8" r="1" fill={COLORS.accent} />
                <circle cx="14" cy="8" r="1" fill={COLORS.accent} />
              </svg>
              <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.text, fontFamily }}>
                Sugestões LaudAI
              </span>
            </div>

            {/* AI Suggestions */}
            <div
              style={{
                padding: 12,
                backgroundColor: COLORS.accentLight,
                borderRadius: 10,
                border: `1px solid ${COLORS.accent}20`,
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.accent, fontFamily, marginBottom: 6 }}>
                FORMATAÇÃO
              </div>
              <div style={{ fontSize: 12, color: COLORS.text, fontFamily, lineHeight: 1.5 }}>
                Laudo estruturado corretamente. Padrão BIRADS aplicável.
              </div>
            </div>

            <div
              style={{
                padding: 12,
                backgroundColor: `${COLORS.success}10`,
                borderRadius: 10,
                border: `1px solid ${COLORS.success}20`,
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.success, fontFamily, marginBottom: 6 }}>
                VALIDAÇÃO
              </div>
              <div style={{ fontSize: 12, color: COLORS.text, fontFamily, lineHeight: 1.5 }}>
                Sem achados críticos detectados. Laudo pronto para assinatura.
              </div>
            </div>

            <div
              style={{
                padding: 12,
                backgroundColor: COLORS.bgSubtle,
                borderRadius: 10,
                border: `1px solid ${COLORS.border}`,
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.textMuted, fontFamily, marginBottom: 6 }}>
                SEU ESTILO
              </div>
              <div style={{ fontSize: 12, color: COLORS.text, fontFamily, lineHeight: 1.5 }}>
                Memória IA aplicada. Formatação consistente com seus laudos anteriores.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sound effects */}
      <Sequence from={TYPING_START} durationInFrames={SECTION_DURATION * 3}>
        <Audio src={staticFile("typing.wav")} volume={0.2} />
      </Sequence>

      <Sequence from={AI_SUGGESTION_START}>
        <Audio src={staticFile("pop.wav")} volume={0.25} />
      </Sequence>

      <Sequence from={SIGN_BUTTON_START}>
        <Audio src={staticFile("pop.wav")} volume={0.3} />
      </Sequence>
    </AbsoluteFill>
  );
};
