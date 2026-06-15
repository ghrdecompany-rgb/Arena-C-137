import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useApp } from "@/context/AppContext";
import { AppLayout } from "@/components/AppLayout";
import { QuizGame } from "@/components/games/QuizGame";
import { HangmanGame } from "@/components/games/HangmanGame";
import { StopGame } from "@/components/games/StopGame";
import { ClueGame } from "@/components/games/ClueGame";
import { LogicGame } from "@/components/games/LogicGame";
import { sortTeams } from "@/utils/ranking";
import { ArrowLeft, Trophy } from "lucide-react";

export const Route = createFileRoute("/match")({
  head: () => ({ meta: [{ title: "Partida ao vivo — C-137" }] }),
  component: MatchPage,
});

const NAMES: Record<string, string> = {
  quiz: "Quiz Relâmpago",
  hangman: "Forca Coletiva",
  stop: "Stop Multiversal",
  clues: "Desafio das Pistas",
  logic: "Batalha de Lógica",
};

function MatchPage() {
  const { state, currentTeam, currentRoom } = useApp();
  const navigate = useNavigate();
  const game = state.selectedGame;

  if (!game || !currentRoom || !currentTeam) {
    return (
      <AppLayout>
        <div className="glass rounded-xl p-8 text-center">
          <p className="mb-4">Nenhum jogo selecionado.</p>
          <button onClick={() => navigate({ to: "/arena" })} className="btn-portal">
            Ir para Arena
          </button>
        </div>
      </AppLayout>
    );
  }

  const ranking = sortTeams(currentRoom.teams);

  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <div className="text-xs text-muted-foreground">
              Sala {currentRoom.code} · Rodada ao vivo
            </div>
            <h1 className="text-2xl font-bold text-glow">{NAMES[game]}</h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => navigate({ to: "/arena" })}
              className="px-3 py-2 rounded bg-secondary/60 hover:bg-secondary text-sm flex items-center gap-2"
            >
              <ArrowLeft size={14} /> Voltar para Arena
            </button>
            <button
              onClick={() => navigate({ to: "/ranking" })}
              className="px-3 py-2 rounded bg-secondary/60 hover:bg-secondary text-sm flex items-center gap-2"
            >
              <Trophy size={14} /> Ver ranking
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_280px] gap-4">
          <div>
            {game === "quiz" && <QuizGame onFinish={() => navigate({ to: "/ranking" })} />}
            {game === "hangman" && <HangmanGame onFinish={() => navigate({ to: "/ranking" })} />}
            {game === "stop" && <StopGame onFinish={() => navigate({ to: "/ranking" })} />}
            {game === "clues" && <ClueGame onFinish={() => navigate({ to: "/ranking" })} />}
            {game === "logic" && <LogicGame onFinish={() => navigate({ to: "/ranking" })} />}
          </div>

          <aside className="glass rounded-2xl p-4">
            <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">
              Placar ao vivo
            </div>
            <div className="space-y-2 max-h-[60vh] overflow-y-auto">
              {ranking.slice(0, 8).map((t, i) => {
                const me = t.id === currentTeam.id;
                return (
                  <div
                    key={t.id}
                    className={`p-2 rounded-lg flex items-center gap-2 ${me ? "bg-portal/20 ring-1 ring-portal" : "bg-secondary/30"}`}
                  >
                    <div className="text-xs font-bold w-5 text-muted-foreground">#{i + 1}</div>
                    <div
                      className="w-7 h-7 rounded-full text-sm flex items-center justify-center"
                      style={{ background: t.avatarColor }}
                    >
                      {t.avatarSymbol}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold truncate">{t.name}</div>
                      <div className="text-[10px] text-portal">{t.points} pts</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    </AppLayout>
  );
}
