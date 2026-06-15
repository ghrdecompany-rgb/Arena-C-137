import { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { normalizeText } from "@/utils/normalization";
import { calculateStopScore } from "@/utils/scoring";
import { stopAnswerSchema, formatZodError } from "@/lib/validators";
import { playVictorySound, fireConfetti } from "@/lib/feedback";
import { RoundResultModal } from "@/components/RoundResultModal";
import { ArenaAsset } from "@/components/ArenaAsset";
import { ARENA_ASSETS } from "@/lib/arena-assets";
import { toast } from "sonner";

const CATEGORIES = ["Nome", "Cidade", "Objeto", "Tecnologia", "Profissão", "Matéria escolar"];
const LETTERS = "ABCDEFGHIJLMNOPRSTUV".split("");

export function StopGame({ onFinish }: { onFinish: () => void }) {
  const { currentTeam, registerGameResult, state } = useApp();
  const team = currentTeam!;
  const prefs = state.preferences;

  const [letter, setLetter] = useState<string>(
    () => LETTERS[Math.floor(Math.random() * LETTERS.length)],
  );
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(60);
  const [done, setDone] = useState(false);
  const [results, setResults] = useState<{
    valid: boolean[];
    score: number;
    perCategory: number[];
  } | null>(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (done) return;
    if (timeLeft <= 0) {
      finish();
      return;
    }
    const t = setTimeout(() => setTimeLeft((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, done]);

  function validateAnswers(): { valid: boolean[]; perCategory: number[] } {
    const normalizedAnswers = CATEGORIES.map((c) => normalizeText(answers[c] || ""));
    const seen = new Set<string>();

    const valid = CATEGORIES.map((c, i) => {
      const v = (answers[c] || "").trim();
      if (!v) return false;
      const schema = stopAnswerSchema(letter);
      const parsed = schema.safeParse(v);
      if (!parsed.success) return false;
      const norm = normalizedAnswers[i];
      if (seen.has(norm)) return false;
      seen.add(norm);
      return true;
    });

    const perCategory = valid.map((v) => (v ? 10 : 0));
    return { valid, perCategory };
  }

  function finish() {
    const { valid, perCategory } = validateAnswers();
    const invalidFields = CATEGORIES.filter((c, i) => {
      const v = (answers[c] || "").trim();
      if (!v) return false;
      const schema = stopAnswerSchema(letter);
      return !schema.safeParse(v).success;
    });
    if (invalidFields.length > 0) {
      toast.error("Verifique as respostas inválidas antes de finalizar.");
    }

    const score = calculateStopScore(valid.filter(Boolean).length, CATEGORIES.length);
    setResults({ valid, score, perCategory });
    setDone(true);
    setShowModal(true);
    registerGameResult(
      team.id,
      "stop",
      "Stop Multiversal",
      score,
      valid.every(Boolean) ? "win" : "completed",
    );
    if (valid.every(Boolean)) {
      playVictorySound(prefs.soundEnabled);
      fireConfetti(prefs.motionEnabled);
    }
  }

  function reshuffle() {
    setLetter(LETTERS[Math.floor(Math.random() * LETTERS.length)]);
    setAnswers({});
    setTimeLeft(60);
    setDone(false);
    setResults(null);
    setShowModal(false);
  }

  function fieldError(category: string): string | null {
    const v = (answers[category] || "").trim();
    if (!v) return null;
    const r = stopAnswerSchema(letter).safeParse(v);
    if (!r.success) return formatZodError(r);
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-muted-foreground">Letra sorteada</div>
            <div className="text-6xl font-bold text-portal text-glow">{letter}</div>
          </div>
          <div
            className={`flex items-center gap-2 text-2xl font-mono ${timeLeft <= 10 ? "text-destructive animate-pulse" : "text-portal"}`}
          >
            <ArenaAsset
              src={ARENA_ASSETS.match.timer}
              alt=""
              decorative
              className="w-5 h-5 opacity-80"
            />
            {timeLeft}s
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          {CATEGORIES.map((c, i) => {
            const err = fieldError(c);
            return (
              <label key={c} className="block">
                <div className="text-xs text-muted-foreground mb-1">{c}</div>
                <input
                  disabled={done}
                  value={answers[c] || ""}
                  onChange={(e) => setAnswers({ ...answers, [c]: e.target.value })}
                  placeholder={`Algo com ${letter}...`}
                  className={`w-full px-3 py-2 rounded-lg bg-input/60 border focus:outline-none ${
                    results
                      ? results.valid[i]
                        ? "border-portal bg-portal/10 text-portal"
                        : "border-destructive bg-destructive/10 text-destructive"
                      : err
                        ? "border-destructive"
                        : "border-border focus:border-portal"
                  }`}
                />
                {err && !done && <div className="text-[10px] text-destructive mt-0.5">{err}</div>}
                {results && (
                  <div className="text-[10px] text-portal mt-0.5">
                    +{results.perCategory[i]} pts
                  </div>
                )}
              </label>
            );
          })}
        </div>

        {!done ? (
          <button onClick={finish} className="btn-portal w-full text-lg font-bold">
            STOP! Finalizar rodada
          </button>
        ) : (
          <div className="text-center space-y-3">
            <button
              onClick={reshuffle}
              className="px-4 py-2 rounded bg-secondary/60 hover:bg-secondary"
            >
              Sortear nova letra
            </button>
          </div>
        )}
      </div>

      {done && results && (
        <RoundResultModal
          open={showModal}
          title="Stop finalizado!"
          score={results.score}
          lines={[
            `${results.valid.filter(Boolean).length} de ${CATEGORIES.length} válidas`,
            `Máximo possível: 90 pts`,
          ]}
          victory={results.valid.every(Boolean)}
          motionEnabled={prefs.motionEnabled}
          onClose={() => setShowModal(false)}
          onContinue={onFinish}
        />
      )}
    </div>
  );
}
