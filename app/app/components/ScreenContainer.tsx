import React from "react";
import { View, StyleSheet } from "react-native";
import { theme } from "../theme";

export const ScreenContainer = ({ children }: { children: React.ReactNode }) => {
  return <View style={styles.container}>{children}</View>;
};

const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
      paddingHorizontal: theme.spacing.lg,
  
      // ❌ remove this
      // alignItems: "center",
  
      // ✅ keep content centered vertically, not horizontally
      justifyContent: "center",
      width: "100%",         // ✅ ensure children can expand full width
    },
  });
