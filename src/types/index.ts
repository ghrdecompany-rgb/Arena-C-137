export type GameType = "quiz" | "hangman" | "stop" | "clues" | "logic";
export type TeamType = "real" | "bot";
export type TeamRole = "host" | "guest";
export type TeamStatus = "waiting" | "ready" | "playing" | "finished";
export type RoomMode = "demo" | "local";

export interface Team {
  id: string;
  name: string;
  members: string[];
  avatarColor: string;
  avatarSymbol: string;
  points: number;
  wins: number;
  gamesPlayed: number;
  correctAnswers: number;
  wrongAnswers: number;
  bestQuizTime: number | null;
  favoriteGame: string | null;
  createdAt: string;
  teamType: TeamType;
  role: TeamRole;
  status: TeamStatus;
}

export interface ActivityItem {
  id: string;
  type: "join" | "game" | "score" | "win" | "system";
  text: string;
  createdAt: string;
}

export interface Room {
  id: string;
  code: string;
  name: string;
  teams: Team[];
  activity: ActivityItem[];
  gameHistory: GameHistoryItem[];
  mode: RoomMode;
  createdAt: string;
}

export interface GameSession {
  id: string;
  type: GameType;
  status: "idle" | "playing" | "finished";
  round: number;
  selectedTeamId: string;
  startedAt: string;
  finishedAt?: string;
  scoreEarned: number;
}

export interface GameHistoryItem {
  id: string;
  teamId: string;
  gameType: GameType;
  gameName: string;
  scoreEarned: number;
  result: "win" | "loss" | "completed";
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  category: string;
  difficulty: "fácil" | "médio" | "difícil";
  explanation?: string;
}

export interface HangmanWord {
  id: string;
  answer: string;
  hint: string;
  category: string;
}

export interface ClueChallenge {
  id: string;
  answer: string;
  topic: string;
  clues: string[];
}

export interface LogicChallenge {
  id: string;
  title: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: "fácil" | "médio" | "difícil";
}

export interface UserPreferences {
  hasSeenIntro: boolean;
  soundEnabled: boolean;
  motionEnabled: boolean;
}

export interface AppState {
  version: 2;
  rooms: Record<string, Room>;
  currentRoomCode: string | null;
  currentTeamId: string | null;
  selectedGame: GameType | null;
  preferences: UserPreferences;
  lastRankingPositions?: Record<string, number>;
}

/** @deprecated v1 shape — used only for migration */
export interface AppStateV1 {
  currentTeam: Team | null;
  currentRoom: Room | null;
  allTeams: Team[];
  gameHistory: GameHistoryItem[];
  selectedGame: GameType | null;
}

export interface CreateTeamInput {
  name: string;
  members: string[];
  avatarColor: string;
  avatarSymbol: string;
}

export interface RegisterGameResultInput {
  teamId: string;
  gameType: GameType;
  gameName: string;
  scoreEarned: number;
  result: "win" | "loss" | "completed";
  extra?: { correct?: number; wrong?: number; quizTime?: number };
}
