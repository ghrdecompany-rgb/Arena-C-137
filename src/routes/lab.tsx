import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useApp } from "@/context/AppContext";
import { AppLayout } from "@/components/AppLayout";
import { TeamBadges } from "@/components/TeamBadges";
import { sortTeams, pointsToLeader } from "@/utils/ranking";
import { formatRelative } from "@/utils/date";
import {
  Users,
  Gamepad2,
  Trophy,
  Sparkles,
  Plus,
  Activity,
  ArrowRight,
  Crown,
  CheckCircle,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { ARENA_ASSETS } from "@/lib/arena-assets";
import { ArenaAsset } from "@/components/ArenaAsset";

export const Route = createFileRoute("/lab")({
  head: () => ({ meta: [{ title: "Laboratório C-137" }] }),
  component: LabPage,
});

function LabPage() {
  const { currentRoom, currentTeam, isHost, addSimulatedTeams, resetRoom, setTeamStatus } =
    useApp();
  const navigate = useNavigate();
  if (!currentRoom || !currentTeam) return null;

  const ranking = sortTeams(currentRoom.teams);
  const top3 = ranking.slice(0, 3);
  const leader = ranking[0];
  const totalGames = currentRoom.gameHistory.length;
  const totalPoints = currentRoom.teams.reduce((a, t) => a + t.points, 0);
  const players = currentRoom.teams.reduce((a, t) => a + t.members.length, 0);
  const gap = pointsToLeader(currentTeam, leader);

  const modeBadge = currentRoom.mode === "demo" ? "Modo demo ativo" : "Sala local";

  function toggleReady() {
    const next = currentTeam.status === "ready" ? "waiting" : "ready";
    setTeamStatus(next);
    toast.success(next === "ready" ? "Equipe marcada como pronta!" : "Status: aguardando.");
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="glass rounded-2xl p-6 flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-portal mb-1">
              <Sparkles size={12} /> {modeBadge}
            </div>
            <h1 className="text-3xl font-bold text-glow">{currentRoom.name}</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Sala <span className="text-portal font-mono">{currentRoom.code}</span> · Atravesse o
              portal e entre na arena.
            </p>
            {gap > 0 && (
              <p className="text-xs text-muted-foreground mt-2">
                Faltam <span className="text-portal font-bold">{gap} pts</span> para alcançar o
                líder ({leader?.name}).
              </p>
            )}
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => navigate({ to: "/arena" })}
              className="btn-portal flex items-center gap-2"
            >
              Ir para Arena <ArrowRight size={16} />
            </button>
            <button
              onClick={toggleReady}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 text-sm ${
                currentTeam.status === "ready"
                  ? "bg-portal/30 text-portal ring-1 ring-portal"
                  : "bg-secondary/60 hover:bg-secondary"
              }`}
            >
              <CheckCircle size={14} />{" "}
              {currentTeam.status === "ready" ? "Pronto!" : "Estamos prontos"}
            </button>
            {isHost && currentRoom.mode === "local" && (
              <button
                onClick={() => {
                  addSimulatedTeams(3);
                  toast.success("Equipes simuladas adicionadas.");
                }}
                className="px-4 py-2 rounded-lg bg-secondary/60 hover:bg-secondary flex items-center gap-2 text-sm"
              >
                <Plus size={14} /> Adicionar equipes simuladas
              </button>
            )}
            {isHost && (
              <button
                onClick={() => {
                  if (confirm("Resetar ranking e histórico desta sala?")) {
                    resetRoom();
                    toast.success("Sala resetada.");
                  }
                }}
                className="px-4 py-2 rounded-lg bg-destructive/20 hover:bg-destructive/30 flex items-center gap-2 text-sm"
              >
                <RotateCcw size={14} /> Resetar sala
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <StatCard
            label="Equipes conectadas"
            value={currentRoom.teams.length}
            icon={
              <ArenaAsset
                src={ARENA_ASSETS.stats.teams}
                alt="Equipes conectadas"
                decorative
                className="w-5 h-5 arena-asset"
              />
            }
          />
          <StatCard
            label="Jogadores"
            value={players}
            icon={
              <ArenaAsset
                src={ARENA_ASSETS.stats.players}
                alt="Jogadores"
                decorative
                className="w-5 h-5 arena-asset"
              />
            }
          />
          <StatCard
            label="Partidas jogadas"
            value={totalGames}
            icon={
              <ArenaAsset
                src={ARENA_ASSETS.stats.matches}
                alt="Partidas jogadas"
                decorative
                className="w-5 h-5 arena-asset"
              />
            }
          />
          <StatCard
            label="Equipe líder"
            value={leader?.name ?? "—"}
            icon={
              <ArenaAsset
                src={ARENA_ASSETS.stats.leader}
                alt="Equipe líder"
                decorative
                className="w-5 h-5 arena-asset"
              />
            }
            small
          />
          <StatCard
            label="Pontos distribuídos"
            value={totalPoints}
            icon={
              <ArenaAsset
                src={ARENA_ASSETS.stats.points}
                alt="Pontos distribuídos"
                decorative
                className="w-5 h-5 arena-asset"
              />
            }
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Users size={18} /> Equipes conectadas
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {currentRoom.teams.map((t) => {
                const rank = ranking.findIndex((r) => r.id === t.id) + 1;
                const isMe = t.id === currentTeam.id;
                return (
                  <div
                    key={t.id}
                    className={`glass rounded-xl p-4 ${isMe ? "ring-2 ring-portal glow-neon" : ""}`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold"
                        style={{ background: t.avatarColor }}
                      >
                        {t.avatarSymbol}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold truncate">{t.name}</div>
                        <div className="text-xs text-muted-foreground truncate">
                          {t.members.join(", ")}
                        </div>
                        <div className="mt-1">
                          <TeamBadges team={t} isMe={isMe} rank={rank} isLeader={rank === 1} />
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                      <div>
                        <div className="text-portal font-bold">{t.points}</div>
                        <div className="text-[10px] text-muted-foreground">pts</div>
                      </div>
                      <div>
                        <div className="font-bold">{t.wins}</div>
                        <div className="text-[10px] text-muted-foreground">vitórias</div>
                      </div>
                      <div>
                        <div className="font-bold">{t.gamesPlayed}</div>
                        <div className="text-[10px] text-muted-foreground">partidas</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold flex items-center gap-2 mb-3">
                <Trophy size={18} /> Top 3 da dimensão
              </h2>
              <div className="space-y-2">
                {top3.map((t, i) => {
                  const colors = ["text-gold", "text-silver", "text-bronze"];
                  const bgs = ["bg-gold/10", "bg-silver/10", "bg-bronze/10"];
                  return (
                    <div
                      key={t.id}
                      className={`glass rounded-lg p-3 flex items-center gap-3 ${bgs[i]}`}
                    >
                      <div className={`text-xl font-bold ${colors[i]} w-6`}>#{i + 1}</div>
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
                        style={{ background: t.avatarColor }}
                      >
                        {t.avatarSymbol}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm truncate">{t.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {t.points} pts · {t.wins} vitórias
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <Link
                to="/ranking"
                className="text-xs text-portal mt-2 inline-flex items-center gap-1 hover:underline"
              >
                Ver ranking completo <ArrowRight size={12} />
              </Link>
            </div>

            <div>
              <h2 className="text-lg font-semibold flex items-center gap-2 mb-3">
                <Activity size={18} /> Atividade recente
              </h2>
              <div className="glass rounded-xl p-3 space-y-2 max-h-80 overflow-y-auto">
                {currentRoom.activity.length === 0 ? (
                  <div className="text-xs text-muted-foreground">Nenhuma atividade ainda.</div>
                ) : (
                  currentRoom.activity.slice(0, 12).map((a) => (
                    <div
                      key={a.id}
                      className="text-xs border-b border-border/30 pb-2 last:border-0"
                    >
                      <div>{a.text}</div>
                      <div className="text-[10px] text-muted-foreground">
                        {formatRelative(a.createdAt)}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function StatCard({
  label,
  value,
  icon,
  small,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  small?: boolean;
}) {
  return (
    <div className="glass rounded-xl p-4">
      <div className="flex items-center justify-between mb-1">
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="text-portal">{icon}</div>
      </div>
      <div className={`font-bold ${small ? "text-base truncate" : "text-2xl text-glow"}`}>
        {value}
      </div>
    </div>
  );
}
