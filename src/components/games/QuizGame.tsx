import { useEffect, useMemo, useState } from "react";
import { QUIZ_QUESTIONS } from "@/data/quizQuestions";
import { calculateQuizScore } from "@/utils/scoring";
import { useApp } from "@/context/AppContext";
import { playCorrectSound, playWrongSound, fireConfetti, playVictorySound } from "@/lib/feedback";
import { RoundResultModal } from "@/components/RoundResultModal";
import { ScorePop } from "@/components/ScorePop";
import { ArenaAsset } from "@/components/ArenaAsset";
import { ARENA_ASSETS } from "@/lib/arena-assets";
import { Check, X, ArrowRight } from "lucide-react";

const TOTAL_TIME = 20;
const ROUNDS = 5;

type Difficulty = "fácil" | "médio" | "difícil" | "todas";
type Phase = "setup" | "playing" | "done";

export function QuizGame({ onFinish }: { onFinish: () => void }) {
  const { currentTeam, registerGameResult, state } = useApp();
  const team = currentTeam!;
  const prefs = state.preferences;

  const categories = useMemo(() => [...new Set(QUIZ_QUESTIONS.map((q) => q.category))], []);
  const [phase, setPhase] = useState<Phase>("setup");
  const [category, setCategory] = useState<string>("todas");
  const [difficulty, setDifficulty] = useState<Difficulty>("todas");

  const pool = useMemo(() => {
    let q = [...QUIZ_QUESTIONS];
    if (category !== "todas") q = q.filter((x) => x.category === category);
    if (difficulty !== "todas") q = q.filter((x) => x.difficulty === difficulty);
    return q.sort(() => Math.random() - 0.5).slice(0, ROUNDS);
  }, [category, difficulty, phase]);

  const [idx, setIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [picked, setPicked] = useState<number | null>(null);
  const [roundScore, setRoundScore] = useState(0);
  const [lastPoints, setLastPoints] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestTime, setBestTime] = useState<number>(TOTAL_TIME);
  const [showModal, setShowModal] = useState(false);

  const q = pool[idx];

  useEffect(() => {
    if (phase !== "playing" || picked != null) return;
    if (timeLeft <= 0) {
      setPicked(-1);
      setWrong((w) => w + 1);
      setStreak(0);
      playWrongSound(prefs.soundEnabled);
      return;
    }
    const t = setTimeout(() => setTimeLeft((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, picked, phase, prefs.soundEnabled]);

  function startGame() {
    if (pool.length === 0) return;
    setPhase("playing");
    setIdx(0);
    setTimeLeft(TOTAL_TIME);
    setPicked(null);
    setRoundScore(0);
    setCorrect(0);
    setWrong(0);
    setStreak(0);
  }

  function answer(i: number) {
    if (picked != null || !q) return;
    setPicked(i);
    if (i === q.correctIndex) {
      const newStreak = streak + 1;
      const pts = calculateQuizScore(timeLeft, TOTAL_TIME, newStreak, q.difficulty);
      setRoundScore((s) => s + pts);
      setLastPoints(pts);
      setCorrect((c) => c + 1);
      setStreak(newStreak);
      setBestTime((b) => Math.min(b, TOTAL_TIME - timeLeft));
      playCorrectSound(prefs.soundEnabled);
    } else {
      setWrong((w) => w + 1);
      setStreak(0);
      playWrongSound(prefs.soundEnabled);
    }
  }

  function next() {
    if (idx + 1 >= pool.length) {
      const result = correct >= 3 ? "win" : "completed";
      registerGameResult(team.id, "quiz", "Quiz Relâmpago", roundScore, result, {
        correct,
        wrong,
        quizTime: bestTime,
      });
      setPhase("done");
      setShowModal(true);
      if (result === "win") {
        playVictorySound(prefs.soundEnabled);
        fireConfetti(prefs.motionEnabled);
      }
    } else {
      setIdx((i) => i + 1);
      setTimeLeft(TOTAL_TIME);
      setPicked(null);
      setLastPoints(0);
    }
  }

  if (phase === "setup") {
    return (
      <div className="glass rounded-2xl p-6 space-y-4">
        <h3 className="text-xl font-bold">Configurar rodada</h3>
        <div>
          <div className="text-xs text-muted-foreground mb-1">Categoria</div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-input/60 border border-border"
          >
            <option value="todas">Todas</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <div className="text-xs text-muted-foreground mb-1">Dificuldade</div>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty)}
            className="w-full px-3 py-2 rounded-lg bg-input/60 border border-border"
          >
            <option value="todas">Todas</option>
            <option value="fácil">Fácil</option>
            <option value="médio">Médio</option>
            <option value="difícil">Difícil</option>
          </select>
        </div>
        <button onClick={startGame} className="btn-portal w-full" disabled={pool.length === 0}>
          Iniciar quiz ({Math.min(pool.length, ROUNDS)} perguntas)
        </button>
      </div>
    );
  }

  if (phase === "done") {
    return (
      <RoundResultModal
        open={showModal}
        title="Partida finalizada"
        score={roundScore}
        lines={[
          `Acertos: ${correct} / ${pool.length}`,
          `Erros: ${wrong}`,
          `Melhor tempo: ${bestTime}s`,
          `Maior sequência: ${streak}`,
        ]}
        victory={correct >= 3}
        motionEnabled={prefs.motionEnabled}
        onClose={() => setShowModal(false)}
        onContinue={onFinish}
      />
    );
  }

  if (!q) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Pergunta <span className="text-portal font-bold">{idx + 1}</span>/{pool.length}
          {streak >= 2 && (
            <span className="ml-2 text-portal inline-flex items-center gap-1">
              <ArenaAsset
                src={ARENA_ASSETS.match.streak}
                alt=""
                decorative
                className="w-3.5 h-3.5"
              />
              Sequência {streak}
            </span>
          )}
        </div>
        <div
          className={`flex items-center gap-2 font-mono text-lg ${timeLeft <= 5 ? "text-destructive animate-pulse" : "text-portal"}`}
        >
          <ArenaAsset
            src={ARENA_ASSETS.match.timer}
            alt=""
            decorative
            className="w-4 h-4 opacity-80"
          />
          {timeLeft}s
        </div>
      </div>

      <div className="glass rounded-2xl p-6">
        <div className="flex gap-2 text-xs mb-3">
          <span className="px-2 py-0.5 rounded bg-portal/20 text-portal">{q.category}</span>
          <span className="px-2 py-0.5 rounded bg-secondary/60">{q.difficulty}</span>
        </div>
        <h3 className="text-xl font-semibold mb-5">{q.question}</h3>
        <div className="grid gap-2">
          {q.options.map((opt, i) => {
            const isCorrect = picked != null && i === q.correctIndex;
            const isWrong = picked === i && i !== q.correctIndex;
            return (
              <button
                key={i}
                onClick={() => answer(i)}
                disabled={picked != null}
                className={`text-left px-4 py-3 rounded-lg border transition ${
                  isCorrect
                    ? "border-portal bg-portal/20 text-portal"
                    : isWrong
                      ? "border-destructive bg-destructive/20 text-destructive"
                      : "border-border bg-secondary/30 hover:border-portal hover:bg-portal/10"
                }`}
              >
                <div className="flex items-center gap-2">
                  {isCorrect && <Check size={16} />}
                  {isWrong && <X size={16} />}
                  <span>{opt}</span>
                </div>
              </button>
            );
          })}
        </div>

        {picked != null && (
          <div className="mt-4 animate-score-pop">
            {picked === q.correctIndex ? (
              <div className="text-portal flex items-center gap-2">
                Resposta correta.{" "}
                <ScorePop value={lastPoints} motionEnabled={prefs.motionEnabled} /> pontos
              </div>
            ) : (
              <div className="text-destructive">
                Quase. A resposta correta era: {q.options[q.correctIndex]}.
              </div>
            )}
            {q.explanation && (
              <div className="text-xs text-muted-foreground mt-2">{q.explanation}</div>
            )}
            <button onClick={next} className="mt-3 btn-portal inline-flex items-center gap-2">
              {idx + 1 >= pool.length ? "Finalizar" : "Próxima pergunta"} <ArrowRight size={14} />
            </button>
          </div>
        )}
      </div>

      <div className="text-sm">
        Pontos da rodada: <span className="text-portal font-bold">{roundScore}</span>
      </div>
    </div>
  );
}
