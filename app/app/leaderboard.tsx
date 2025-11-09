import React from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { useUnifiedLeaderboard } from "./hooks/useUnifiedLeaderboard";
import { theme } from "./theme";
import { useRouter } from "expo-router";
import { Button } from "./components/Button";

export default function LeaderboardScreen() {
  const router = useRouter();
  const leaderboard = useUnifiedLeaderboard();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🏆 Global Leaderboard</Text>

      <FlatList
        data={leaderboard}
        keyExtractor={(item) => `${item.player_id}-${item.status}`}
        renderItem={({ item, index }) => (
          <View
            style={[
              styles.row,
              index < 3 && styles.topRow,
              item.status === "live" && styles.liveRow,
            ]}
          >
            <Text style={styles.rank}>{index + 1}</Text>
            <Text
              style={[
                styles.name,
                index < 3 && styles.topName,
                item.status === "live" && styles.liveText,
              ]}
            >
              {item.player_name}
            </Text>
            <Text style={styles.score}>{item.score}</Text>
            <Text style={styles.status}>
              {item.status === "live" ? "🟢 Live" : "✅ Done"}
            </Text>
          </View>
        )}
      />

      {/* Back button */}
      <View style={{ alignItems: "center", marginTop: 20 }}>
        <Button title="← Back to Home" onPress={() => router.back()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 16,
    color: theme.colors.textPrimary,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderColor: "#e5e7eb",
  },
  topRow: {
    backgroundColor: "rgba(34,197,94,0.08)",
    borderRadius: 6,
  },
  liveRow: {
    backgroundColor: "rgba(59,130,246,0.07)",
  },
  rank: {
    width: 30,
    textAlign: "center",
    fontWeight: "bold",
    color: theme.colors.textSecondary,
  },
  name: {
    flex: 1,
    fontSize: 16,
    color: theme.colors.textPrimary,
  },
  topName: {
    fontWeight: "700",
  },
  liveText: {
    color: "#2563eb",
  },
  score: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.success,
    marginRight: 8,
  },
  status: {
    fontSize: 13,
    color: "#9ca3af",
  },
});
