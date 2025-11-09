import React from "react";
import { Pressable, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { theme } from "../theme";

export const Button = ({ title, onPress, variant = "primary" }) => {
  const isPrimary = variant === "primary";

  const gradientColors = isPrimary
    ? ["#2563eb", "#3b82f6", "#60a5fa"]
    : ["#f3f4f6", "#e5e7eb"];

  const textColor = isPrimary ? "#fff" : theme.colors.textPrimary;

  return (
    <Pressable onPress={onPress} style={styles.button}>
      <LinearGradient
        colors={gradientColors}
        style={StyleSheet.absoluteFillObject}
      />
      <Text style={[styles.text, { color: textColor }]}>{title}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    alignSelf: "stretch",     // ✅ makes button always full width
    height: 52,
    borderRadius: 30,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: theme.spacing.md,
    elevation: 3,
  },
  text: {
    fontWeight: "700",
    fontSize: 17,
    textAlign: "center",
    zIndex: 2,
  },
});
