import { useMemo, useState } from "react";
import { LOGIC_CHALLENGES } from "@/data/logicChallenges";
import { useApp } from "@/context/AppContext";
import { calculateLogicScore } from "@/utils/scoring";
import { playCorrectSound, playWrongSound, fireConfetti, playVictorySound } from "@/lib/feedback";
import { RoundResultModal } from "@/components/RoundResultModal";
import { ScorePop } from "@/components/ScorePop";
import { Check, X, ArrowRight } from "lucide-react";

export function LogicGame({ onFinish }: { onFinish: () => void }) {
  const { currentTeam, registerGameResult, state } = useApp();
  const team = currentTeam!;
  const prefs = state.preferences;

  const pool = useMemo(() => [...LOGIC_CHALLENGES].sort(() => Math.random() - 0.5).slice(0, 5), []);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [lastPoints, setLastPoints] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [showModal, setShowModal] = useState(false);

  const q = pool[idx];

  function answer(i: number) {
    if (picked != null) return;
    setPicked(i);
    if (i === q.correctIndex) {
      const pts = calculateLogicScore(q.difficulty);
      setScore((s) => s + pts);
      setLastPoints(pts);
      setCorrect((c) => c + 1);
      playCorrectSound(prefs.soundEnabled);
    } else {
      setWrong((w) => w + 1);
      playWrongSound(prefs.soundEnabled);
    }
  }

  function next() {
    if (idx + 1 >= pool.length) {
      const result = correct >= 3 ? "win" : "completed";
      registerGameResult(team.id, "logic", "Batalha de Lógica", score, result, { correct, wrong });
      setShowModal(true);
      if (result === "win") {
        playVictorySound(prefs.soundEnabled);
        fireConfetti(prefs.motionEnabled);
      }
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
      setLastPoints(0);
    }
  }

  if (showModal) {
    return (
      <RoundResultModal
        open={showModal}
        title="Batalha encerrada"
        score={score}
        lines={[`Acertos: ${correct}`, `Erros: ${wrong}`, `Desafios: ${pool.length}`]}
        victory={correct >= 3}
        motionEnabled={prefs.motionEnabled}
        onClose={() => setShowModal(false)}
        onContinue={onFinish}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-sm text-muted-foreground">
        Desafio {idx + 1}/{pool.length}
      </div>
      <div className="glass rounded-2xl p-6 space-y-4">
        <div className="flex gap-2 text-xs">
          <span className="px-2 py-0.5 rounded bg-accent/20 text-accent">{q.title}</span>
          <span className="px-2 py-0.5 rounded bg-secondary/60">{q.difficulty}</span>
          <span className="px-2 py-0.5 rounded bg-portal/20 text-portal">
            +{calculateLogicScore(q.difficulty)} pts
          </span>
        </div>
        <h3 className="text-xl font-semibold">{q.question}</h3>

        <div className="grid gap-2">
          {q.options.map((opt, i) => {
            const isCorrect = picked != null && i === q.correctIndex;
            const isWrong = picked === i && i !== q.correctIndex;
            return (
              <button
                key={i}
                disabled={picked != null}
                onClick={() => answer(i)}
                className={`text-left px-4 py-3 rounded-lg border transition flex items-center gap-2 ${
                  isCorrect
                    ? "border-portal bg-portal/20 text-portal"
                    : isWrong
                      ? "border-destructive bg-destructive/20 text-destructive"
                      : "border-border bg-secondary/30 hover:border-portal hover:bg-portal/10"
                }`}
              >
                {isCorrect && <Check size={16} />}
                {isWrong && <X size={16} />}
                {opt}
              </button>
            );
          })}
        </div>

        {picked != null && (
          <div className="animate-score-pop">
            <div
              className={
                picked === q.correctIndex
                  ? "text-portal flex items-center gap-2"
                  : "text-destructive"
              }
            >
              {picked === q.correctIndex ? (
                <>
                  Resposta correta.{" "}
                  <ScorePop value={lastPoints} motionEnabled={prefs.motionEnabled} /> pts.
                </>
              ) : (
                <>Quase. Resposta certa: {q.options[q.correctIndex]}.</>
              )}
            </div>
            <div className="text-xs text-muted-foreground mt-1">{q.explanation}</div>
            <button onClick={next} className="mt-3 btn-portal inline-flex items-center gap-2">
              {idx + 1 >= pool.length ? "Finalizar" : "Próximo"} <ArrowRight size={14} />
            </button>
          </div>
        )}
      </div>
      <div className="text-sm">
        Pontos: <span className="text-portal font-bold">{score}</span>
      </div>
    </div>
  );
}
