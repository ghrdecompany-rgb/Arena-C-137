import type {
  AppState,
  CreateTeamInput,
  RegisterGameResultInput,
  Room,
  RoomMode,
  Team,
  TeamStatus,
  UserPreferences,
} from "@/types";

export interface ArenaRepository {
  loadState(): AppState;
  saveState(state: AppState): void;
  safeLoadState(): AppState;
  createRoom(code: string, mode: RoomMode): Room;
  joinRoom(code: string, teamInput: CreateTeamInput): { team: Team; room: Room; state: AppState };
  createTeamInRoom(code: string, input: CreateTeamInput): Team;
  updateTeam(team: Team): void;
  resetRoom(code: string): void;
  addSimulatedTeams(code: string, count?: number): void;
  setTeamStatus(teamId: string, status: TeamStatus): void;
  registerGameResult(input: RegisterGameResultInput): void;
  setSelectedGame(game: AppState["selectedGame"]): void;
  setPreferences(prefs: Partial<UserPreferences>): void;
  markIntroSeen(): void;
  resetAll(): AppState;
  getCurrentTeam(): Team | null;
  getCurrentRoom(): Room | null;
  isHost(team: Team | null, room: Room | null): boolean;
}
