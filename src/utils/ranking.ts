import type { GameHistoryItem, GameType, Team } from "@/types";

const GAME_NAMES: Record<GameType, string> = {
  quiz: "Quiz Relâmpago",
  hangman: "Forca Coletiva",
  stop: "Stop Multiversal",
  clues: "Desafio das Pistas",
  logic: "Batalha de Lógica",
};

export function sortTeams(
  teams: Team[],
  gameHistory?: GameHistoryItem[],
  filter: GameType | "geral" = "geral",
): Team[] {
  if (filter === "geral") {
    return [...teams].sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.wins !== a.wins) return b.wins - a.wins;
      return b.correctAnswers - a.correctAnswers;
    });
  }

  const map = new Map<string, number>();
  for (const t of teams) map.set(t.id, 0);
  for (const h of gameHistory ?? []) {
    if (h.gameType === filter) map.set(h.teamId, (map.get(h.teamId) ?? 0) + h.scoreEarned);
  }

  return [...teams].sort((a, b) => {
    const diff = (map.get(b.id) ?? 0) - (map.get(a.id) ?? 0);
    if (diff !== 0) return diff;
    if (b.wins !== a.wins) return b.wins - a.wins;
    return b.correctAnswers - a.correctAnswers;
  });
}

export function computeFavoriteGame(history: GameHistoryItem[], teamId: string): string | null {
  const counts = new Map<GameType, { count: number; latest: string }>();
  for (const h of history) {
    if (h.teamId !== teamId) continue;
    const prev = counts.get(h.gameType);
    if (!prev) {
      counts.set(h.gameType, { count: 1, latest: h.createdAt });
    } else {
      counts.set(h.gameType, {
        count: prev.count + 1,
        latest: h.createdAt > prev.latest ? h.createdAt : prev.latest,
      });
    }
  }
  let best: { type: GameType; count: number; latest: string } | null = null;
  for (const [type, data] of counts) {
    if (
      !best ||
      data.count > best.count ||
      (data.count === best.count && data.latest > best.latest)
    ) {
      best = { type, ...data };
    }
  }
  return best ? GAME_NAMES[best.type] : null;
}

export function computeRankDelta(
  teamId: string,
  currentPos: number,
  lastPositions?: Record<string, number>,
): number | null {
  if (!lastPositions || lastPositions[teamId] == null) return null;
  return lastPositions[teamId] - currentPos;
}

export function pointsToLeader(team: Team, leader: Team | undefined): number {
  if (!leader || leader.id === team.id) return 0;
  return Math.max(0, leader.points - team.points);
}

export function buildRankingPositions(teams: Team[]): Record<string, number> {
  const sorted = sortTeams(teams);
  const map: Record<string, number> = {};
  sorted.forEach((t, i) => {
    map[t.id] = i + 1;
  });
  return map;
}

/** @deprecated use sortTeams */
export function getSortedRanking(teams: Team[]): Team[] {
  return sortTeams(teams);
}
