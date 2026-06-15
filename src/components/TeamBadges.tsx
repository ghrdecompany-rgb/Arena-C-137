import { Badge } from "@/components/ui/badge";
import type { Team } from "@/types";

interface TeamBadgesProps {
  team: Team;
  isMe?: boolean;
  rank?: number;
  isLeader?: boolean;
}

const STATUS_LABELS: Record<Team["status"], string> = {
  waiting: "Aguardando",
  ready: "Pronto",
  playing: "Jogando",
  finished: "Finalizou",
};

export function TeamBadges({ team, isMe, rank, isLeader }: TeamBadgesProps) {
  return (
    <div className="flex flex-wrap gap-1">
      {isMe && (
        <Badge className="text-[10px] bg-portal/30 text-portal border-portal/50">Sua equipe</Badge>
      )}
      {team.teamType === "bot" && (
        <Badge variant="secondary" className="text-[10px]">
          Simulado
        </Badge>
      )}
      {team.role === "host" && (
        <Badge className="text-[10px] bg-gold/20 text-gold border-gold/40">Host</Badge>
      )}
      {isLeader && <Badge className="text-[10px] bg-gold/20 text-gold border-gold/40">Líder</Badge>}
      {rank != null && rank <= 3 && !isLeader && (
        <Badge
          className={`text-[10px] ${rank === 1 ? "bg-gold/20 text-gold" : rank === 2 ? "bg-silver/20 text-silver" : "bg-bronze/20 text-bronze"}`}
        >
          Top {rank}
        </Badge>
      )}
      <Badge variant="outline" className="text-[10px] text-muted-foreground">
        {STATUS_LABELS[team.status]}
      </Badge>
    </div>
  );
}
