import React from "react";
import { MotiView } from "moti";
import { ViewStyle } from "react-native";
import { theme } from "../theme";

interface AnimatedViewProps {
  animation: {
    from: ViewStyle;
    animate: ViewStyle;
    transition?: any;
  };
  delay?: number;
  children: React.ReactNode;
}

export const AnimatedView = ({ animation, delay = 0, children }: AnimatedViewProps) => {
  return (
    <MotiView
      from={animation.from}
      animate={animation.animate}
      transition={{ ...animation.transition, delay }}
      style={[{ width: "100%", backgroundColor: theme.colors.background }]}

    >
      {children}
    </MotiView>
  );
};
