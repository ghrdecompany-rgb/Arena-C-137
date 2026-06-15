import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useApp } from "@/context/AppContext";
import { AppLayout } from "@/components/AppLayout";
import { Brain, Skull, Zap, Search, Cpu, ArrowRight } from "lucide-react";
import type { GameType } from "@/types";
import { ARENA_ASSETS } from "@/lib/arena-assets";
import { ArenaAsset } from "@/components/ArenaAsset";

export const Route = createFileRoute("/arena")({
  head: () => ({ meta: [{ title: "Arena de Desafios — C-137" }] }),
  component: ArenaPage,
});

const GAMES: Array<{
  type: GameType;
  name: string;
  desc: string;
  skill: string;
  ideal: string;
  time: string;
  difficulty: string;
  icon: React.ReactNode;
  assetSrc: string;
  assetAlt: string;
  color: string;
}> = [
  {
    type: "quiz",
    name: "Quiz Relâmpago",
    desc: "Responda perguntas de múltipla escolha. Quanto mais rápido acertar, mais pontos.",
    skill: "Conhecimento + velocidade",
    ideal: "2 a 10 equipes",
    time: "~2 min",
    difficulty: "Média",
    icon: <Brain size={18} />,
    assetSrc: ARENA_ASSETS.games.quiz,
    assetAlt: "Ícone do quiz",
    color: "from-portal to-neon",
  },
  {
    type: "hangman",
    name: "Forca Coletiva",
    desc: "Descubra a palavra secreta antes que as tentativas acabem.",
    skill: "Vocabulário + dedução",
    ideal: "2 a 8 equipes",
    time: "~3 min",
    difficulty: "Média",
    icon: <Skull size={18} />,
    assetSrc: ARENA_ASSETS.games.hangman,
    assetAlt: "Ícone da forca",
    color: "from-accent to-portal",
  },
  {
    type: "stop",
    name: "Stop Multiversal",
    desc: "Sorteie uma letra, preencha categorias e marque pontos por respostas válidas.",
    skill: "Agilidade + repertório",
    ideal: "2 a 10 equipes",
    time: "~2 min",
    difficulty: "Fácil",
    icon: <Zap size={18} />,
    assetSrc: ARENA_ASSETS.games.stop,
    assetAlt: "Ícone do stop",
    color: "from-gold to-portal",
  },
  {
    type: "clues",
    name: "Desafio das Pistas",
    desc: "Descubra a resposta com o menor número de pistas possível.",
    skill: "Dedução + conhecimento",
    ideal: "2 a 10 equipes",
    time: "~2 min",
    difficulty: "Média",
    icon: <Search size={18} />,
    assetSrc: ARENA_ASSETS.games.clues,
    assetAlt: "Ícone do desafio das pistas",
    color: "from-neon to-accent",
  },
  {
    type: "logic",
    name: "Batalha de Lógica",
    desc: "Resolva enigmas, sequências e problemas de raciocínio rápido.",
    skill: "Lógica + interpretação",
    ideal: "2 a 10 equipes",
    time: "~2 min",
    difficulty: "Difícil",
    icon: <Cpu size={18} />,
    assetSrc: ARENA_ASSETS.games.logic,
    assetAlt: "Ícone da lógica",
    color: "from-portal to-gold",
  },
];

function ArenaPage() {
  const { setSelectedGame } = useApp();
  const navigate = useNavigate();

  function openGame(type: GameType) {
    setSelectedGame(type);
    navigate({ to: "/match" });
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-glow">Arena de Desafios</h1>
          <p className="text-muted-foreground">
            Escolha um jogo. Toda rodada vale pontos para sua equipe.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {GAMES.map((g) => (
            <button
              key={g.type}
              onClick={() => openGame(g.type)}
              className="glass rounded-2xl p-5 text-left transition-all hover:scale-[1.02] hover:glow-neon group"
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <div
                  className={`w-16 h-16 rounded-xl bg-gradient-to-br ${g.color} flex items-center justify-center text-background group-hover:animate-portal ring-1 ring-portal/20`}
                >
                  <ArenaAsset
                    src={g.assetSrc}
                    alt={g.assetAlt}
                    decorative
                    className="w-10 h-10 arena-asset"
                    framed={false}
                  />
                </div>
                <div className="text-xs text-muted-foreground flex items-center gap-1 rounded bg-secondary/40 px-2 py-1">
                  {g.icon} <span>{g.skill}</span>
                </div>
              </div>
              <h3 className="text-xl font-bold mb-1">{g.name}</h3>
              <p className="text-sm text-muted-foreground mb-3">{g.desc}</p>
              <div className="flex flex-wrap gap-1.5 mb-3">
                <Badge>{g.skill}</Badge>
                <Badge>{g.difficulty}</Badge>
                <Badge>{g.time}</Badge>
                <Badge>{g.ideal}</Badge>
              </div>
              <div className="text-portal text-sm font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
                Abrir portal do jogo <ArrowRight size={14} />
              </div>
            </button>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[10px] px-2 py-0.5 rounded bg-secondary/60 text-muted-foreground">
      {children}
    </span>
  );
}
