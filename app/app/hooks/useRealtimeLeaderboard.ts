import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export const useRealtimeLeaderboard = () => {
  const [players, setPlayers] = useState([]);

  useEffect(() => {
    // Fetch initial data
    const load = async () => {
      const { data } = await supabase
        .from("leaderboard_live")
        .select("*")
        .order("score", { ascending: false })
        .limit(20);
      setPlayers(data || []);
    };
    load();

    // Subscribe to changes
    const channel = supabase
      .channel("leaderboard_live_changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "leaderboard_live" },
        load
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return players;
};
