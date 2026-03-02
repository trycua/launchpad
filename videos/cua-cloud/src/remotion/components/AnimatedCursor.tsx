import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";

interface CursorPosition {
  x: number;
  y: number;
  frame: number;
  click?: boolean;
}

interface AnimatedCursorProps {
  positions: CursorPosition[];
  style?: React.CSSProperties;
}

export const AnimatedCursor: React.FC<AnimatedCursorProps> = ({
  positions,
  style,
}) => {
  const frame = useCurrentFrame();

  if (positions.length === 0) {
    return null;
  }

  // Before the first position's frame, hide the cursor
  if (frame < positions[0].frame) {
    return null;
  }

  // Find the current segment: which two positions are we interpolating between?
  let currentX = positions[0].x;
  let currentY = positions[0].y;

  for (let i = 0; i < positions.length - 1; i++) {
    const from = positions[i];
    const to = positions[i + 1];

    if (frame >= from.frame && frame <= to.frame) {
      currentX = interpolate(frame, [from.frame, to.frame], [from.x, to.x], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.cubic),
      });
      currentY = interpolate(frame, [from.frame, to.frame], [from.y, to.y], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.cubic),
      });
      break;
    }

    if (frame > to.frame) {
      currentX = to.x;
      currentY = to.y;
    }
  }

  // If past the last position, stay at the last position
  const lastPos = positions[positions.length - 1];
  if (frame > lastPos.frame) {
    currentX = lastPos.x;
    currentY = lastPos.y;
  }

  // Click animation: check if we're within 8 frames after a click position
  let clickRippleOpacity = 0;
  let clickRippleScale = 0;
  let cursorScale = 1;

  for (const pos of positions) {
    if (pos.click && frame >= pos.frame && frame < pos.frame + 8) {
      const clickProgress = frame - pos.frame;

      // Ripple: scales up from 0 to 1 and fades out
      clickRippleScale = interpolate(clickProgress, [0, 8], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      clickRippleOpacity = interpolate(clickProgress, [0, 2, 8], [0.6, 0.5, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

      // Cursor scale down on click and back
      cursorScale = interpolate(clickProgress, [0, 3, 8], [1, 0.9, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.ease),
      });
    }
  }

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        ...style,
      }}
    >
      {/* Click ripple effect */}
      {clickRippleOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            left: currentX - 16,
            top: currentY - 16,
            width: 32,
            height: 32,
            borderRadius: "50%",
            border: "2px solid rgba(255, 255, 255, 0.8)",
            backgroundColor: "rgba(255, 255, 255, 0.15)",
            transform: `scale(${clickRippleScale})`,
            opacity: clickRippleOpacity,
          }}
        />
      )}

      {/* Cursor */}
      <div
        style={{
          position: "absolute",
          left: currentX,
          top: currentY,
          transform: `scale(${cursorScale})`,
          transformOrigin: "top left",
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M5 3l14 8.5-6.5 1.5-3 6L5 3z"
            fill="white"
            stroke="#333"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};
