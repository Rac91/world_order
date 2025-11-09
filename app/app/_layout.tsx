import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { QuizProvider } from "./context/QuizContext";
import { theme } from "./theme";

export default function Layout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <QuizProvider>
        <Stack screenOptions={{ headerShown: false,animation: "slide_from_right", contentStyle: { backgroundColor: theme.colors.background }, }} />
      </QuizProvider>
    </GestureHandlerRootView>
  );
}
