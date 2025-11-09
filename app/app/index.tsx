import React from "react";
import { Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "./components/ScreenContainer";
import { Button } from "./components/Button";
import { AnimatedView } from "./components/AnimatedView";
import { theme } from "./theme";

export default function HomeScreen() {
  const router = useRouter();

  return (
    <ScreenContainer>
      <AnimatedView animation={theme.animation.fadeInDown}>
        <Text style={styles.title}>World Order Challenge 🌍</Text>
      </AnimatedView>

      <AnimatedView animation={theme.animation.fadeInUp} delay={100}>
        <Text style={styles.subtitle}>
          Can you order countries, cities, and facts correctly?
        </Text>
      </AnimatedView>

      {/* Start Game Button */}
      <AnimatedView animation={theme.animation.pop} delay={200}>
        <Button
          title="Start Game ▶️"
          onPress={() => router.push("/gameboard")}
        />
      </AnimatedView>

      {/* View Leaderboard Button */}
      <AnimatedView animation={theme.animation.pop} delay={300}>
        <Button
          title="🏆 View Leaderboard"
          onPress={() => router.push("/leaderboard")}
          variant="secondary"
        />
      </AnimatedView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: {
    ...theme.typography.title,
    marginBottom: theme.spacing.sm,
    textAlign: "center",
  },
  subtitle: {
    ...theme.typography.subtitle,
    marginBottom: theme.spacing.xl,
    textAlign: "center",
  },
});
