// lib/user.ts
import 'react-native-get-random-values'; // ⚠️ this MUST come first
import AsyncStorage from "@react-native-async-storage/async-storage";
import { v4 as uuidv4 } from "uuid";

export const getOrCreateUserId = async (): Promise<string> => {
  try {
    let id = await AsyncStorage.getItem("player_id");
    if (!id) {
      id = uuidv4();
      await AsyncStorage.setItem("player_id", id);
    }
    return id;
  } catch (err) {
    console.error("Failed to get or create user ID:", err);
    return "unknown";
  }
};
