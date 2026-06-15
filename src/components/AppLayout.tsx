import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { useApp } from "@/context/AppContext";
import {
  Beaker,
  Swords,
  Trophy,
  Zap,
  LogOut,
  Copy,
  Volume2,
  VolumeX,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ARENA_ASSETS } from "@/lib/arena-assets";
import { ArenaAsset } from "@/components/ArenaAsset";

export function AppLayout({ children }: { children: ReactNode }) {
  const { currentTeam, currentRoom, state, reset, setPreferences } = useApp();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (r) => r.location.pathname });

  useEffect(() => {
    if (!currentTeam && pathname !== "/") {
      navigate({ to: "/" });
    }
  }, [currentTeam, pathname, navigate]);

  if (!currentTeam && pathname !== "/") return null;

  const links = [
    { to: "/lab", label: "Laboratório", icon: Beaker },
    { to: "/arena", label: "Arena", icon: Swords },
    { to: "/ranking", label: "Ranking", icon: Trophy },
  ];

  const modeLabel = currentRoom?.mode === "demo" ? "Modo demo ativo" : "Sala local";

  return (
    <div className="min-h-screen flex flex-col">
      <header className="glass sticky top-0 z-40 border-b border-border/60">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
          <Link to="/lab" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-portal to-neon animate-portal flex items-center justify-center glow-portal">
              <ArenaAsset
                src={ARENA_ASSETS.brand.signature}
                alt=""
                decorative
                className="w-6 h-6"
              />
            </div>
            <div>
              <div className="font-bold text-glow leading-none">C-137 Arena</div>
              <div className="text-xs text-muted-foreground">Desafios Multiversais</div>
            </div>
          </Link>

          <nav className="flex items-center gap-1">
            {links.map((l) => {
              const active = pathname.startsWith(l.to);
              return (
                <Link
                  key={l.to}
                  to={l.to}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                    active ? "bg-portal/20 text-portal glow-neon" : "hover:bg-secondary/50"
                  }`}
                >
                  <l.icon size={16} />
                  <span className="hidden sm:inline">{l.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="hidden lg:flex items-center gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <Switch
                  id="sound"
                  checked={state.preferences.soundEnabled}
                  onCheckedChange={(v) => setPreferences({ soundEnabled: v })}
                />
                <Label
                  htmlFor="sound"
                  className="text-muted-foreground cursor-pointer flex items-center gap-1"
                >
                  {state.preferences.soundEnabled ? <Volume2 size={12} /> : <VolumeX size={12} />}{" "}
                  Som
                </Label>
              </div>
              <div className="flex items-center gap-1.5">
                <Switch
                  id="motion"
                  checked={state.preferences.motionEnabled}
                  onCheckedChange={(v) => setPreferences({ motionEnabled: v })}
                />
                <Label
                  htmlFor="motion"
                  className="text-muted-foreground cursor-pointer flex items-center gap-1"
                >
                  <Sparkles size={12} /> Animações
                </Label>
              </div>
            </div>

            {currentRoom && (
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(currentRoom.code);
                  toast.success("Código copiado.");
                }}
                className="hidden md:flex items-center gap-1 text-xs px-2 py-1 rounded bg-secondary/60 hover:bg-secondary"
                title="Copiar código da sala"
              >
                <Copy size={12} /> {currentRoom.code}
              </button>
            )}
            {currentTeam && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg glass">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold"
                  style={{ background: currentTeam.avatarColor }}
                >
                  {currentTeam.avatarSymbol}
                </div>
                <div className="text-sm">
                  <div className="font-semibold leading-none">{currentTeam.name}</div>
                  <div className="text-xs text-portal flex items-center gap-1">
                    <Zap size={10} /> {currentTeam.points} pts
                  </div>
                </div>
              </div>
            )}
            <button
              onClick={() => {
                if (confirm("Sair e limpar dados locais?")) {
                  reset();
                  navigate({ to: "/" });
                  toast.success("Dados resetados.");
                }
              }}
              className="p-2 rounded hover:bg-destructive/20 text-muted-foreground hover:text-destructive"
              title="Sair"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-6">{children}</main>

      <footer className="text-center text-xs text-muted-foreground py-4 border-t border-border/30">
        C-137 Arena · {modeLabel} · Dados salvos localmente
      </footer>
    </div>
  );
}
