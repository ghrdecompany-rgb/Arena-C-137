type Difficulty = "fácil" | "médio" | "difícil";

const DIFFICULTY_MULTIPLIER: Record<Difficulty, number> = {
  fácil: 1,
  médio: 1.2,
  difícil: 1.5,
};

const LOGIC_POINTS: Record<Difficulty, number> = {
  fácil: 80,
  médio: 100,
  difícil: 140,
};

const CLUE_POINTS: Record<number, number> = { 1: 120, 2: 90, 3: 60, 4: 30 };

export function calculateQuizScore(
  timeLeft: number,
  totalTime: number = 20,
  streak: number = 0,
  difficulty: Difficulty = "médio",
): number {
  const base = 100;
  const speedBonus = Math.round((timeLeft / totalTime) * 50);
  const streakBonus = streak >= 3 ? 25 : 0;
  return Math.round((base + speedBonus + streakBonus) * DIFFICULTY_MULTIPLIER[difficulty]);
}

export function calculateStopScore(validCount: number, totalCategories: number): number {
  let base = validCount * 10;
  if (validCount === totalCategories) base += 30;
  return base;
}

export function calculateClueScore(cluesUsed: number, wrongAttempts: number = 0): number {
  const base = CLUE_POINTS[cluesUsed] ?? 0;
  return Math.max(0, base - wrongAttempts * 10);
}

export function calculateLogicScore(difficulty: Difficulty): number {
  return LOGIC_POINTS[difficulty];
}

export function calculateHangmanLetterScore(occurrences: number): number {
  return 10 * occurrences;
}

export function calculateHangmanWordBonus(): number {
  return 100;
}

export function calculateHangmanVictoryBonus(): number {
  return 50;
}

export function calculateHangmanHintPenalty(): number {
  return 20;
}

export function calculateHangmanWrongGuessPenalty(): number {
  return 10;
}
