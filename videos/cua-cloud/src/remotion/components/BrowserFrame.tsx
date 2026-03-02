import React, { ReactNode } from "react";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

const { fontFamily: monoFamily } = loadMono();

interface BrowserFrameProps {
  url?: string;
  children: ReactNode;
  width?: number;
  height?: number;
  scale?: number;
  style?: React.CSSProperties;
}

const TRAFFIC_LIGHTS = [
  { color: "#ff5f57" },
  { color: "#febc2e" },
  { color: "#28c840" },
] as const;

const TITLE_BAR_HEIGHT = 40;

export const BrowserFrame: React.FC<BrowserFrameProps> = ({
  url = "cloud.cua.ai",
  children,
  width = 1400,
  height = 820,
  scale = 1,
  style,
}) => {
  return (
    <div
      style={{
        width,
        height: height + TITLE_BAR_HEIGHT,
        transform: `scale(${scale})`,
        transformOrigin: "center center",
        borderRadius: "12px 12px 8px 8px",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        boxShadow:
          "0 25px 60px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.05)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        ...style,
      }}
    >
      {/* Title Bar */}
      <div
        style={{
          height: TITLE_BAR_HEIGHT,
          flexShrink: 0,
          background: "#1a1d23",
          borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
          display: "flex",
          alignItems: "center",
          position: "relative",
          padding: "0 16px",
        }}
      >
        {/* Traffic Lights */}
        <div
          style={{
            display: "flex",
            gap: 8,
            alignItems: "center",
            position: "absolute",
            left: 16,
            top: "50%",
            transform: "translateY(-50%)",
          }}
        >
          {TRAFFIC_LIGHTS.map((light, i) => (
            <div
              key={i}
              style={{
                width: 12,
                height: 12,
                borderRadius: "50%",
                backgroundColor: light.color,
              }}
            />
          ))}
        </div>

        {/* URL Text */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            fontFamily: monoFamily,
            fontSize: 13,
            color: "rgba(164, 173, 187, 0.82)",
            letterSpacing: "0.01em",
            userSelect: "none",
          }}
        >
          {url}
        </div>
      </div>

      {/* Content Area */}
      <div
        style={{
          flex: 1,
          background: "#0b0d10",
          overflow: "hidden",
          position: "relative",
        }}
      >
        {children}
      </div>
    </div>
  );
};
