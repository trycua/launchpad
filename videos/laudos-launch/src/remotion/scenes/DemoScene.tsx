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

const COLORS = {
  bg: "#f8f8f8",
  bgWhite: "#FFFFFF",
  text: "#171717",
  textMuted: "#737373",
  textLight: "#a3a3a3",
  accent: "#171717",
  border: "#e5e5e5",
  success: "#10B981",
  recording: "#ef4444",
};

// Timing - Fluxo correto de ditado
const UI_APPEAR = 0;
const CLICK_MIC = 30; // Clica no Ditar
const RECORDING_START = 45; // Começa a gravar
const VOICE_WAVE_1 = 60; // Ondas de voz
const VOICE_WAVE_2 = 90;
const VOICE_WAVE_3 = 120;
const TRANSCRIPTION_START = 80; // IA começa a transcrever
const TRANSCRIPTION_END = 200;
const RECORDING_STOP = 210;
const SAVE_HIGHLIGHT = 240;

const RECENT_LAUDOS = [
  { title: "Laudo TC Crânio - 24/01/2026", type: "TC de Crânio", category: "Radiologia", time: "há 2 horas" },
  { title: "Laudo ANGIOTOMOGRAFIA...", type: "Angiotomografia", category: "Radiologia", time: "há 3 horas" },
  { title: "Laudo por Voz - 24/01/2026", type: "", category: "Voz", time: "há 4 horas" },
];

// O que o médico FALA e a IA transcreve
const SPOKEN_TEXT = `TÉCNICA:
Tomografia computadorizada de tórax sem contraste.

ACHADOS:
Parênquima pulmonar com atenuação preservada.
Ausência de nódulos, massas ou consolidações.
Estruturas mediastinais sem alterações.
Ausência de derrame pleural.

IMPRESSÃO:
Exame dentro dos limites da normalidade.`;

export const DEMO_SCENE_DURATION = 270;

export const DemoScene: React.FC = () => {
  const frame = useCurrentFrame();

  // UI appear
  const uiOpacity = interpolate(frame, [UI_APPEAR, UI_APPEAR + 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Click animation on mic
  const clickScale = frame >= CLICK_MIC && frame < CLICK_MIC + 10
    ? interpolate(frame, [CLICK_MIC, CLICK_MIC + 5, CLICK_MIC + 10], [1, 0.9, 1])
    : 1;

  // Recording state
  const isRecording = frame >= RECORDING_START && frame < RECORDING_STOP;
  const recordingPulse = isRecording ? Math.sin(frame * 0.15) * 0.5 + 0.5 : 0;

  // Voice wave animation
  const getWaveHeight = (waveFrame: number, baseHeight: number) => {
    if (frame < waveFrame || frame >= RECORDING_STOP) return baseHeight;
    const t = (frame - waveFrame) * 0.2;
    return baseHeight + Math.sin(t) * 15 + Math.random() * 5;
  };

  // Transcription progress
  const transcriptionProgress = frame >= TRANSCRIPTION_START
    ? interpolate(frame, [TRANSCRIPTION_START, TRANSCRIPTION_END], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const charsToShow = Math.floor(transcriptionProgress * SPOKEN_TEXT.length);

  // Show transcribed text or empty state
  const showTranscription = frame >= TRANSCRIPTION_START;

  // Save button highlight
  const saveHighlight = frame >= SAVE_HIGHLIGHT
    ? interpolate(frame, [SAVE_HIGHLIGHT, SAVE_HIGHLIGHT + 15], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  // Cursor blink
  const cursorVisible = frame % 16 < 8 && frame >= TRANSCRIPTION_START && frame < TRANSCRIPTION_END;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {/* Main UI */}
      <div
        style={{
          width: 1200,
          height: 700,
          backgroundColor: COLORS.bg,
          borderRadius: 16,
          overflow: "hidden",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.15)",
          opacity: uiOpacity,
          display: "flex",
        }}
      >
        {/* LEFT SIDEBAR */}
        <div
          style={{
            width: 280,
            backgroundColor: COLORS.bgWhite,
            borderRight: `1px solid ${COLORS.border}`,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Header */}
          <div style={{ padding: 16, borderBottom: `1px solid ${COLORS.border}`, display: "flex", alignItems: "center", gap: 12 }}>
            <svg width="20" height="14" viewBox="0 0 20 14" fill="none">
              <rect width="20" height="2" rx="1" fill={COLORS.textMuted} />
              <rect y="6" width="20" height="2" rx="1" fill={COLORS.textMuted} />
              <rect y="12" width="14" height="2" rx="1" fill={COLORS.textMuted} />
            </svg>
            <span style={{ fontSize: 13, color: COLORS.textMuted, fontFamily }}>Sugerir melhoria</span>
          </div>

          {/* Search */}
          <div style={{ padding: 16, borderBottom: `1px solid ${COLORS.border}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", backgroundColor: "#f5f5f5", borderRadius: 8 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={COLORS.textLight} strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <span style={{ fontSize: 13, color: COLORS.textLight, fontFamily, flex: 1 }}>Buscar laudos...</span>
              <div style={{ display: "flex", gap: 4 }}>
                <span style={{ padding: "2px 6px", backgroundColor: "#e5e5e5", borderRadius: 4, fontSize: 10 }}>⌘</span>
                <span style={{ padding: "2px 6px", backgroundColor: "#e5e5e5", borderRadius: 4, fontSize: 10 }}>K</span>
              </div>
            </div>
          </div>

          {/* Laudos Recentes */}
          <div style={{ padding: 16, display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: COLORS.text, fontFamily }}>Laudos Recentes</span>
            <span style={{ fontSize: 12, color: COLORS.textMuted, fontFamily }}>Ver todos</span>
          </div>

          <div style={{ padding: "0 8px", display: "flex", flexDirection: "column", gap: 4 }}>
            {RECENT_LAUDOS.map((laudo, idx) => (
              <div key={idx} style={{ padding: 12, borderRadius: 8, backgroundColor: idx === 0 ? "#f5f5f5" : "transparent", display: "flex", gap: 10 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={COLORS.textLight} strokeWidth="2" style={{ marginTop: 2 }}>
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: COLORS.text, fontFamily }}>{laudo.title}</div>
                  {laudo.type && <div style={{ fontSize: 11, color: COLORS.textMuted, fontFamily, marginTop: 2 }}>{laudo.type}</div>}
                  <div style={{ marginTop: 6 }}>
                    <span style={{ padding: "2px 8px", backgroundColor: "#f5f5f5", borderRadius: 4, fontSize: 10, color: COLORS.textMuted }}>{laudo.category}</span>
                  </div>
                  <div style={{ fontSize: 10, color: COLORS.textLight, fontFamily, marginTop: 6 }}>{laudo.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          {/* TOP BAR */}
          <div style={{ height: 56, backgroundColor: COLORS.bgWhite, borderBottom: `1px solid ${COLORS.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px" }}>
            <span style={{ fontSize: 14, color: COLORS.text, fontFamily }}>Novo Documento</span>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: COLORS.textLight, fontFamily }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                {frame < SAVE_HIGHLIGHT ? "Editando..." : "Salvo"}
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "8px 16px",
                  backgroundColor: saveHighlight > 0 ? COLORS.success : COLORS.accent,
                  borderRadius: 8,
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2">
                  <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                  <polyline points="17 21 17 13 7 13 7 21" />
                  <polyline points="7 3 7 8 15 8" />
                </svg>
                <span style={{ fontSize: 13, fontWeight: 500, color: "#FFFFFF", fontFamily }}>Salvar</span>
              </div>
            </div>
          </div>

          {/* TOOLBAR */}
          <div style={{ backgroundColor: COLORS.bgWhite, borderBottom: `1px solid ${COLORS.border}`, padding: "8px 16px", display: "flex", alignItems: "center", gap: 4 }}>
            {["B", "I", "U"].map((tool) => (
              <div key={tool} style={{ width: 32, height: 32, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: tool === "B" ? 700 : 400, fontStyle: tool === "I" ? "italic" : "normal", textDecoration: tool === "U" ? "underline" : "none", color: COLORS.textMuted, fontFamily }}>
                {tool}
              </div>
            ))}
            <div style={{ width: 1, height: 20, backgroundColor: COLORS.border, margin: "0 8px" }} />
            {["H1", "H2"].map((tool) => (
              <div key={tool} style={{ padding: "4px 8px", fontSize: 13, fontWeight: 600, color: COLORS.textMuted, fontFamily }}>{tool}</div>
            ))}
          </div>

          {/* SECONDARY TOOLBAR */}
          <div style={{ backgroundColor: COLORS.bgWhite, borderBottom: `1px solid ${COLORS.border}`, padding: "8px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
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
              <span style={{ fontSize: 13, color: COLORS.textMuted, fontFamily }}>Crit</span>
              <span style={{ fontSize: 13, color: COLORS.textMuted, fontFamily }}>Copiar</span>
              <span style={{ fontSize: 13, color: COLORS.textMuted, fontFamily }}>Atalhos</span>
            </div>
          </div>

          {/* EDITOR CONTENT */}
          <div style={{ flex: 1, backgroundColor: COLORS.bg, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>

            {!showTranscription ? (
              /* ESTADO INICIAL - Botão Ditar */
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                {/* Mic Button - Clicável */}
                <div
                  style={{
                    width: 96,
                    height: 96,
                    borderRadius: "50%",
                    backgroundColor: isRecording ? COLORS.recording : COLORS.bgWhite,
                    border: `2px solid ${isRecording ? COLORS.recording : COLORS.border}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: isRecording
                      ? `0 0 ${20 + recordingPulse * 40}px rgba(239, 68, 68, ${0.3 + recordingPulse * 0.3})`
                      : "0 4px 12px rgba(0,0,0,0.1)",
                    transform: `scale(${clickScale * (1 + recordingPulse * 0.05)})`,
                    marginBottom: 16,
                    transition: "background-color 0.3s, border-color 0.3s",
                  }}
                >
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={isRecording ? "#FFFFFF" : COLORS.textMuted} strokeWidth="2">
                    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                    <line x1="12" y1="19" x2="12" y2="23" />
                    <line x1="8" y1="23" x2="16" y2="23" />
                  </svg>
                </div>

                <span style={{ fontSize: 18, fontWeight: 500, color: COLORS.text, fontFamily, marginBottom: 4 }}>
                  {isRecording ? "Gravando..." : "Ditar laudo"}
                </span>
                <span style={{ fontSize: 13, color: COLORS.textMuted, fontFamily, marginBottom: 24 }}>
                  {isRecording ? "Fale o exame e achados" : "Clique para iniciar"}
                </span>

                {/* Voice Waves - Aparecem durante gravação */}
                {isRecording && (
                  <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 24 }}>
                    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                      <div
                        key={i}
                        style={{
                          width: 4,
                          height: getWaveHeight(VOICE_WAVE_1, 20 + i * 3),
                          backgroundColor: COLORS.recording,
                          borderRadius: 2,
                          opacity: 0.7 + Math.sin(frame * 0.2 + i) * 0.3,
                        }}
                      />
                    ))}
                  </div>
                )}

                {/* Template selector */}
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", backgroundColor: COLORS.bgWhite, border: `1px solid ${COLORS.border}`, borderRadius: 8, minWidth: 300, justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={COLORS.textLight} strokeWidth="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                    <span style={{ fontSize: 13, color: COLORS.textMuted, fontFamily }}>Selecionar modelo (opcional)</span>
                  </div>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={COLORS.textLight} strokeWidth="2">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </div>
              </div>
            ) : (
              /* ESTADO TRANSCREVENDO - Mostra o laudo sendo escrito pela IA */
              <div style={{ width: "100%", height: "100%", padding: 24, backgroundColor: COLORS.bgWhite, margin: 20, borderRadius: 8, border: `1px solid ${COLORS.border}`, overflow: "hidden" }}>
                {/* Recording indicator */}
                {isRecording && (
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, padding: "8px 12px", backgroundColor: "#fef2f2", borderRadius: 8, width: "fit-content" }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: COLORS.recording, animation: "pulse 1s infinite" }} />
                    <span style={{ fontSize: 12, color: COLORS.recording, fontFamily, fontWeight: 500 }}>Transcrevendo sua voz...</span>
                    {/* Voice waves inline */}
                    <div style={{ display: "flex", alignItems: "center", gap: 2, marginLeft: 8 }}>
                      {[0, 1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          style={{
                            width: 3,
                            height: 8 + Math.sin(frame * 0.3 + i) * 6,
                            backgroundColor: COLORS.recording,
                            borderRadius: 2,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Transcribed text */}
                <div style={{ fontSize: 15, color: COLORS.text, fontFamily, lineHeight: 1.8, whiteSpace: "pre-wrap" }}>
                  {SPOKEN_TEXT.slice(0, charsToShow)}
                  {cursorVisible && (
                    <span style={{ display: "inline-block", width: 2, height: 18, backgroundColor: COLORS.accent, marginLeft: 2, verticalAlign: "middle" }} />
                  )}
                </div>
              </div>
            )}
          </div>

          {/* BOTTOM BAR */}
          <div style={{ backgroundColor: COLORS.bgWhite, borderTop: `1px solid ${COLORS.border}`, padding: "8px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 11, color: COLORS.textLight, fontFamily }}>
              {[
                { key: "Espaço", label: "Ditar" },
                { key: "S", label: "Salvar" },
                { key: "K", label: "Buscar" },
              ].map((s) => (
                <div key={s.key} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <span style={{ padding: "2px 6px", backgroundColor: "#f5f5f5", borderRadius: 4, fontSize: 10 }}>{s.key}</span>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
            <div style={{ fontSize: 11, color: COLORS.textLight, fontFamily }}>
              Formato: <strong style={{ color: COLORS.textMuted }}>Arial 12</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Audio */}
      <Sequence from={CLICK_MIC}>
        <Audio src={staticFile("pop.wav")} volume={0.3} />
      </Sequence>

      <Sequence from={SAVE_HIGHLIGHT}>
        <Audio src={staticFile("pop.wav")} volume={0.25} />
      </Sequence>
    </AbsoluteFill>
  );
};
