import { CSSProperties, ReactNode } from "react";
import { GRADIENTS } from "../theme";

interface GradientTextProps {
  children: ReactNode;
  gradient?: string;
  style?: CSSProperties;
}

export const GradientText: React.FC<GradientTextProps> = ({
  children,
  gradient = GRADIENTS.brand5,
  style,
}) => {
  return (
    <span
      style={{
        backgroundImage: gradient,
        backgroundClip: "text",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        ...style,
      }}
    >
      {children}
    </span>
  );
};
