import { useMemo, useRef, useState } from "react";
import { HANGMAN_WORDS } from "@/data/hangmanWords";
import { useApp } from "@/context/AppContext";
import { normalizeText } from "@/utils/normalization";
import { gameAnswerSchema, formatZodError } from "@/lib/validators";
import {
  calculateHangmanLetterScore,
  calculateHangmanWordBonus,
  calculateHangmanVictoryBonus,
  calculateHangmanHintPenalty,
  calculateHangmanWrongGuessPenalty,
} from "@/utils/scoring";
import { playCorrectSound, playWrongSound, fireConfetti, playVictorySound } from "@/lib/feedback";
import { RoundResultModal } from "@/components/RoundResultModal";
import { toast } from "sonner";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const MAX_ATTEMPTS = 6;

export function HangmanGame({ onFinish }: { onFinish: () => void }) {
  const { currentTeam, registerGameResult, state } = useApp();
  const team = currentTeam!;
  const prefs = state.preferences;

  const word = useMemo(() => HANGMAN_WORDS[Math.floor(Math.random() * HANGMAN_WORDS.length)], []);
  const normalized = normalizeText(word.answer).toUpperCase();
  const hintParts = word.hint.split(" ").filter(Boolean);

  const scoreRef = useRef(0);
  const [score, setScore] = useState(0);
  const [used, setUsed] = useState<string[]>([]);
  const [attempts, setAttempts] = useState(MAX_ATTEMPTS);
  const [guess, setGuess] = useState("");
  const [status, setStatus] = useState<"playing" | "won" | "lost">("playing");
  const [msg, setMsg] = useState("");
  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [attemptLog, setAttemptLog] = useState<string[]>([]);
  const [showModal, setShowModal] = useState(false);

  const updateScore = (delta: number) => {
    const next = Math.max(0, scoreRef.current + delta);
    scoreRef.current = next;
    setScore(next);
    return next;
  };

  const masked = normalized
    .split("")
    .map((c) => (c === " " ? " " : used.includes(c) ? c : "_"))
    .join(" ");

  const isWon = (letters: string[]) =>
    normalized.split("").every((c) => c === " " || letters.includes(c));

  function finish(victory: boolean, finalScore: number) {
    setStatus(victory ? "won" : "lost");
    registerGameResult(team.id, "hangman", "Forca Coletiva", finalScore, victory ? "win" : "loss");
    setShowModal(true);
    if (victory) {
      playVictorySound(prefs.soundEnabled);
      fireConfetti(prefs.motionEnabled);
    }
  }

  function tryLetter(l: string) {
    if (used.includes(l) || status !== "playing") return;
    const next = [...used, l];
    setUsed(next);
    setAttemptLog((log) => [...log, `Letra: ${l}`]);

    if (normalized.includes(l)) {
      const occ = normalized.split("").filter((c) => c === l).length;
      const pts = calculateHangmanLetterScore(occ);
      updateScore(pts);
      setMsg(`Letra ${l}: ${occ} ocorrência(s). +${pts} pts.`);
      playCorrectSound(prefs.soundEnabled);
      if (isWon(next)) {
        const final = updateScore(calculateHangmanVictoryBonus());
        finish(true, final);
      }
    } else {
      setMsg(`Letra ${l} não está na palavra.`);
      playWrongSound(prefs.soundEnabled);
      setAttempts((a) => {
        const r = a - 1;
        if (r <= 0) finish(false, scoreRef.current);
        return r;
      });
    }
  }

  function buyHint() {
    if (status !== "playing" || hintsRevealed >= hintParts.length) return;
    updateScore(-calculateHangmanHintPenalty());
    setHintsRevealed((h) => h + 1);
    setMsg(`Dica comprada. -${calculateHangmanHintPenalty()} pts.`);
    setAttemptLog((log) => [...log, `Comprou dica ${hintsRevealed + 1}`]);
  }

  function tryWord() {
    if (!guess.trim() || status !== "playing") return;
    const parsed = gameAnswerSchema.safeParse(guess);
    if (!parsed.success) {
      toast.error(formatZodError(parsed));
      return;
    }
    const norm = normalizeText(parsed.data).toUpperCase().replace(/\s+/g, " ");
    setAttemptLog((log) => [...log, `Palavra: ${parsed.data}`]);

    if (norm === normalized) {
      updateScore(calculateHangmanWordBonus());
      const final = updateScore(calculateHangmanVictoryBonus());
      finish(true, final);
    } else {
      updateScore(-calculateHangmanWrongGuessPenalty());
      setMsg(`Chute errado. -${calculateHangmanWrongGuessPenalty()} pts.`);
      playWrongSound(prefs.soundEnabled);
      setAttempts((a) => {
        const r = a - 1;
        if (r <= 0) finish(false, scoreRef.current);
        return r;
      });
    }
    setGuess("");
  }

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between text-sm flex-wrap gap-2">
          <div>
            <span className="text-muted-foreground">Categoria:</span>{" "}
            <span className="text-portal">{word.category}</span>
          </div>
          <div>
            Tentativas:{" "}
            <span className={attempts <= 2 ? "text-destructive" : "text-portal"}>{attempts}</span>
          </div>
        </div>

        <div className="text-xs text-muted-foreground">
          Dica: {hintParts.slice(0, hintsRevealed).join(" ") || word.hint.split(" ")[0] + "..."}
        </div>

        {status === "playing" && hintsRevealed < hintParts.length && (
          <button
            onClick={buyHint}
            className="text-xs px-3 py-1.5 rounded bg-secondary/60 hover:bg-secondary"
          >
            Comprar dica (-20 pts)
          </button>
        )}

        <div className="text-2xl sm:text-3xl md:text-4xl font-mono tracking-widest text-center py-6 text-portal text-glow break-all">
          {masked}
        </div>

        <div className="text-xs text-center text-muted-foreground">
          Letras usadas: {used.join(" ") || "—"}
        </div>

        {attemptLog.length > 0 && (
          <div className="text-xs text-muted-foreground max-h-20 overflow-y-auto">
            <div className="font-semibold mb-1">Histórico:</div>
            {attemptLog.map((a, i) => (
              <div key={i}>{a}</div>
            ))}
          </div>
        )}

        {status === "playing" && (
          <>
            <div className="grid grid-cols-7 sm:grid-cols-9 md:grid-cols-13 gap-1 max-w-2xl mx-auto">
              {LETTERS.map((l) => (
                <button
                  key={l}
                  onClick={() => tryLetter(l)}
                  disabled={used.includes(l)}
                  className={`aspect-square rounded text-xs sm:text-sm font-bold transition ${
                    used.includes(l)
                      ? normalized.includes(l)
                        ? "bg-portal/30 text-portal"
                        : "bg-destructive/30 text-destructive opacity-50"
                      : "bg-secondary/60 hover:bg-portal/30"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                placeholder="Chutar palavra inteira"
                className="flex-1 px-3 py-2 rounded-lg bg-input/60 border border-border focus:border-portal focus:outline-none"
                onKeyDown={(e) => e.key === "Enter" && tryWord()}
              />
              <button onClick={tryWord} className="btn-portal">
                Chutar
              </button>
            </div>
          </>
        )}

        {msg && <div className="text-sm text-center animate-score-pop">{msg}</div>}
      </div>

      <div className="text-sm">
        Pontos da rodada: <span className="text-portal font-bold">{score}</span>
      </div>

      {status !== "playing" && (
        <RoundResultModal
          open={showModal}
          title={status === "won" ? "Palavra descoberta!" : "Tentativas esgotadas"}
          score={score}
          lines={[`A palavra era: ${word.answer}`, `Tentativas restantes: ${attempts}`]}
          victory={status === "won"}
          motionEnabled={prefs.motionEnabled}
          onClose={() => setShowModal(false)}
          onContinue={onFinish}
        />
      )}
    </div>
  );
}
