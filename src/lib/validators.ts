import { z } from "zod";

const noHtml = (val: string) => !/[<>]/.test(val);

export const roomCodeSchema = z
  .string()
  .trim()
  .transform((s) => s.toUpperCase().replace(/\s+/g, ""))
  .pipe(
    z
      .string()
      .min(3, "Código da sala muito curto.")
      .max(12, "Código da sala muito longo.")
      .regex(/^[A-Z0-9-]+$/, "Código da sala inválido. Use letras, números e hífen."),
  );

export const teamNameSchema = z
  .string()
  .trim()
  .min(2, "Nome da equipe muito curto.")
  .max(30, "Nome da equipe muito longo.")
  .refine(noHtml, "Nome da equipe contém caracteres inválidos.");

export const memberNameSchema = z
  .string()
  .trim()
  .min(2, "Nome do integrante muito curto.")
  .max(24, "Nome do integrante muito longo.")
  .refine(noHtml, "Nome do integrante contém caracteres inválidos.");

export const createTeamSchema = z.object({
  name: teamNameSchema,
  members: z
    .array(memberNameSchema)
    .min(1, "Adicione pelo menos um integrante.")
    .max(3, "Máximo de 3 integrantes."),
  avatarColor: z.string().min(1),
  avatarSymbol: z.string().min(1),
});

export const editTeamSchema = z.object({
  name: teamNameSchema,
  members: z
    .string()
    .transform((s) =>
      s
        .split(",")
        .map((m) => m.trim())
        .filter(Boolean),
    )
    .pipe(
      z
        .array(memberNameSchema)
        .min(1, "Adicione pelo menos um integrante.")
        .max(3, "Máximo de 3 integrantes."),
    ),
  avatarColor: z.string().min(1),
  avatarSymbol: z.string().min(1),
});

export const gameAnswerSchema = z
  .string()
  .trim()
  .min(1, "Digite uma resposta.")
  .max(60, "Resposta muito longa.");

export function stopAnswerSchema(letter: string) {
  return z
    .string()
    .trim()
    .max(60, "Resposta muito longa.")
    .superRefine((val, ctx) => {
      if (!val) return;
      if (/\d/.test(val)) {
        ctx.addIssue({ code: "custom", message: "Respostas do Stop não podem conter números." });
        return;
      }
      if (val.length < 2) {
        ctx.addIssue({ code: "custom", message: "Resposta precisa ter pelo menos 2 letras." });
        return;
      }
      const first = val
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .charAt(0)
        .toUpperCase();
      if (first !== letter.toUpperCase()) {
        ctx.addIssue({
          code: "custom",
          message: "A resposta precisa começar com a letra sorteada.",
        });
      }
    });
}

export function formatZodError(result: z.SafeParseError<unknown>): string {
  return result.error.issues[0]?.message ?? "Dados inválidos.";
}

const teamSchema = z.object({
  id: z.string(),
  name: z.string(),
  members: z.array(z.string()),
  avatarColor: z.string(),
  avatarSymbol: z.string(),
  points: z.number(),
  wins: z.number(),
  gamesPlayed: z.number(),
  correctAnswers: z.number(),
  wrongAnswers: z.number(),
  bestQuizTime: z.number().nullable(),
  favoriteGame: z.string().nullable(),
  createdAt: z.string(),
  teamType: z.enum(["real", "bot"]).optional().default("real"),
  role: z.enum(["host", "guest"]).optional().default("guest"),
  status: z.enum(["waiting", "ready", "playing", "finished"]).optional().default("waiting"),
});

const roomSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  teams: z.array(teamSchema),
  activity: z.array(
    z.object({
      id: z.string(),
      type: z.enum(["join", "game", "score", "win", "system"]),
      text: z.string(),
      createdAt: z.string(),
    }),
  ),
  gameHistory: z
    .array(
      z.object({
        id: z.string(),
        teamId: z.string(),
        gameType: z.enum(["quiz", "hangman", "stop", "clues", "logic"]),
        gameName: z.string(),
        scoreEarned: z.number(),
        result: z.enum(["win", "loss", "completed"]),
        createdAt: z.string(),
      }),
    )
    .optional()
    .default([]),
  mode: z.enum(["demo", "local"]).optional().default("local"),
  createdAt: z.string(),
});

export const appStateSchema = z.object({
  version: z.literal(2),
  rooms: z.record(z.string(), roomSchema),
  currentRoomCode: z.string().nullable(),
  currentTeamId: z.string().nullable(),
  selectedGame: z.enum(["quiz", "hangman", "stop", "clues", "logic"]).nullable(),
  preferences: z
    .object({
      hasSeenIntro: z.boolean(),
      soundEnabled: z.boolean(),
      motionEnabled: z.boolean(),
    })
    .optional()
    .default({ hasSeenIntro: false, soundEnabled: true, motionEnabled: true }),
  lastRankingPositions: z.record(z.string(), z.number()).optional(),
});

export function normalizeRoomCode(code: string): string {
  const r = roomCodeSchema.safeParse(code);
  return r.success ? r.data : code.trim().toUpperCase().replace(/\s+/g, "");
}
