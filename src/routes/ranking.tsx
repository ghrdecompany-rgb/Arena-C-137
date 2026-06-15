import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { AppLayout } from "@/components/AppLayout";
import { TeamBadges } from "@/components/TeamBadges";
import { sortTeams, computeRankDelta, pointsToLeader } from "@/utils/ranking";
import { formatRelative } from "@/utils/date";
import { COLORS, SYMBOLS } from "@/utils/mockData";
import { Crown, Edit, Trash2, LogOut, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { toast } from "sonner";
import { editTeamSchema, formatZodError } from "@/lib/validators";
import type { GameType, Team } from "@/types";
import { ARENA_ASSETS } from "@/lib/arena-assets";
import { ArenaAsset } from "@/components/ArenaAsset";

export const Route = createFileRoute("/ranking")({
  head: () => ({ meta: [{ title: "Ranking & Perfil — C-137" }] }),
  component: RankingPage,
});

const FILTERS: { key: GameType | "geral"; label: string }[] = [
  { key: "geral", label: "Geral" },
  { key: "quiz", label: "Quiz" },
  { key: "hangman", label: "Forca" },
  { key: "stop", label: "Stop" },
  { key: "clues", label: "Pistas" },
  { key: "logic", label: "Lógica" },
];

function RankingPage() {
  const { currentRoom, currentTeam, state, updateTeam, reset } = useApp();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("geral");
  const [editing, setEditing] = useState(false);

  if (!currentRoom || !currentTeam) return null;

  const ranking = sortTeams(currentRoom.teams, currentRoom.gameHistory, filter);
  const leader = ranking[0];
  const gap = pointsToLeader(currentTeam, leader);
  const myHistory = currentRoom.gameHistory.filter((h) => h.teamId === currentTeam.id).slice(0, 10);

  return (
    <AppLayout>
      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6">
        <div className="space-y-4">
          <div>
            <h1 className="text-3xl font-bold text-glow flex items-center gap-2">
              <ArenaAsset
                src={ARENA_ASSETS.hero.planet}
                alt="Ranking da dimensão"
                decorative
                className="w-8 h-8 arena-asset"
              />
              <span>Ranking da Dimensão</span>
            </h1>
            <p className="text-muted-foreground text-sm">Classificação atualizada em tempo real.</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`px-3 py-1.5 rounded-lg text-xs transition ${
                  filter === f.key
                    ? "bg-portal/30 text-portal ring-1 ring-portal"
                    : "bg-secondary/60 hover:bg-secondary"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="glass rounded-2xl overflow-hidden">
            {ranking.map((t, i) => {
              const me = t.id === currentTeam.id;
              const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : null;
              const tone =
                i === 0 ? "text-gold" : i === 1 ? "text-silver" : i === 2 ? "text-bronze" : "";
              const delta = computeRankDelta(t.id, i + 1, state.lastRankingPositions);
              return (
                <div
                  key={t.id}
                  className={`flex items-center gap-3 p-3 border-b border-border/30 last:border-0 ${me ? "bg-portal/10" : ""}`}
                >
                  <div className={`w-8 text-center font-bold ${tone}`}>{medal ?? `#${i + 1}`}</div>
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center"
                    style={{ background: t.avatarColor }}
                  >
                    {t.avatarSymbol}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold truncate flex items-center gap-2 flex-wrap">
                      {t.name}
                      <TeamBadges team={t} isMe={me} rank={i + 1} isLeader={i === 0} />
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                      {t.wins} vit · {t.gamesPlayed} jogos · {t.correctAnswers} acertos
                      {t.bestQuizTime != null && ` · melhor tempo ${t.bestQuizTime}s`}
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-2">
                    {delta != null && delta !== 0 && (
                      <span
                        className={`text-xs flex items-center gap-0.5 ${delta > 0 ? "text-portal" : "text-destructive"}`}
                      >
                        {delta > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        {Math.abs(delta)}
                      </span>
                    )}
                    {delta === 0 && state.lastRankingPositions && (
                      <Minus size={12} className="text-muted-foreground" />
                    )}
                    <div>
                      <div className="text-portal font-bold text-lg">
                        {filter === "geral"
                          ? t.points
                          : currentRoom.gameHistory
                              .filter(
                                (h) =>
                                  h.teamId === t.id &&
                                  (filter === "geral" || h.gameType === filter),
                              )
                              .reduce((a, h) => a + h.scoreEarned, 0)}
                      </div>
                      <div className="text-[10px] text-muted-foreground">pontos</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-bold">Perfil da equipe</h2>

          <div className="glass rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-3xl"
                style={{ background: currentTeam.avatarColor }}
              >
                {currentTeam.avatarSymbol}
              </div>
              <div>
                <div className="text-xl font-bold">{currentTeam.name}</div>
                <div className="text-xs text-muted-foreground">
                  {currentTeam.members.join(", ")}
                </div>
                <div className="text-xs text-portal mt-1">Sala {currentRoom.code}</div>
                {gap > 0 && (
                  <div className="text-xs text-muted-foreground mt-1">
                    Faltam <span className="text-portal font-bold">{gap} pts</span> para o líder
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <Stat label="Pontos" value={currentTeam.points} highlight />
              <Stat label="Vitórias" value={currentTeam.wins} />
              <Stat label="Partidas" value={currentTeam.gamesPlayed} />
              <Stat label="Acertos" value={currentTeam.correctAnswers} />
              <Stat label="Erros" value={currentTeam.wrongAnswers} />
              <Stat
                label="Melhor quiz"
                value={currentTeam.bestQuizTime != null ? `${currentTeam.bestQuizTime}s` : "—"}
              />
            </div>

            {currentTeam.favoriteGame && (
              <div className="text-xs text-muted-foreground">
                Jogo favorito: <span className="text-portal">{currentTeam.favoriteGame}</span>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setEditing(true)}
                className="flex items-center gap-1 px-3 py-2 rounded bg-secondary/60 hover:bg-secondary text-sm"
              >
                <Edit size={14} /> Editar equipe
              </button>
              <button
                onClick={() => {
                  if (confirm("Sair da sala? Sua equipe será desconectada.")) {
                    reset();
                    navigate({ to: "/" });
                  }
                }}
                className="flex items-center gap-1 px-3 py-2 rounded bg-secondary/60 hover:bg-secondary text-sm"
              >
                <LogOut size={14} /> Sair da sala
              </button>
              <button
                onClick={() => {
                  if (confirm("Limpar todos os dados?")) {
                    reset();
                    navigate({ to: "/" });
                    toast.success("Dados resetados.");
                  }
                }}
                className="flex items-center gap-1 px-3 py-2 rounded bg-destructive/30 hover:bg-destructive/50 text-sm"
              >
                <Trash2 size={14} /> Limpar dados
              </button>
            </div>
          </div>

          <div className="glass rounded-2xl p-4">
            <h3 className="font-semibold mb-2 text-sm">Histórico recente</h3>
            {myHistory.length === 0 ? (
              <div className="text-xs text-muted-foreground">
                Nenhuma partida jogada ainda. Vá para a Arena!
              </div>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {myHistory.map((h) => (
                  <div
                    key={h.id}
                    className="text-xs flex items-center justify-between border-b border-border/30 pb-2 last:border-0"
                  >
                    <div>
                      <div className="font-semibold">{h.gameName}</div>
                      <div className="text-muted-foreground text-[10px]">
                        {formatRelative(h.createdAt)} · {h.result}
                      </div>
                    </div>
                    <div className="text-portal font-bold">+{h.scoreEarned}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {editing && (
        <EditModal
          team={currentTeam}
          onClose={() => setEditing(false)}
          onSave={(t) => {
            updateTeam(t);
            setEditing(false);
            toast.success("Equipe editada.");
          }}
        />
      )}
    </AppLayout>
  );
}

function Stat({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string | number;
  highlight?: boolean;
}) {
  return (
    <div className="bg-secondary/40 rounded-lg p-2">
      <div className={`font-bold ${highlight ? "text-portal text-lg" : ""}`}>{value}</div>
      <div className="text-[10px] text-muted-foreground">{label}</div>
    </div>
  );
}

function EditModal({
  team,
  onClose,
  onSave,
}: {
  team: Team;
  onClose: () => void;
  onSave: (t: Team) => void;
}) {
  const [name, setName] = useState(team.name);
  const [members, setMembers] = useState(team.members.join(", "));
  const [color, setColor] = useState(team.avatarColor);
  const [symbol, setSymbol] = useState(team.avatarSymbol);

  return (
    <div
      className="fixed inset-0 bg-background/80 backdrop-blur z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="glass rounded-2xl p-6 max-w-md w-full space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-xl font-bold">Editar equipe</h3>
        <label className="block">
          <div className="text-xs text-muted-foreground mb-1">Nome</div>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 rounded bg-input/60 border border-border focus:border-portal focus:outline-none"
          />
        </label>
        <label className="block">
          <div className="text-xs text-muted-foreground mb-1">
            Integrantes (separados por vírgula)
          </div>
          <input
            value={members}
            onChange={(e) => setMembers(e.target.value)}
            className="w-full px-3 py-2 rounded bg-input/60 border border-border focus:border-portal focus:outline-none"
          />
        </label>
        <div>
          <div className="text-xs text-muted-foreground mb-1">Cor</div>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`w-8 h-8 rounded-full border-2 ${color === c ? "border-white" : "border-transparent"}`}
                style={{ background: c }}
              />
            ))}
          </div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground mb-1">Símbolo</div>
          <div className="flex flex-wrap gap-2">
            {SYMBOLS.map((s) => (
              <button
                key={s}
                onClick={() => setSymbol(s)}
                className={`w-9 h-9 rounded-lg text-xl ${symbol === s ? "bg-portal/30 ring-2 ring-portal" : "bg-secondary/40"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <button
            onClick={onClose}
            className="px-3 py-2 rounded bg-secondary/60 hover:bg-secondary text-sm"
          >
            Cancelar
          </button>
          <button
            onClick={() => {
              const parsed = editTeamSchema.safeParse({
                name,
                members,
                avatarColor: color,
                avatarSymbol: symbol,
              });
              if (!parsed.success) {
                toast.error(formatZodError(parsed));
                return;
              }
              onSave({ ...team, ...parsed.data });
            }}
            className="btn-portal text-sm"
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}
