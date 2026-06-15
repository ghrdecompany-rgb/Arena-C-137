import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import type {
  AppState,
  Team,
  GameType,
  CreateTeamInput,
  UserPreferences,
  TeamStatus,
} from "@/types";
import { getArenaRepository } from "@/lib/repository";

interface AppContextValue {
  state: AppState;
  currentTeam: Team | null;
  currentRoom: ReturnType<ReturnType<typeof getArenaRepository>["getCurrentRoom"]>;
  isHost: boolean;
  setState: (s: AppState | ((prev: AppState) => AppState)) => void;
  joinRoom: (code: string, data: CreateTeamInput) => void;
  updateTeam: (t: Team) => void;
  registerGameResult: (
    teamId: string,
    gameType: GameType,
    gameName: string,
    score: number,
    result: "win" | "loss" | "completed",
    extra?: { correct?: number; wrong?: number; quizTime?: number },
  ) => void;
  reset: () => void;
  resetRoom: () => void;
  addSimulatedTeams: (count?: number) => void;
  setTeamStatus: (status: TeamStatus) => void;
  setSelectedGame: (game: GameType | null) => void;
  setPreferences: (prefs: Partial<UserPreferences>) => void;
  markIntroSeen: () => void;
  createRoom: (code: string, mode: "demo" | "local") => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const repo = getArenaRepository();
  const [state, setStateRaw] = useState<AppState>(() => repo.loadState());

  useEffect(() => {
    setStateRaw(repo.safeLoadState());
  }, []);

  const sync = useCallback(() => {
    setStateRaw(repo.loadState());
  }, [repo]);

  const setState: AppContextValue["setState"] = (updater) => {
    const next = typeof updater === "function" ? updater(repo.loadState()) : updater;
    repo.saveState(next);
    setStateRaw(next);
  };

  const currentTeam = repo.getCurrentTeam();
  const currentRoom = repo.getCurrentRoom();
  const isHost = repo.isHost(currentTeam, currentRoom);

  const value: AppContextValue = {
    state,
    currentTeam,
    currentRoom,
    isHost,
    setState,
    joinRoom: (code, data) => {
      repo.joinRoom(code, data);
      sync();
    },
    updateTeam: (t) => {
      repo.updateTeam(t);
      sync();
    },
    registerGameResult: (teamId, gameType, gameName, score, result, extra) => {
      repo.registerGameResult({ teamId, gameType, gameName, scoreEarned: score, result, extra });
      sync();
    },
    reset: () => {
      const fresh = repo.resetAll();
      setStateRaw(fresh);
    },
    resetRoom: () => {
      if (currentRoom) {
        repo.resetRoom(currentRoom.code);
        sync();
      }
    },
    addSimulatedTeams: (count) => {
      if (currentRoom) {
        repo.addSimulatedTeams(currentRoom.code, count);
        sync();
      }
    },
    setTeamStatus: (status) => {
      if (currentTeam) {
        repo.setTeamStatus(currentTeam.id, status);
        sync();
      }
    },
    setSelectedGame: (game) => {
      repo.setSelectedGame(game);
      sync();
    },
    setPreferences: (prefs) => {
      repo.setPreferences(prefs);
      sync();
    },
    markIntroSeen: () => {
      repo.markIntroSeen();
      sync();
    },
    createRoom: (code, mode) => {
      repo.createRoom(code, mode);
      sync();
    },
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
