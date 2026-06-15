import { useMemo, useState } from "react";
import { CLUE_CHALLENGES } from "@/data/clueChallenges";
import { useApp } from "@/context/AppContext";
import { normalizeText } from "@/utils/normalization";
import { calculateClueScore } from "@/utils/scoring";
import { gameAnswerSchema, formatZodError } from "@/lib/validators";
import { playCorrectSound, playWrongSound, fireConfetti, playVictorySound } from "@/lib/feedback";
import { RoundResultModal } from "@/components/RoundResultModal";
import { toast } from "sonner";

const MAX_ATTEMPTS = 3;

export function ClueGame({ onFinish }: { onFinish: () => void }) {
  const { currentTeam, registerGameResult, state } = useApp();
  const team = currentTeam!;
  const prefs = state.preferences;

  const challenge = useMemo(
    () => CLUE_CHALLENGES[Math.floor(Math.random() * CLUE_CHALLENGES.length)],
    [],
  );
  const [revealed, setRevealed] = useState(1);
  const [guess, setGuess] = useState("");
  const [done, setDone] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [guessHistory, setGuessHistory] = useState<string[]>([]);
  const [result, setResult] = useState<{ correct: boolean; score: number } | null>(null);
  const [showModal, setShowModal] = useState(false);

  function submit() {
    if (!guess.trim() || done) return;
    const parsed = gameAnswerSchema.safeParse(guess);
    if (!parsed.success) {
      toast.error(formatZodError(parsed));
      return;
    }

    const ok = normalizeText(parsed.data) === normalizeText(challenge.answer);
    setGuessHistory((h) => [...h, parsed.data]);

    if (ok) {
      const score = calculateClueScore(revealed, wrongAttempts);
      setResult({ correct: true, score });
      setDone(true);
      setShowModal(true);
      registerGameResult(team.id, "clues", "Desafio das Pistas", score, "win");
      playCorrectSound(prefs.soundEnabled);
      playVictorySound(prefs.soundEnabled);
      fireConfetti(prefs.motionEnabled);
    } else {
      const nextWrong = wrongAttempts + 1;
      setWrongAttempts(nextWrong);
      playWrongSound(prefs.soundEnabled);
      if (nextWrong >= MAX_ATTEMPTS) {
        setResult({ correct: false, score: 0 });
        setDone(true);
        setShowModal(true);
        registerGameResult(team.id, "clues", "Desafio das Pistas", 0, "loss");
      } else {
        toast.error(`Chute errado. Tentativas restantes: ${MAX_ATTEMPTS - nextWrong}`);
      }
    }
    setGuess("");
  }

  const previewScore = done && result ? result.score : calculateClueScore(revealed, wrongAttempts);

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between text-sm flex-wrap gap-2">
          <span className="text-muted-foreground">
            Tema: <span className="text-portal">{challenge.topic}</span>
          </span>
          <span className="text-xs text-muted-foreground">
            Pistas: {revealed}/4 · Erros: {wrongAttempts}/{MAX_ATTEMPTS}
          </span>
        </div>

        <div className="space-y-2">
          {challenge.clues.slice(0, revealed).map((c, i) => (
            <div
              key={i}
              className="p-3 rounded-lg bg-secondary/40 border-l-4 border-portal animate-score-pop"
            >
              <span className="text-xs text-portal font-bold">Pista {i + 1}:</span> {c}
            </div>
          ))}
        </div>

        {!done && revealed < 4 && (
          <button
            onClick={() => setRevealed((r) => r + 1)}
            className="text-sm px-3 py-2 rounded bg-secondary/60 hover:bg-secondary"
          >
            Revelar próxima pista
          </button>
        )}

        {guessHistory.length > 0 && (
          <div className="text-xs text-muted-foreground">
            <div className="font-semibold">Chutes anteriores:</div>
            {guessHistory.map((g, i) => (
              <div key={i}>• {g}</div>
            ))}
          </div>
        )}

        {!done && (
          <div className="flex gap-2">
            <input
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              placeholder="Sua resposta"
              className="flex-1 px-3 py-2 rounded-lg bg-input/60 border border-border focus:border-portal focus:outline-none"
              onKeyDown={(e) => e.key === "Enter" && submit()}
            />
            <button onClick={submit} className="btn-portal">
              Responder
            </button>
          </div>
        )}

        <div className="text-xs text-muted-foreground">
          Pontuação estimada: <span className="text-portal">{previewScore} pts</span> (cada erro:
          -10)
        </div>
      </div>

      {done && result && (
        <RoundResultModal
          open={showModal}
          title={result.correct ? "Resposta correta!" : "Tentativas esgotadas"}
          score={result.score}
          lines={[
            result.correct
              ? "O multiverso respeita sua equipe."
              : `A resposta correta era: ${challenge.answer}`,
            `Resolvido com ${revealed} pista(s) e ${wrongAttempts} erro(s)`,
          ]}
          victory={result.correct}
          motionEnabled={prefs.motionEnabled}
          onClose={() => setShowModal(false)}
          onContinue={onFinish}
        />
      )}
    </div>
  );
}
