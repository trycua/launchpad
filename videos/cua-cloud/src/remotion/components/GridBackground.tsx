import { AbsoluteFill } from "remotion";
import { ReactNode } from "react";
import { CUA } from "../theme";

interface GridBackgroundProps {
  children: ReactNode;
  gridOpacity?: number;
}

export const GridBackground: React.FC<GridBackgroundProps> = ({
  children,
  gridOpacity = CUA.grid.opacity,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: CUA.bg.base }}>
      {/* Grid overlay */}
      <AbsoluteFill
        style={{
          opacity: gridOpacity,
          backgroundImage: `linear-gradient(${CUA.grid.color} 1px, transparent 1px), linear-gradient(90deg, ${CUA.grid.color} 1px, transparent 1px)`,
          backgroundSize: `${CUA.grid.spacing}px ${CUA.grid.spacing}px`,
        }}
      />
      {/* Content */}
      <AbsoluteFill>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
