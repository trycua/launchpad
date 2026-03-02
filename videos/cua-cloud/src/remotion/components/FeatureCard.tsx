import { useCurrentFrame, interpolate, Easing } from "remotion";
import { CUA } from "../theme";
import { loadFont } from "@remotion/google-fonts/Urbanist";

const { fontFamily } = loadFont();

interface FeatureCardProps {
  label: string;
  accentColor: string;
  delay?: number;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({
  label,
  accentColor,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const adjustedFrame = Math.max(0, frame - delay);

  const opacity = interpolate(adjustedFrame, [0, 12], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const scale = interpolate(adjustedFrame, [0, 12], [0.92, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.5)),
  });

  const blur = interpolate(adjustedFrame, [0, 12], [4, 0], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        opacity,
        transform: `scale(${scale})`,
        filter: `blur(${blur}px)`,
        display: "flex",
        flexDirection: "row",
        alignItems: "stretch",
        background: CUA.bg.elev2,
        border: `1px solid ${CUA.border.subtle}`,
        borderRadius: 2,
        overflow: "hidden",
      }}
    >
      {/* Accent left bar */}
      <div
        style={{
          width: 3,
          backgroundColor: accentColor,
          flexShrink: 0,
        }}
      />
      <div
        style={{
          padding: "18px 28px",
          fontFamily,
          fontSize: 36,
          fontWeight: 600,
          color: CUA.ink.strong,
          letterSpacing: "-0.02em",
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </div>
    </div>
  );
};
