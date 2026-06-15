import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/AppContext";

const STEPS = [
  { title: "Crie sua equipe", desc: "Monte seu trio com nome, avatar e integrantes." },
  { title: "Entre no laboratório", desc: "Veja equipes conectadas, atividade e o placar da sala." },
  {
    title: "Escolha um desafio",
    desc: "Quiz, forca, stop, pistas ou lógica — cada rodada vale pontos.",
  },
  { title: "Suba no ranking", desc: "Ganhe pontos, vença rodadas e dispute o topo da dimensão." },
];

export function IntroTutorial() {
  const { state, markIntroSeen } = useApp();
  const [step, setStep] = useState(0);
  const open = !state.preferences.hasSeenIntro && !!state.currentTeamId;

  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent
        className="glass border-portal/30 max-w-md"
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="text-glow">Bem-vindo à C-137 Arena</DialogTitle>
          <DialogDescription>
            Passo {step + 1} de {STEPS.length}
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-2">
          <h3 className="font-bold text-lg text-portal">{STEPS[step].title}</h3>
          <p className="text-sm text-muted-foreground">{STEPS[step].desc}</p>
          <div className="flex gap-1 pt-2">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded ${i <= step ? "bg-portal" : "bg-secondary"}`}
              />
            ))}
          </div>
        </div>
        <DialogFooter className="flex gap-2 sm:justify-between">
          {step > 0 ? (
            <Button variant="secondary" onClick={() => setStep((s) => s - 1)}>
              Voltar
            </Button>
          ) : (
            <div />
          )}
          {step < STEPS.length - 1 ? (
            <Button className="btn-portal" onClick={() => setStep((s) => s + 1)}>
              Próximo
            </Button>
          ) : (
            <Button
              className="btn-portal"
              onClick={() => {
                markIntroSeen();
              }}
            >
              Começar!
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
