import type { AppState, Team } from "@/types";
import { getArenaRepository } from "@/lib/repository";
import { sortTeams } from "@/utils/ranking";

/** @deprecated use getArenaRepository().safeLoadState() */
export function loadAppState(): AppState {
  return getArenaRepository().safeLoadState();
}

/** @deprecated use getArenaRepository().saveState() */
export function saveAppState(s: AppState) {
  getArenaRepository().saveState(s);
}

/** @deprecated use getArenaRepository().resetAll() */
export function resetAppState(): AppState {
  return getArenaRepository().resetAll();
}

/** @deprecated use sortTeams from ranking.ts */
export function getSortedRanking(teams: Team[]): Team[] {
  return sortTeams(teams);
}

export function safeLoadAppState(): AppState {
  return getArenaRepository().safeLoadState();
}
