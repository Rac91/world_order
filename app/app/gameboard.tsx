// app/gameboard.tsx
import React, { useState, useEffect, useCallback } from "react";
import { View, Text, StyleSheet, Pressable, Dimensions } from "react-native";
import DraggableFlatList, { RenderItemParams } from "react-native-draggable-flatlist";
import Animated, { FadeIn, FadeOut, Layout, withTiming, useAnimatedStyle } from "react-native-reanimated";
import { MotiView } from "moti";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useQuiz } from "./context/QuizContext";
import { theme } from "./theme";
import { useLeaderboard } from "./hooks/useLeaderboard";
import { supabase } from "./lib/supabase";
import { getOrCreateUserId } from "./lib/user";

const SCREEN_WIDTH = Dimensions.get("window").width;
type Item = { key: string; label: string; correctIndex: number };

/** Fisher-Yates shuffle */
const shuffleArray = <T,>(arr: T[]): T[] => {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

/** evaluate which items were already correct */
const evaluateAnswers = (data: Item[]) => {
  const correctKeys: string[] = [];
  data.forEach((item, index) => {
    if (item.correctIndex === index) correctKeys.push(item.key);
  });
  return { correctKeys };
};

/** milestone streak bonus (unchanged) */
const getStreakBonus = (streak: number) => {
  if (streak === 3) return { bonus: 1, reset: false };
  if (streak === 5) return { bonus: 3, reset: false };
  if (streak === 10) return { bonus: 10, reset: true };
  return { bonus: 0, reset: false };
};

export default function Gameboard() {
  const {
    currentQuestion,
    currentIndex,
    totalQuestions,
    score,
    setScore,
    setCurrentIndex,
    streak,
    setStreak,
    resetStreak,
  } = useQuiz();

  // realtime + stats helpers
  const {
    updateLiveScore,         // ✅ update live leaderboard (Option A: only on correct)
    saveGlobalScore,         // ✅ archive final score at the end
    updateQuestionStat,
    getQuestionAccuracy,
  } = useLeaderboard();

  // states
  const [data, setData] = useState<Item[]>([]);
  const [mode, setMode] = useState<"idle" | "result">("idle"); // idle before check, result after check
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [attempts, setAttempts] = useState(0); // increments on wrong submissions
  const [showCorrect, setShowCorrect] = useState(false); // reveal mode
  const [correctKeys, setCorrectKeys] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [scoreGain, setScoreGain] = useState<number | null>(null);
  const [showStreak, setShowStreak] = useState(false);
  const [accuracy, setAccuracy] = useState<number | null>(null);

  const MAX_ATTEMPTS = 3; // 1st, 2nd, 3rd try (then show answer)
  const MAX_RETRIES = 2;  // allow two retries (total attempts = initial attempt + up to 2 retries)

  // accuracy: fetch after result popup appears
  useEffect(() => {
    if (!showPopup || !currentQuestion?.id) {
      setAccuracy(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const pct = await getQuestionAccuracy(currentQuestion.id);
        if (!cancelled) setAccuracy(pct);
      } catch {
        if (!cancelled) setAccuracy(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [showPopup, currentQuestion?.id, getQuestionAccuracy]);

  // load / reset on question change
  useEffect(() => {
    if (!currentQuestion) return;
    const items: Item[] = currentQuestion.options.map((opt, idx) => ({
      key: String(idx),
      label: opt,
      correctIndex: currentQuestion.correctOrder[idx],
    }));
    setData(shuffleArray(items));
    setMode("idle");
    setIsCorrect(null);
    setAttempts(0);
    setShowCorrect(false);
    setCorrectKeys([]);
  }, [currentIndex, currentQuestion]);

  // streak popup
  useEffect(() => {
    if (streak < 3) {
      setShowStreak(false);
      return;
    }
    if (streak === 3 || streak === 5 || streak === 10) {
      setShowStreak(true);
      const t = setTimeout(() => setShowStreak(false), 1400);
      return () => clearTimeout(t);
    }
  }, [streak]);

  // dim while dragging
  const dimStyle = useAnimatedStyle(() => ({
    opacity: withTiming(isDragging ? 0.6 : 1, { duration: 150 }),
    transform: [{ scale: withTiming(isDragging ? 0.98 : 1, { duration: 150 }) }],
  }));

  // popup style
  const popupStyle = useAnimatedStyle(() => ({
    opacity: withTiming(showPopup ? 1 : 0, { duration: 200 }),
    transform: [{ translateY: withTiming(showPopup ? -20 : 0, { duration: 300 }) }],
  }));

  // ✅ Option A: update live leaderboard only on correct answers
  const checkAnswer = useCallback(async () => {
    const isCorrectOrder = data.every((item, index) => item.correctIndex === index);
    setIsCorrect(isCorrectOrder);
    setMode("result");
    setShowPopup(true);

    try {
      updateQuestionStat(currentQuestion.id, isCorrectOrder);
    } catch (e) {
      console.warn("Failed to update question stat:", e);
    }

    if (isCorrectOrder) {
      const base = attempts === 0 ? 10 : attempts === 1 ? 7 : 5;
      const newStreak = streak + 1;
      const { bonus, reset } = getStreakBonus(newStreak);
      const totalEarned = base + bonus;

      const newScore = score + totalEarned;
      setScore(newScore);
      setScoreGain(totalEarned);
      setTimeout(() => setScoreGain(null), 800);

      if (reset) {
        resetStreak();
      } else {
        setStreak(newStreak);
      }

      // ✅ realtime update on correct answer only
      try {
        await updateLiveScore(newScore, reset ? 0 : newStreak);
      } catch (e) {
        console.warn("updateLiveScore failed:", e);
      }
    } else {
      // wrong submission — increment attempts & reset streak (no live update in Option A)
      setAttempts((a) => Math.min(a + 1, MAX_ATTEMPTS + 1));
      resetStreak();
    }

    setTimeout(() => setShowPopup(false), 1000);
  }, [
    data,
    attempts,
    streak,
    score,
    updateQuestionStat,
    updateLiveScore,
    setScore,
    setStreak,
    resetStreak,
    currentQuestion?.id,
  ]);

  // Retry: reshuffle and go back to idle (does NOT increment attempts)
  const retryQuestion = () => {
    if (attempts >= MAX_ATTEMPTS) return;
    setData(shuffleArray(data));
    setMode("idle");
    setIsCorrect(null);
    setShowCorrect(false);
    setCorrectKeys([]);
  };

  const showAnswer = () => {
    const { correctKeys } = evaluateAnswers(data);
    setCorrectKeys(correctKeys);
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    const sorted = [...data].sort((a, b) => a.correctIndex - b.correctIndex);
    setData(sorted);
    setShowCorrect(true);
  };

  // Next / Replay
  const nextQuestion = async () => {
    setShowCorrect(false);
    setCorrectKeys([]);
    setMode("idle");
    setIsCorrect(null);
    setAttempts(0);

    if (currentIndex + 1 >= totalQuestions) {
      // End of quiz — save score to global leaderboard, then remove from live table
      try {
        await saveGlobalScore(score, streak);
        const id = await getOrCreateUserId();
        await supabase.from("leaderboard_live").delete().eq("player_id", id);
      } catch (e) {
        console.warn("saveGlobalScore / cleanup failed:", e);
      } finally {
        // Reset quiz
        setCurrentIndex(0);
        setScore(0);
        resetStreak();
      }
    } else {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  // render item
  const renderItem = useCallback(
    ({ item, drag, isActive, index }: RenderItemParams<Item>) => {
      const isAlreadyCorrect = correctKeys.includes(item.key);

      const bg =
        showCorrect && !isAlreadyCorrect
          ? theme.colors.surface // dim incorrects
          : isActive
          ? theme.colors.primary
          : theme.colors.surface;

      const txtColor = showCorrect && !isAlreadyCorrect ? theme.colors.textSecondary : theme.colors.textPrimary;

      return (
        <Animated.View
          key={item.key}
          layout={Layout.springify().stiffness(160).damping(15).mass(1)}
          entering={FadeIn.delay(index * 80).duration(200)}
          exiting={FadeOut.duration(150)}
          style={{
            marginBottom: 10,
            transform: [
              {
                scale: showCorrect && correctKeys.includes(index as any) ? 1.05 : 1, // safe number
              },
            ],
            backgroundColor:
              showCorrect && correctKeys.includes(index as any)
                ? "rgba(34,197,94,0.12)"
                : "transparent",
            borderRadius: 12,
          }}
        >
          <MotiView
            from={{ scale: 1 }}
            animate={{
              scale: isActive
                ? 1.06
                : showCorrect && correctKeys.includes(index as any)
                ? [1, 1.08, 1]
                : 1,
            }}
            transition={{ type: "timing", duration: isActive ? 200 : 400 }}
          >
            <Pressable
              onPressIn={() => {
                if (!showCorrect) {
                  try {
                    drag();
                  } catch {}
                }
              }}
              style={[
                styles.card,
                {
                  backgroundColor: bg,
                  borderColor: isAlreadyCorrect && showCorrect ? theme.colors.success : "transparent",
                  borderWidth: isAlreadyCorrect && showCorrect ? 2 : 0,
                  opacity: isActive ? 0.95 : 1,
                },
              ]}
            >
              <Text style={[styles.cardText, { color: txtColor }]}>
                {item.label}
                {isAlreadyCorrect && showCorrect ? "  ✓" : ""}
              </Text>
            </Pressable>
          </MotiView>
        </Animated.View>
      );
    },
    [correctKeys, showCorrect]
  );

  // Button visibility helpers
  const shouldShowRetry = mode === "result" && isCorrect === false && attempts <= MAX_RETRIES;
  const shouldShowShowAnswer = mode === "result" && isCorrect === false && attempts > MAX_RETRIES && !showCorrect;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.levelText}>
          Level {currentIndex + 1} / {totalQuestions}
        </Text>

        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${((currentIndex + 1) / totalQuestions) * 100}%` }]} />
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8 }}>
          <Text style={styles.scoreText}>Score: {score}</Text>
          {scoreGain && (
            <MotiView from={{ translateY: 0, opacity: 1 }} animate={{ translateY: -18, opacity: 0 }} transition={{ duration: 700 }}>
              <Text style={styles.scoreGain}>+{scoreGain}</Text>
            </MotiView>
          )}
        </View>
      </View>

      {/* Question & list */}
      <Animated.View style={[styles.questionContainer, dimStyle]}>
        <MotiView
          key={currentQuestion.id}
          from={{ opacity: 0, translateY: 12 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 260 }}
        >
          <Text style={styles.questionText}>{currentQuestion.question}</Text>
        </MotiView>

        <DraggableFlatList
          data={data}
          onDragBegin={() => setIsDragging(true)}
          onDragEnd={({ data: newData }) => {
            setIsDragging(false);
            setData(newData);
          }}
          keyExtractor={(item) => item.key}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          activationDistance={0}
        />
      </Animated.View>

      {/* --- Bottom Buttons --- */}
      <View style={styles.bottomContainer}>
        {mode === "idle" && (
          <Pressable style={styles.fullButton} onPress={checkAnswer}>
            <LinearGradient colors={["#2563eb", "#3b82f6", "#60a5fa"]} style={StyleSheet.absoluteFillObject} />
            <Text style={styles.fullButtonText}>Check Answer</Text>
          </Pressable>
        )}

        {mode === "result" && isCorrect && (
          <Pressable style={styles.fullButton} onPress={nextQuestion}>
            <LinearGradient colors={["#22c55e", "#4ade80", "#86efac"]} style={StyleSheet.absoluteFillObject} />
            <Text style={styles.fullButtonText}>
              {currentIndex + 1 === totalQuestions ? "Replay Quiz 🔁" : "Next Question ➜"}
            </Text>
          </Pressable>
        )}

        {mode === "result" && isCorrect === false && (
          <View style={styles.dualRow}>
            {/* Left button logic */}
            {!showCorrect && attempts < MAX_ATTEMPTS && (
              <Pressable style={styles.dualButton} onPress={retryQuestion}>
                <LinearGradient colors={["#ef4444", "#f87171"]} style={StyleSheet.absoluteFillObject} />
                <Text style={styles.dualText}>Retry 🔄</Text>
              </Pressable>
            )}

            {!showCorrect && attempts >= MAX_ATTEMPTS && (
              <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(300)} style={{ flex: 1 }}>
                <Pressable style={styles.dualButton} onPress={showAnswer}>
                  <LinearGradient colors={["#fb923c", "#f97316", "#ea580c"]} style={StyleSheet.absoluteFillObject} />
                  <Text style={[styles.dualText, { color: "#fff", fontWeight: "700" }]}>Show Answer 🔎</Text>
                </Pressable>
              </Animated.View>
            )}

            {/* Right button: always Next */}
            <Pressable style={styles.dualButton} onPress={nextQuestion}>
              <LinearGradient colors={["#3b82f6", "#60a5fa"]} style={StyleSheet.absoluteFillObject} />
              <Text style={styles.dualText}>Next ➜</Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Popup */}
      {showPopup && (
        <Animated.View style={[styles.popupContainer, popupStyle]}>
          <Text style={[styles.popupText, { color: isCorrect ? theme.colors.success : theme.colors.danger }]}>
            {isCorrect ? "✅ Correct!" : "❌ Wrong!"}
          </Text>

          {/* accuracy / peer comparison */}
          {accuracy !== null && (
            <Text style={{ marginTop: 8, color: theme.colors.textSecondary, textAlign: "center" }}>
              {isCorrect
                ? `You’re ahead of ${100 - accuracy}% of players!`
                : `${accuracy}% of players got this right.`}
            </Text>
          )}
        </Animated.View>
      )}

      {/* streak badge */}
      {showStreak && (
        <MotiView
          from={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1.08, opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ type: "spring", damping: 12 }}
          style={styles.streakContainer}
        >
          <LinearGradient colors={getStreakColors(streak)} style={styles.streakBadge}>
            <Text style={styles.streakText}>
              {streak === 3 ? "🔥 3x STREAK BONUS +1!" : streak === 5 ? "💥 5x COMBO +3!" : "⚡ 10x LEGEND +10!"}
            </Text>
          </LinearGradient>
        </MotiView>
      )}
    </View>
  );
}

/* styles (kept same as your theme approach) */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  header: {
    alignItems: "center",
    marginBottom: 10,
  },
  levelText: {
    color: theme.colors.textPrimary,
    fontSize: 16,
    marginBottom: 5,
  },
  progressBar: {
    height: 6,
    width: SCREEN_WIDTH * 0.8,
    backgroundColor: theme.colors.surface,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: theme.colors.primary,
  },
  scoreText: {
    marginTop: 8,
    color: theme.colors.textSecondary,
  },
  scoreGain: {
    color: theme.colors.success,
    fontWeight: "700",
  },
  questionContainer: {
    flex: 1,
    justifyContent: "center",
  },
  questionText: {
    ...theme.typography.title,
    fontSize: 20,
    textAlign: "center",
    marginBottom: theme.spacing.lg,
    color: theme.colors.textPrimary,
  },
  listContainer: {
    paddingBottom: theme.spacing.lg,
  },
  card: {
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    marginBottom: 10,
  },
  cardText: {
    color: theme.colors.textPrimary,
    fontSize: 16,
    fontWeight: "600",
  },
  popupContainer: {
    position: "absolute",
    bottom: 120,
    alignSelf: "center",
    backgroundColor: theme.colors.surface,
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 20,
    elevation: 5,
  },
  popupText: {
    fontSize: 22,
    fontWeight: "700",
  },
  bottomContainer: {
    alignItems: "center",
    width: "100%",
    marginBottom: 40,
  },
  fullButton: {
    width: "100%",
    height: 52,
    borderRadius: 30,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
  },
  fullButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 17,
    textAlign: "center",
    zIndex: 2,
  },
  dualRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    gap: 10,
  },
  dualButton: {
    flex: 1,
    height: 52,
    borderRadius: 30,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
  },
  dualText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
    textAlign: "center",
    zIndex: 2,
  },
  streakContainer: {
    position: "absolute",
    top: 140,
    alignSelf: "center",
    zIndex: 15,
  },
  streakBadge: {
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 30,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 6,
  },
  streakText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
    textShadowColor: "rgba(0,0,0,0.4)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
});

/** helper used inside JSX for streak colors (kept as functions rather than top-level to avoid lint warnings) */
function getStreakColors(streak: number) {
  if (streak >= 10) return ["#a855f7", "#c084fc", "#d8b4fe"];
  if (streak >= 5) return ["#ef4444", "#f87171", "#fca5a5"];
  return ["#f59e0b", "#fbbf24", "#fde68a"];
}
