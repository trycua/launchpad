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
  weights: ["400", "500", "600", "700"],
});

// Clean white design system matching laudos.ai
const COLORS = {
  bg: "#f8f8f8",
  bgWhite: "#FFFFFF",
  text: "#171717",
  textMuted: "#737373",
  textLight: "#a3a3a3",
  accent: "#171717",
  border: "#e5e5e5",
  success: "#10B981",
  red: "#ef4444",
};

// Timing
const UI_APPEAR_START = 0;
const UI_APPEAR_DURATION = 20;
const MIC_PULSE_START = 40;
const TYPING_START = 80;
const TYPING_DURATION = 120;
const SAVE_APPEAR_START = 210;

// Sample recent laudos for sidebar
const RECENT_LAUDOS = [
  { title: "Laudo Tomografia Computadorizada d...", type: "TC de Crânio", category: "Radiologia", time: "há 4 horas" },
  { title: "Laudo ANGIOTOMOGRAFIA COMPUT...", type: "Angiotomografia", category: "Radiologia", time: "há 3 horas" },
  { title: "Laudo por Voz - 24/01/2026", type: "", category: "Voz", time: "há 2 horas" },
];

// Sample text being typed
const TYPED_TEXT = "Tomografia computadorizada de tórax sem contraste intravenoso. Parênquima pulmonar com atenuação preservada, sem evidência de nódulos, massas ou consolidações. Ausência de derrame pleural.";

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

  // Mic button pulse animation
  const micPulse = frame >= MIC_PULSE_START && frame < TYPING_START
    ? Math.sin((frame - MIC_PULSE_START) * 0.3) * 0.5 + 0.5
    : 0;

  // Typing animation
  const typingProgress = frame >= TYPING_START
    ? interpolate(frame, [TYPING_START, TYPING_START + TYPING_DURATION], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const charsToShow = Math.floor(typingProgress * TYPED_TEXT.length);
  const isTyping = frame >= TYPING_START && frame < TYPING_START + TYPING_DURATION;

  // Cursor blink
  const cursorVisible = frame % 20 < 10;

  // Save button highlight
  const saveHighlight = frame >= SAVE_APPEAR_START
    ? interpolate(frame, [SAVE_APPEAR_START, SAVE_APPEAR_START + 15], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {/* Main UI Container */}
      <div
        style={{
          width: 1200,
          height: 700,
          backgroundColor: COLORS.bg,
          borderRadius: 16,
          overflow: "hidden",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.15)",
          transform: `scale(${uiScale})`,
          opacity: uiOpacity,
          display: "flex",
        }}
      >
        {/* LEFT SIDEBAR - Laudos Recentes */}
        <div
          style={{
            width: 280,
            backgroundColor: COLORS.bgWhite,
            borderRight: `1px solid ${COLORS.border}`,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Sidebar Header */}
          <div
            style={{
              padding: "16px",
              borderBottom: `1px solid ${COLORS.border}`,
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <svg width="20" height="14" viewBox="0 0 20 14" fill="none">
                <rect width="20" height="2" rx="1" fill={COLORS.textMuted} />
                <rect y="6" width="20" height="2" rx="1" fill={COLORS.textMuted} />
                <rect y="12" width="14" height="2" rx="1" fill={COLORS.textMuted} />
              </svg>
            </div>
            <span style={{ fontSize: 13, color: COLORS.textMuted, fontFamily }}>
              Sugerir melhoria
            </span>
          </div>

          {/* Search Bar */}
          <div style={{ padding: 16, borderBottom: `1px solid ${COLORS.border}` }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 12px",
                backgroundColor: "#f5f5f5",
                borderRadius: 8,
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={COLORS.textLight} strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <span style={{ fontSize: 13, color: COLORS.textLight, fontFamily, flex: 1 }}>
                Buscar laudos...
              </span>
              <div style={{ display: "flex", gap: 4 }}>
                <span style={{ padding: "2px 6px", backgroundColor: "#e5e5e5", borderRadius: 4, fontSize: 10, color: COLORS.textMuted }}>⌘</span>
                <span style={{ padding: "2px 6px", backgroundColor: "#e5e5e5", borderRadius: 4, fontSize: 10, color: COLORS.textMuted }}>K</span>
              </div>
            </div>
          </div>

          {/* Laudos Recentes Header */}
          <div style={{ padding: "16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: COLORS.text, fontFamily }}>
              Laudos Recentes
            </span>
            <span style={{ fontSize: 12, color: COLORS.textMuted, fontFamily }}>
              Ver todos
            </span>
          </div>

          {/* Laudos List */}
          <div style={{ padding: "0 8px", display: "flex", flexDirection: "column", gap: 4 }}>
            {RECENT_LAUDOS.map((laudo, idx) => (
              <div
                key={idx}
                style={{
                  padding: 12,
                  borderRadius: 8,
                  backgroundColor: idx === 0 ? "#f5f5f5" : "transparent",
                  display: "flex",
                  gap: 10,
                }}
              >
                <div style={{ marginTop: 2 }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={COLORS.textLight} strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                  </svg>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: COLORS.text, fontFamily, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {laudo.title}
                  </div>
                  {laudo.type && (
                    <div style={{ fontSize: 11, color: COLORS.textMuted, fontFamily, marginTop: 2 }}>
                      {laudo.type}
                    </div>
                  )}
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
                    <span style={{ padding: "2px 8px", backgroundColor: "#f5f5f5", borderRadius: 4, fontSize: 10, color: COLORS.textMuted }}>
                      {laudo.category}
                    </span>
                  </div>
                  <div style={{ fontSize: 10, color: COLORS.textLight, fontFamily, marginTop: 6, display: "flex", alignItems: "center", gap: 4 }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    {laudo.time}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          {/* TOP BAR */}
          <div
            style={{
              height: 56,
              backgroundColor: COLORS.bgWhite,
              borderBottom: `1px solid ${COLORS.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 16px",
            }}
          >
            <span style={{ fontSize: 14, color: COLORS.text, fontFamily }}>
              Novo Documento
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: COLORS.textLight, fontFamily }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                Salvo há 1 min
              </div>
              <span style={{ padding: "2px 8px", backgroundColor: "#f5f5f5", borderRadius: 4, fontSize: 11, color: COLORS.textMuted }}>v2</span>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "8px 16px",
                  backgroundColor: saveHighlight > 0 ? COLORS.success : COLORS.accent,
                  borderRadius: 8,
                  transition: "background-color 0.3s",
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2">
                  <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                  <polyline points="17 21 17 13 7 13 7 21" />
                  <polyline points="7 3 7 8 15 8" />
                </svg>
                <span style={{ fontSize: 13, fontWeight: 500, color: "#FFFFFF", fontFamily }}>
                  Salvar
                </span>
              </div>
            </div>
          </div>

          {/* EDITOR TOOLBAR */}
          <div
            style={{
              backgroundColor: COLORS.bgWhite,
              borderBottom: `1px solid ${COLORS.border}`,
              padding: "8px 16px",
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            {["B", "I", "U"].map((tool, idx) => (
              <div
                key={tool}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 6,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 14,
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
            <div style={{ width: 1, height: 20, backgroundColor: COLORS.border, margin: "0 8px" }} />
            {["H1", "H2"].map((tool) => (
              <div
                key={tool}
                style={{
                  padding: "4px 8px",
                  borderRadius: 6,
                  fontSize: 13,
                  fontWeight: 600,
                  color: COLORS.textMuted,
                  fontFamily,
                }}
              >
                {tool}
              </div>
            ))}
            <div style={{ width: 1, height: 20, backgroundColor: COLORS.border, margin: "0 8px" }} />
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={COLORS.textMuted} strokeWidth="2">
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <line x1="3" y1="6" x2="3.01" y2="6" />
              <line x1="3" y1="12" x2="3.01" y2="12" />
              <line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
          </div>

          {/* SECONDARY TOOLBAR */}
          <div
            style={{
              backgroundColor: COLORS.bgWhite,
              borderBottom: `1px solid ${COLORS.border}`,
              padding: "8px 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <span style={{ fontSize: 13, color: COLORS.textMuted, fontFamily }}>Buscar Artigos</span>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={COLORS.textLight} strokeWidth="2">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
                <span style={{ fontSize: 13, color: COLORS.textLight, fontFamily }}>Extrair Frases</span>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {[
                { icon: "clock", label: "Crit" },
                { icon: "copy", label: "Copiar" },
                { icon: "keyboard", label: "Atalhos" },
              ].map((item) => (
                <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 6, fontSize: 13, color: COLORS.textMuted, fontFamily }}>
                  {item.icon === "clock" && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                  )}
                  {item.icon === "copy" && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                  )}
                  {item.icon === "keyboard" && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="4" width="20" height="16" rx="2" ry="2" />
                      <path d="M6 8h.001M10 8h.001M14 8h.001M18 8h.001M8 12h.001M12 12h.001M16 12h.001M6 16h12" />
                    </svg>
                  )}
                  {item.label}
                </div>
              ))}
            </div>
          </div>

          {/* EDITOR CONTENT */}
          <div
            style={{
              flex: 1,
              backgroundColor: COLORS.bg,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
            }}
          >
            {/* Show mic button or typing content */}
            {frame < TYPING_START ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                {/* Mic Button */}
                <div
                  style={{
                    width: 96,
                    height: 96,
                    borderRadius: "50%",
                    backgroundColor: COLORS.bgWhite,
                    border: `1px solid ${COLORS.border}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: `0 0 ${20 + micPulse * 30}px rgba(23, 23, 23, ${0.05 + micPulse * 0.1})`,
                    transform: `scale(${1 + micPulse * 0.05})`,
                    marginBottom: 16,
                  }}
                >
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={COLORS.textLight} strokeWidth="2">
                    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                    <line x1="12" y1="19" x2="12" y2="23" />
                    <line x1="8" y1="23" x2="16" y2="23" />
                  </svg>
                </div>
                <span style={{ fontSize: 18, fontWeight: 500, color: COLORS.text, fontFamily, marginBottom: 4 }}>
                  Ditar laudo
                </span>
                <span style={{ fontSize: 13, color: COLORS.textMuted, fontFamily, marginBottom: 32 }}>
                  Espaço para iniciar
                </span>

                {/* Template Selector */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "12px 16px",
                    backgroundColor: COLORS.bgWhite,
                    border: `1px solid ${COLORS.border}`,
                    borderRadius: 8,
                    minWidth: 300,
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={COLORS.textLight} strokeWidth="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                    <span style={{ fontSize: 13, color: COLORS.textMuted, fontFamily }}>
                      Selecionar modelo (opcional)
                    </span>
                  </div>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={COLORS.textLight} strokeWidth="2">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </div>

                {/* Frequent Templates */}
                <div style={{ marginTop: 16, textAlign: "center" }}>
                  <span style={{ fontSize: 11, color: COLORS.textLight, fontFamily }}>
                    Modelos frequentes
                  </span>
                  <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap", justifyContent: "center" }}>
                    {["rededorabdc...", "TORAXrede", "abdhaoc"].map((template) => (
                      <div
                        key={template}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 4,
                          padding: "6px 12px",
                          backgroundColor: COLORS.bgWhite,
                          border: `1px solid ${COLORS.border}`,
                          borderRadius: 20,
                          fontSize: 11,
                          color: COLORS.textMuted,
                          fontFamily,
                        }}
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={COLORS.textLight} strokeWidth="2">
                          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                        </svg>
                        {template}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Typing State - Show editor with content */
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  padding: 32,
                  backgroundColor: COLORS.bgWhite,
                  margin: 20,
                  borderRadius: 8,
                  border: `1px solid ${COLORS.border}`,
                }}
              >
                <div
                  style={{
                    fontSize: 15,
                    color: COLORS.text,
                    fontFamily,
                    lineHeight: 1.8,
                  }}
                >
                  {TYPED_TEXT.slice(0, charsToShow)}
                  {isTyping && cursorVisible && (
                    <span
                      style={{
                        display: "inline-block",
                        width: 2,
                        height: 18,
                        backgroundColor: COLORS.accent,
                        marginLeft: 2,
                        verticalAlign: "middle",
                      }}
                    />
                  )}
                </div>
              </div>
            )}
          </div>

          {/* BOTTOM SHORTCUTS BAR */}
          <div
            style={{
              backgroundColor: COLORS.bgWhite,
              borderTop: `1px solid ${COLORS.border}`,
              padding: "8px 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 11, color: COLORS.textLight, fontFamily }}>
              {[
                { key: "Alt", label: "" },
                { key: "M", label: "Ditado por voz" },
                { key: "S", label: "Salvar" },
                { key: "K", label: "Buscar" },
                { key: "/", label: "Atalhos" },
              ].map((shortcut) => (
                <div key={shortcut.key} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <span style={{ padding: "2px 6px", backgroundColor: "#f5f5f5", borderRadius: 4, fontSize: 10 }}>
                    {shortcut.key}
                  </span>
                  {shortcut.label && <span>{shortcut.label}</span>}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 11, color: COLORS.textLight, fontFamily }}>
              <span>Formato: <strong style={{ color: COLORS.textMuted }}>Arial 12</strong></span>
              <span>Mais</span>
              <span>Limpar</span>
              <span>Publicar</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sound effects */}
      <Sequence from={MIC_PULSE_START}>
        <Audio src={staticFile("pop.wav")} volume={0.2} />
      </Sequence>

      <Sequence from={TYPING_START} durationInFrames={TYPING_DURATION}>
        <Audio src={staticFile("typing.wav")} volume={0.15} />
      </Sequence>

      <Sequence from={SAVE_APPEAR_START}>
        <Audio src={staticFile("pop.wav")} volume={0.25} />
      </Sequence>
    </AbsoluteFill>
  );
};
