import { useCurrentFrame, interpolate, Easing } from "remotion";

interface GlowPulseProps {
  startFrame: number;
  durationInFrames?: number;
  color?: string;
  size?: number;
}

export const GlowPulse: React.FC<GlowPulseProps> = ({
  startFrame,
  durationInFrames = 12,
  color = "rgba(97, 188, 255, 0.34)",
  size = 400,
}) => {
  const frame = useCurrentFrame();
  const progress = Math.max(0, frame - startFrame);

  const scale = interpolate(progress, [0, durationInFrames], [0.8, 1.5], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const opacity = interpolate(progress, [0, durationInFrames], [0.6, 0], {
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  if (frame < startFrame || frame > startFrame + durationInFrames) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        width: size,
        height: size,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${color}, transparent 70%)`,
        transform: `translate(-50%, -50%) scale(${scale})`,
        opacity,
        pointerEvents: "none",
      }}
    />
  );
};
