import { Easing } from "remotion";

// Scene durations (frames at 30fps)
export const HOOK_DURATION = 120;          // 4s  (v2 emphasis needs room)
export const DEMO_DURATION = 210;          // 7s
export const SHOWCASE_TAGLINE_DURATION = 300; // 10s (was 13s — tightened)
export const ENDCARD_DURATION = 270;       // 9s  (waves + CTA)
export const TOTAL_DURATION = 900;         // 30s

// CUA Brand Colors
export const CUA = {
  bg: { base: "#07080a", elev1: "#0a0c10", elev2: "#12161b" },
  brand: {
    blue: "#61bcff",
    green: "#4fd37e",
    deepBlue: "#2d84c6",
    lightBlue: "#d8edff",
    violet: "#a78bfa",
    glow: "rgba(97, 188, 255, 0.34)",
  },
  ink: {
    strong: "#f6f8fb",
    body: "rgba(224, 230, 238, 0.84)",
    muted: "rgba(164, 173, 187, 0.82)",
  },
  border: {
    subtle: "rgba(255, 255, 255, 0.06)",
    medium: "rgba(255, 255, 255, 0.12)",
  },
  grid: { color: "rgba(255, 255, 255, 0.022)", spacing: 44, opacity: 0.16 },
} as const;

// Shared easings — no overshoot, smooth ease-in/out
export const cuaEasings = {
  reveal: Easing.bezier(0.22, 1, 0.36, 1),    // Expo ease-out (website reveal)
  exit: Easing.in(Easing.quad),                 // Quick exit
  smooth: Easing.inOut(Easing.cubic),           // Gentle in-out
  entrance: Easing.out(Easing.cubic),           // Card/element entrance (no overshoot)
  dramatic: Easing.bezier(0.16, 1, 0.3, 1),    // Dramatic ease-out: slow start, fast finish
} as const;

// Gradient definitions
export const GRADIENTS = {
  brand3: "linear-gradient(135deg, #61bcff, #4fd37e, #2d84c6)",
  brand5: "linear-gradient(135deg, #61bcff, #4fd37e, #2d84c6, #d8edff, #a78bfa)",
} as const;
