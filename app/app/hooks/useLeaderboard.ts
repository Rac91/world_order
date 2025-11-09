// hooks/useLeaderboard.ts
import { supabase } from "../lib/supabase";
import { getOrCreateUserId } from "../lib/user";

export const useLeaderboard = () => {
  // 🔹 Realtime / in-progress leaderboard updates
  const updateLiveScore = async (score: number, streak: number, playerName = "Anonymous") => {
    const playerId = await getOrCreateUserId();
    const { error } = await supabase
      .from("leaderboard_live")
      .upsert(
        [{ player_id: playerId, player_name: playerName, score, streak, updated_at: new Date() }],
        { onConflict: "player_id" }
      );
    if (error) console.error("updateLiveScore error:", error);
  };

  // 🔹 Archive score when game ends
  const saveGlobalScore = async (score: number, streak: number, playerName = "Anonymous") => {
    const playerId = await getOrCreateUserId();
    const { error } = await supabase
      .from("leaderboard")
      .upsert(
        [{ player_id: playerId, player_name: playerName, score, streak, updated_at: new Date() }],
        { onConflict: "player_id" } 
      );
    if (error) console.error("saveGlobalScore error:", error);
  };

  // 🔹 Track question accuracy
  const updateQuestionStat = async (questionId: string, isCorrect: boolean) => {
    const playerId = await getOrCreateUserId();
    const { error } = await supabase.rpc("record_user_answer", {
      qid: questionId,
      pid: playerId,
      is_correct: isCorrect,
    });
    if (error) console.error("updateQuestionStat error:", error);
  };

  // 🔹 Get question accuracy (percentage)
  const getQuestionAccuracy = async (questionId: string) => {
    const { data, error } = await supabase
      .from("question_user_stats")
      .select("is_correct")
      .eq("question_id", questionId);

    if (error || !data) return null;
    const total = data.length;
    const correct = data.filter((d) => d.is_correct).length;
    return total ? Math.round((correct / total) * 100) : 0;
  };

  // 🔹 Fetch global leaderboard
  const getGlobalLeaderboard = async () => {
    const { data, error } = await supabase
      .from("leaderboard")
      .select("*")
      .order("score", { ascending: false })
      .limit(20);

    if (error) console.error("getGlobalLeaderboard error:", error);
    return data || [];
  };

  return {
    updateLiveScore,
    saveGlobalScore,
    updateQuestionStat,
    getQuestionAccuracy,
    getGlobalLeaderboard,
  };
};
