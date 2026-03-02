import { useCurrentFrame, interpolate, Easing } from "remotion";
import { ReactNode } from "react";

interface SmoothRevealProps {
  children: ReactNode;
  durationInFrames?: number;
  delay?: number;
  direction?: "up" | "left";
  distance?: number;
  blurAmount?: number;
  easing?: (t: number) => number;
  style?: React.CSSProperties;
}

/**
 * A smooth text reveal that uses blur + opacity + translate instead of clip-path.
 * Text starts blurry and transparent, then clears up and slides into place.
 * Replaces the choppy TextReveal component.
 */
export const SmoothReveal: React.FC<SmoothRevealProps> = ({
  children,
  durationInFrames = 20,
  delay = 0,
  direction = "up",
  distance = 20,
  blurAmount = 8,
  easing = Easing.bezier(0.22, 1, 0.36, 1),
  style,
}) => {
  const frame = useCurrentFrame();

  const progress = interpolate(frame - delay, [0, durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

  const opacity = progress;
  const blur = interpolate(progress, [0, 1], [blurAmount, 0]);
  const translate = interpolate(progress, [0, 1], [distance, 0]);

  const transform =
    direction === "up"
      ? `translateY(${translate}px)`
      : `translateX(${translate}px)`;

  return (
    <div
      style={{
        position: "relative",
        opacity,
        filter: `blur(${blur}px)`,
        transform,
        willChange: "opacity, filter, transform",
        ...style,
      }}
    >
      {children}
    </div>
  );
};
