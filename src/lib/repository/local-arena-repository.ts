import type {
  AppState,
  AppStateV1,
  CreateTeamInput,
  RegisterGameResultInput,
  Room,
  RoomMode,
  Team,
  TeamStatus,
  UserPreferences,
} from "@/types";
import { appStateSchema, normalizeRoomCode } from "@/lib/validators";
import { buildRankingPositions, computeFavoriteGame } from "@/utils/ranking";
import { uid } from "@/utils/normalization";
import { createDemoRoom, createLocalRoom, createMockTeam } from "@/utils/mockData";
import type { ArenaRepository } from "./types";

export const STORAGE_KEY_V2 = "c137-arena-state-v2";
const STORAGE_KEY_V1 = "c137-arena-state-v1";

function defaultPreferences(): UserPreferences {
  return { hasSeenIntro: false, soundEnabled: true, motionEnabled: true };
}

function defaultState(): AppState {
  const demoRoom = createDemoRoom();
  return {
    version: 2,
    rooms: { [demoRoom.code]: demoRoom },
    currentRoomCode: null,
    currentTeamId: null,
    selectedGame: null,
    preferences: defaultPreferences(),
  };
}

function ensureTeamDefaults(team: Partial<Team> & { id: string; name: string }): Team {
  return {
    members: [],
    avatarColor: "#00ffae",
    avatarSymbol: "🌀",
    points: 0,
    wins: 0,
    gamesPlayed: 0,
    correctAnswers: 0,
    wrongAnswers: 0,
    bestQuizTime: null,
    favoriteGame: null,
    createdAt: new Date().toISOString(),
    teamType: "real",
    role: "guest",
    status: "waiting",
    ...team,
  } as Team;
}

function migrateV1(raw: AppStateV1): AppState {
  const room = raw.currentRoom;
  const code = room?.code ?? "C-137";
  const teams = (room?.teams ?? raw.allTeams ?? []).map((t) =>
    ensureTeamDefaults({
      ...t,
      teamType: t.teamType ?? "bot",
      role: t.role ?? "guest",
      status: t.status ?? "waiting",
    }),
  );
  const migratedRoom: Room = {
    id: room?.id ?? uid(),
    code,
    name: room?.name ?? `Sala ${code}`,
    teams,
    activity: room?.activity ?? [],
    gameHistory: raw.gameHistory ?? [],
    mode: code === "C-137" ? "demo" : "local",
    createdAt: room?.createdAt ?? new Date().toISOString(),
  };
  if (raw.currentTeam) {
    const ct = ensureTeamDefaults({
      ...raw.currentTeam,
      teamType: raw.currentTeam.teamType ?? "real",
      role: raw.currentTeam.role ?? "host",
      status: raw.currentTeam.status ?? "waiting",
    });
    const idx = migratedRoom.teams.findIndex((t) => t.id === ct.id);
    if (idx >= 0) migratedRoom.teams[idx] = ct;
    else migratedRoom.teams = [ct, ...migratedRoom.teams];
  }
  return {
    version: 2,
    rooms: { [code]: migratedRoom },
    currentRoomCode: raw.currentTeam ? code : null,
    currentTeamId: raw.currentTeam?.id ?? null,
    selectedGame: raw.selectedGame,
    preferences: defaultPreferences(),
  };
}

function parseAndValidate(raw: unknown): AppState | null {
  const parsed = appStateSchema.safeParse(raw);
  if (!parsed.success) return null;
  const state = parsed.data as AppState;
  for (const code of Object.keys(state.rooms)) {
    const room = state.rooms[code];
    room.gameHistory = room.gameHistory ?? [];
    room.mode = room.mode ?? (code === "C-137" ? "demo" : "local");
    room.teams = room.teams.map((t) => ensureTeamDefaults(t));
  }
  return state;
}

export class LocalArenaRepository implements ArenaRepository {
  private state: AppState;

  constructor() {
    this.state = this.safeLoadState();
  }

  safeLoadState(): AppState {
    if (typeof window === "undefined") return defaultState();
    try {
      const rawV2 = localStorage.getItem(STORAGE_KEY_V2);
      if (rawV2) {
        const validated = parseAndValidate(JSON.parse(rawV2));
        if (validated) return validated;
      }
      const rawV1 = localStorage.getItem(STORAGE_KEY_V1);
      if (rawV1) {
        const migrated = migrateV1(JSON.parse(rawV1) as AppStateV1);
        this.saveStateDirect(migrated);
        localStorage.removeItem(STORAGE_KEY_V1);
        return migrated;
      }
      const fresh = defaultState();
      this.saveStateDirect(fresh);
      return fresh;
    } catch {
      const fresh = defaultState();
      this.saveStateDirect(fresh);
      return fresh;
    }
  }

  loadState(): AppState {
    if (typeof window !== "undefined") {
      const raw = localStorage.getItem(STORAGE_KEY_V2);
      if (raw) {
        try {
          const validated = parseAndValidate(JSON.parse(raw));
          if (validated) this.state = validated;
        } catch {
          // keep in-memory state
        }
      }
    }
    return this.state;
  }

  private saveStateDirect(s: AppState) {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(s));
  }

  saveState(state: AppState) {
    this.state = state;
    this.saveStateDirect(state);
  }

  private patch(updater: (s: AppState) => AppState) {
    this.saveState(updater(this.state));
  }

  private getRoom(code: string): Room | undefined {
    const normalized = normalizeRoomCode(code);
    return this.state.rooms[normalized];
  }

  private updateRoom(code: string, room: Room) {
    const normalized = normalizeRoomCode(code);
    this.patch((s) => ({
      ...s,
      rooms: { ...s.rooms, [normalized]: room },
    }));
  }

  getCurrentTeam(): Team | null {
    if (!this.state.currentTeamId || !this.state.currentRoomCode) return null;
    const room = this.getRoom(this.state.currentRoomCode);
    return room?.teams.find((t) => t.id === this.state.currentTeamId) ?? null;
  }

  getCurrentRoom(): Room | null {
    if (!this.state.currentRoomCode) return null;
    return this.getRoom(this.state.currentRoomCode) ?? null;
  }

  isHost(team: Team | null, room: Room | null): boolean {
    if (!team || !room) return false;
    if (room.mode === "demo" && team.teamType === "real") return true;
    return team.role === "host";
  }

  createRoom(code: string, mode: RoomMode): Room {
    const normalized = normalizeRoomCode(code);
    const existing = this.getRoom(normalized);
    if (existing) return existing;
    const room =
      mode === "demo" && normalized === "C-137" ? createDemoRoom() : createLocalRoom(normalized);
    this.patch((s) => ({
      ...s,
      rooms: { ...s.rooms, [normalized]: room },
    }));
    return room;
  }

  joinRoom(code: string, teamInput: CreateTeamInput): { team: Team; room: Room; state: AppState } {
    const normalized = normalizeRoomCode(code);
    let room = this.getRoom(normalized);
    if (!room) {
      const mode: RoomMode = normalized === "C-137" ? "demo" : "local";
      room = this.createRoom(normalized, mode);
    }
    const hasRealHost = room.teams.some((t) => t.teamType === "real" && t.role === "host");
    const team = ensureTeamDefaults({
      ...teamInput,
      id: uid(),
      teamType: "real",
      role: hasRealHost ? "guest" : "host",
      status: "waiting",
    });
    const newRoom: Room = {
      ...room,
      teams: [team, ...room.teams],
      activity: [
        {
          id: uid(),
          type: "join",
          text: `${team.name} atravessou o portal e entrou na sala.`,
          createdAt: new Date().toISOString(),
        },
        ...room.activity,
      ].slice(0, 50),
    };
    this.patch((s) => ({
      ...s,
      rooms: { ...s.rooms, [normalized]: newRoom },
      currentRoomCode: normalized,
      currentTeamId: team.id,
    }));
    return { team, room: newRoom, state: this.state };
  }

  createTeamInRoom(code: string, input: CreateTeamInput): Team {
    return this.joinRoom(code, input).team;
  }

  updateTeam(team: Team) {
    const room = this.getCurrentRoom();
    if (!room) return;
    const replace = (t: Team) => (t.id === team.id ? team : t);
    this.updateRoom(room.code, { ...room, teams: room.teams.map(replace) });
  }

  resetRoom(code: string) {
    const normalized = normalizeRoomCode(code);
    const room = this.getRoom(normalized);
    if (!room) return;
    const resetTeams = room.teams
      .filter((t) => t.teamType === "real")
      .map((t) => ({
        ...t,
        points: 0,
        wins: 0,
        gamesPlayed: 0,
        correctAnswers: 0,
        wrongAnswers: 0,
        bestQuizTime: null,
        favoriteGame: null,
        status: "waiting" as TeamStatus,
      }));
    this.updateRoom(normalized, {
      ...room,
      teams: resetTeams,
      gameHistory: [],
      activity: [
        {
          id: uid(),
          type: "system",
          text: "O host resetou o ranking da sala.",
          createdAt: new Date().toISOString(),
        },
      ],
    });
    this.patch((s) => ({ ...s, lastRankingPositions: {} }));
  }

  addSimulatedTeams(code: string, count = 3) {
    const normalized = normalizeRoomCode(code);
    const room = this.getRoom(normalized);
    if (!room) return;
    const startIdx = room.teams.length;
    const newBots = Array.from({ length: count }, (_, i) =>
      createMockTeam(startIdx + i, { teamType: "bot", role: "guest", status: "waiting" }),
    );
    const activity = newBots.map((t) => ({
      id: uid(),
      type: "join" as const,
      text: `${t.name} (simulado) entrou na sala.`,
      createdAt: new Date().toISOString(),
    }));
    this.updateRoom(normalized, {
      ...room,
      teams: [...room.teams, ...newBots],
      activity: [...activity, ...room.activity].slice(0, 50),
    });
  }

  setTeamStatus(teamId: string, status: TeamStatus) {
    const room = this.getCurrentRoom();
    if (!room) return;
    const teams = room.teams.map((t) => (t.id === teamId ? { ...t, status } : t));
    this.updateRoom(room.code, { ...room, teams });
  }

  registerGameResult(input: RegisterGameResultInput) {
    const room = this.getCurrentRoom();
    if (!room) return;
    const team = room.teams.find((t) => t.id === input.teamId);
    if (!team) return;

    const historyItem = {
      id: uid(),
      teamId: input.teamId,
      gameType: input.gameType,
      gameName: input.gameName,
      scoreEarned: input.scoreEarned,
      result: input.result,
      createdAt: new Date().toISOString(),
    };

    const newHistory = [historyItem, ...room.gameHistory].slice(0, 100);
    const updated: Team = {
      ...team,
      points: team.points + input.scoreEarned,
      wins: team.wins + (input.result === "win" ? 1 : 0),
      gamesPlayed: team.gamesPlayed + 1,
      correctAnswers: team.correctAnswers + (input.extra?.correct ?? 0),
      wrongAnswers: team.wrongAnswers + (input.extra?.wrong ?? 0),
      bestQuizTime:
        input.extra?.quizTime != null
          ? team.bestQuizTime == null
            ? input.extra.quizTime
            : Math.min(team.bestQuizTime, input.extra.quizTime)
          : team.bestQuizTime,
      favoriteGame: computeFavoriteGame(newHistory, input.teamId),
      status: "finished",
    };

    const teams = room.teams.map((t) => (t.id === updated.id ? updated : t));
    const activity = [
      {
        id: uid(),
        type: (input.result === "win" ? "win" : "score") as "win" | "score",
        text: `${team.name} ${input.result === "win" ? "venceu" : "completou"} ${input.gameName} (+${input.scoreEarned} pts).`,
        createdAt: new Date().toISOString(),
      },
      ...room.activity,
    ].slice(0, 50);

    const newRoom = { ...room, teams, gameHistory: newHistory, activity };
    const lastRankingPositions = buildRankingPositions(teams);

    this.patch((s) => ({
      ...s,
      rooms: { ...s.rooms, [room.code]: newRoom },
      lastRankingPositions,
    }));
  }

  setSelectedGame(game: AppState["selectedGame"]) {
    this.patch((s) => ({ ...s, selectedGame: game }));
    const team = this.getCurrentTeam();
    if (team && game) this.setTeamStatus(team.id, "playing");
  }

  setPreferences(prefs: Partial<UserPreferences>) {
    this.patch((s) => ({
      ...s,
      preferences: { ...s.preferences, ...prefs },
    }));
  }

  markIntroSeen() {
    this.setPreferences({ hasSeenIntro: true });
  }

  resetAll(): AppState {
    const fresh = defaultState();
    this.saveState(fresh);
    return fresh;
  }
}

let instance: LocalArenaRepository | null = null;

export function getArenaRepository(): LocalArenaRepository {
  if (!instance) instance = new LocalArenaRepository();
  return instance;
}

export function resetArenaRepository() {
  instance = null;
}
