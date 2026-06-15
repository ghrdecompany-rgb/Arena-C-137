import type { Team, Room, ActivityItem, GameHistoryItem, GameType } from "@/types";
import { uid } from "./normalization";

const SYMBOLS = ["🧠", "🧪", "⚛️", "🌀", "🚀", "👾", "💻", "⚡"];
const COLORS = [
  "#00ffae",
  "#22d3ee",
  "#a855f7",
  "#f59e0b",
  "#ef4444",
  "#3b82f6",
  "#ec4899",
  "#84cc16",
];

const MOCK = [
  { name: "Portal Brains", members: ["Ana", "Bruno", "Caio"], points: 1280, wins: 6 },
  { name: "Quantum Geeks", members: ["Laura", "João", "Miguel"], points: 1120, wins: 5 },
  { name: "Code Minds", members: ["Pedro", "Nina", "Rafael"], points: 940, wins: 4 },
  { name: "Dark Matter Devs", members: ["Duda", "Felipe", "Bia"], points: 800, wins: 3 },
  { name: "Neural Ninjas", members: ["Lucas", "Marina", "Theo"], points: 620, wins: 2 },
  { name: "Bug Dimension", members: ["Sofia", "Enzo", "Arthur"], points: 480, wins: 2 },
  { name: "Mega Seeds", members: ["Léo", "Maya", "Vitor"], points: 360, wins: 1 },
  { name: "Logic Blasters", members: ["Clara", "Gui", "Helena"], points: 220, wins: 1 },
];

const GAME_TYPES: GameType[] = ["quiz", "hangman", "stop", "clues", "logic"];
const GAME_NAMES: Record<GameType, string> = {
  quiz: "Quiz Relâmpago",
  hangman: "Forca Coletiva",
  stop: "Stop Multiversal",
  clues: "Desafio das Pistas",
  logic: "Batalha de Lógica",
};

export function createMockTeam(i: number, override?: Partial<Team>): Team {
  const m = MOCK[i % MOCK.length];
  return {
    id: uid(),
    name: m.name,
    members: m.members,
    avatarColor: COLORS[i % COLORS.length],
    avatarSymbol: SYMBOLS[i % SYMBOLS.length],
    points: m.points,
    wins: m.wins,
    gamesPlayed: m.wins + Math.floor(Math.random() * 4) + 2,
    correctAnswers: Math.floor(m.points / 80),
    wrongAnswers: Math.floor(Math.random() * 8) + 2,
    bestQuizTime: Math.floor(Math.random() * 12) + 4,
    favoriteGame: GAME_NAMES[GAME_TYPES[i % GAME_TYPES.length]],
    createdAt: new Date(Date.now() - i * 60000).toISOString(),
    teamType: "bot",
    role: "guest",
    status: "waiting",
    ...override,
  };
}

export function createMockTeams(): Team[] {
  return MOCK.map((_, i) => createMockTeam(i));
}

const MOCK_ACTIVITIES = [
  "Portal Brains atravessou o portal e entrou na sala.",
  "Quantum Geeks venceu uma rodada de Quiz Relâmpago.",
  "Code Minds ganhou 80 pontos na Forca Coletiva.",
  "Dark Matter Devs assumiu o top 3 do ranking.",
  "Neural Ninjas abriu uma partida de Batalha de Lógica.",
  "Bug Dimension errou por pouco no Desafio das Pistas.",
];

export function seedDemoGameHistory(teams: Team[]): GameHistoryItem[] {
  const history: GameHistoryItem[] = [];
  for (const team of teams) {
    if (team.teamType !== "bot") continue;
    const gamesCount = Math.min(team.gamesPlayed, 5);
    for (let g = 0; g < gamesCount; g++) {
      const gameType = GAME_TYPES[g % GAME_TYPES.length];
      history.push({
        id: uid(),
        teamId: team.id,
        gameType,
        gameName: GAME_NAMES[gameType],
        scoreEarned: Math.floor(team.points / gamesCount) + g * 10,
        result: g % 3 === 0 ? "win" : "completed",
        createdAt: new Date(Date.now() - (g + 1) * 3600000).toISOString(),
      });
    }
  }
  return history.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function createDemoRoom(): Room {
  const teams = createMockTeams();
  const activity: ActivityItem[] = MOCK_ACTIVITIES.map((text, i) => ({
    id: uid(),
    type: i === 0 ? "join" : i === 3 ? "win" : "game",
    text,
    createdAt: new Date(Date.now() - (i + 1) * 120000).toISOString(),
  }));
  return {
    id: uid(),
    code: "C-137",
    name: "Laboratório C-137",
    teams,
    activity,
    gameHistory: seedDemoGameHistory(teams),
    mode: "demo",
    createdAt: new Date().toISOString(),
  };
}

export function createLocalRoom(code: string): Room {
  return {
    id: uid(),
    code,
    name: `Sala ${code}`,
    teams: [],
    activity: [],
    gameHistory: [],
    mode: "local",
    createdAt: new Date().toISOString(),
  };
}

/** @deprecated use createDemoRoom */
export function createMockRoom(teams: Team[]): Room {
  return {
    id: uid(),
    code: "C-137",
    name: "Laboratório C-137",
    teams,
    activity: [],
    gameHistory: [],
    mode: "demo",
    createdAt: new Date().toISOString(),
  };
}

export { SYMBOLS, COLORS };
