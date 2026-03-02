import { useCurrentFrame, interpolate, Easing } from "remotion";

interface StatusDotProps {
  delay?: number;
  color?: string;
  size?: number;
}

export const StatusDot: React.FC<StatusDotProps> = ({
  delay = 0,
  color = "#4fd37e",
  size = 8,
}) => {
  const frame = useCurrentFrame();
  const adjustedFrame = Math.max(0, frame - delay);

  const opacity = interpolate(adjustedFrame, [0, 8], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const scale = interpolate(adjustedFrame, [0, 8], [0.5, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(2)),
  });

  // Subtle pulse after appearing
  const pulseFrame = Math.max(0, adjustedFrame - 8);
  const pulse = 1 + Math.sin(pulseFrame * 0.15) * 0.15;

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: color,
        boxShadow: `0 0 ${size * 2}px ${color}40`,
        opacity,
        transform: `scale(${scale * pulse})`,
        flexShrink: 0,
      }}
    />
  );
};
