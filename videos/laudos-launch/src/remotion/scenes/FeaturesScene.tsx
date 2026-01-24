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
  border: "#E2E8F0",
};

// Title timing
const LOGO_APPEAR = 0;
const TAGLINE_START = 25;

// Feature cards data - showcasing unique LaudAI features
const FEATURES = [
  {
    icon: "brain",
    title: "LaudAI",
    subtitle: "Nossa IA treinada",
    description: "IA proprietária treinada especificamente para radiologia brasileira. Entende contexto clínico e gera laudos com precisão.",
    color: "#0066FF",
  },
  {
    icon: "agents",
    title: "Agentic AI",
    subtitle: "Multi-agent architecture",
    description: "Múltiplos agentes de IA trabalhando juntos: validação, formatação, detecção de achados críticos em tempo real.",
    color: "#8B5CF6",
  },
  {
    icon: "voice",
    title: "Ditado Inteligente",
    subtitle: "Voz para laudo estruturado",
    description: "Fale naturalmente em português. A IA transcreve, estrutura e aplica seu estilo pessoal automaticamente.",
    color: "#10B981",
  },
  {
    icon: "crit",
    title: "Crit Enterprise",
    subtitle: "Achados críticos",
    description: "Detecção automática de achados urgentes. Alertas em tempo real para pneumotórax, AVC, embolia e mais.",
    color: "#EF4444",
  },
];

// Feature cards timing
const CARDS_START = 60;
const CARD_STAGGER = 15;

// Feature icons
const getIcon = (icon: string, color: string) => {
  const iconSize = 32;
  const icons: Record<string, React.ReactNode> = {
    brain: (
      <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 2C8.5 2 6 4.5 6 7.5c0 1.5.5 2.8 1.3 3.8L12 17l4.7-5.7c.8-1 1.3-2.3 1.3-3.8C18 4.5 15.5 2 12 2z"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 17v5M9 22h6"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="10" cy="8" r="1.5" fill={color} />
        <circle cx="14" cy="8" r="1.5" fill={color} />
      </svg>
    ),
    agents: (
      <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="3" stroke={color} strokeWidth="2" />
        <circle cx="5" cy="6" r="2" stroke={color} strokeWidth="2" />
        <circle cx="19" cy="6" r="2" stroke={color} strokeWidth="2" />
        <circle cx="5" cy="18" r="2" stroke={color} strokeWidth="2" />
        <circle cx="19" cy="18" r="2" stroke={color} strokeWidth="2" />
        <path d="M9.5 10L6.5 7.5M14.5 10L17.5 7.5M9.5 14L6.5 16.5M14.5 14L17.5 16.5" stroke={color} strokeWidth="1.5" />
      </svg>
    ),
    voice: (
      <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 1a4 4 0 0 0-4 4v7a4 4 0 0 0 8 0V5a4 4 0 0 0-4-4z"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    ),
    crit: (
      <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 2L2 22h20L12 2z"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 9v4M12 17h.01"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    ),
  };
  return icons[icon];
};

export const FEATURES_SCENE_DURATION = 210; // 7 seconds

export const FeaturesScene: React.FC = () => {
  const frame = useCurrentFrame();

  // Logo appear
  const logoOpacity = interpolate(frame, [LOGO_APPEAR, LOGO_APPEAR + 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const logoScale = interpolate(frame, [LOGO_APPEAR, LOGO_APPEAR + 15], [0.9, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Tagline appear
  const taglineOpacity = frame >= TAGLINE_START
    ? interpolate(frame, [TAGLINE_START, TAGLINE_START + 12], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        justifyContent: "flex-start",
        alignItems: "center",
        paddingTop: 60,
      }}
    >
      {/* Logo and tagline */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          marginBottom: 50,
        }}
      >
        {/* Logo "laudos.ai" */}
        <span
          style={{
            fontSize: 64,
            fontWeight: 700,
            color: COLORS.text,
            fontFamily,
            letterSpacing: "-0.03em",
            opacity: logoOpacity,
            transform: `scale(${logoScale})`,
          }}
        >
          laudos<span style={{ color: COLORS.accent }}>.ai</span>
        </span>

        {/* Tagline */}
        <span
          style={{
            fontSize: 24,
            fontWeight: 500,
            color: COLORS.textMuted,
            fontFamily,
            opacity: taglineOpacity,
          }}
        >
          Assistente de laudos com IA agentica
        </span>
      </div>

      {/* Feature cards grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: 24,
          maxWidth: 1100,
          padding: "0 60px",
        }}
      >
        {FEATURES.map((feature, idx) => {
          const cardAppearFrame = CARDS_START + idx * CARD_STAGGER;
          const isVisible = frame >= cardAppearFrame;
          if (!isVisible) return null;

          const framesSinceAppear = frame - cardAppearFrame;
          const slideProgress = interpolate(
            framesSinceAppear,
            [0, 18],
            [0, 1],
            {
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            }
          );

          const translateY = interpolate(slideProgress, [0, 1], [50, 0]);
          const opacity = interpolate(framesSinceAppear, [0, 12], [0, 1], {
            extrapolateRight: "clamp",
          });

          return (
            <div
              key={feature.title}
              style={{
                backgroundColor: COLORS.bgSubtle,
                borderRadius: 16,
                border: `1px solid ${COLORS.border}`,
                padding: 28,
                transform: `translateY(${translateY}px)`,
                opacity,
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              {/* Icon and title row */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                }}
              >
                {/* Icon */}
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 12,
                    backgroundColor: `${feature.color}10`,
                    border: `1px solid ${feature.color}20`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {getIcon(feature.icon, feature.color)}
                </div>

                {/* Title and subtitle */}
                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <span
                    style={{
                      fontSize: 22,
                      fontWeight: 700,
                      color: COLORS.text,
                      fontFamily,
                    }}
                  >
                    {feature.title}
                  </span>
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 500,
                      color: feature.color,
                      fontFamily,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}
                  >
                    {feature.subtitle}
                  </span>
                </div>
              </div>

              {/* Description */}
              <span
                style={{
                  fontSize: 16,
                  fontWeight: 400,
                  color: COLORS.textMuted,
                  lineHeight: 1.6,
                  fontFamily,
                }}
              >
                {feature.description}
              </span>
            </div>
          );
        })}
      </div>

      {/* Sound effects */}
      <Sequence from={LOGO_APPEAR}>
        <Audio src={staticFile("whoosh.wav")} volume={0.2} />
      </Sequence>

      {FEATURES.map((_, idx) => (
        <Sequence key={`card-sound-${idx}`} from={CARDS_START + idx * CARD_STAGGER}>
          <Audio src={staticFile("pop.wav")} volume={0.2} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
