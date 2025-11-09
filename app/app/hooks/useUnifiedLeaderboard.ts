// hooks/useUnifiedLeaderboard.ts
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export type LeaderboardEntry = {
  player_id: string;
  player_name: string;
  score: number;
  streak: number;
  updated_at?: string;
  status: "live" | "completed";
};

export const useUnifiedLeaderboard = () => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);

  const fetchCombined = async () => {
    const [liveRes, finalRes] = await Promise.all([
      supabase.from("leaderboard_live").select("*"),
      supabase.from("leaderboard").select("*"),
    ]);

    const liveData = (liveRes.data || []).map((d: any) => ({ ...d, status: "live" as const }));
    const finalData = (finalRes.data || []).map((d: any) => ({ ...d, status: "completed" as const }));

    // Merge by player_id, prefer completed, else highest score
    const map = new Map<string, LeaderboardEntry>();

    [...liveData, ...finalData].forEach((row: any) => {
      const pid = String(row.player_id);
      const existing = map.get(pid);
      const entry: LeaderboardEntry = {
        player_id: pid,
        player_name: row.player_name || "Anonymous",
        score: row.score || 0,
        streak: row.streak || 0,
        updated_at: row.updated_at,
        status: row.status,
      };

      if (!existing) {
        map.set(pid, entry);
      } else {
        // if existing is live and new is completed -> replace
        if (existing.status === "live" && entry.status === "completed") {
          map.set(pid, entry);
        } else {
          // otherwise keep the one with higher score
          if ((entry.score || 0) > (existing.score || 0)) {
            map.set(pid, entry);
          }
        }
      }
    });

    const combined = Array.from(map.values()).sort((a, b) => b.score - a.score).slice(0, 50);
    setEntries(combined);
  };

  useEffect(() => {
    fetchCombined();

    const channel = supabase
      .channel("leaderboard_live_changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "leaderboard_live" }, fetchCombined)
      .on("postgres_changes", { event: "*", schema: "public", table: "leaderboard" }, fetchCombined)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return entries;
};
