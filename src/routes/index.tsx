import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { SYMBOLS, COLORS } from "@/utils/mockData";
import { Sparkles, Users, Trophy, Zap, FlaskConical, Plus, LogIn } from "lucide-react";
import { toast } from "sonner";
import { createTeamSchema, roomCodeSchema, formatZodError } from "@/lib/validators";
import { ARENA_ASSETS } from "@/lib/arena-assets";
import { ArenaAsset } from "@/components/ArenaAsset";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "C-137 Arena — Entre no Portal" },
      {
        name: "description",
        content: "Monte sua equipe, atravesse o portal e prove quem tem o maior QI da turma.",
      },
      { property: "og:title", content: "C-137 Arena" },
      { property: "og:description", content: "Arena web de desafios para equipes." },
    ],
  }),
  component: EntradaPage,
});

type EntryMode = "demo" | "create" | "join";

function EntradaPage() {
  const { currentTeam, joinRoom, createRoom } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState<EntryMode>("demo");
  const [name, setName] = useState("");
  const [m1, setM1] = useState("");
  const [m2, setM2] = useState("");
  const [m3, setM3] = useState("");
  const [code, setCode] = useState("C-137");
  const [color, setColor] = useState(COLORS[0]);
  const [symbol, setSymbol] = useState(SYMBOLS[0]);

  useEffect(() => {
    if (currentTeam) navigate({ to: "/lab" });
  }, [currentTeam, navigate]);

  function handleFill() {
    setName("Portal Crew");
    setM1("Você");
    setM2("Amigo 1");
    setM3("Amigo 2");
    setCode(mode === "demo" ? "C-137" : "ADS-2026");
  }

  function getRoomCode(): string {
    if (mode === "demo") return "C-137";
    const r = roomCodeSchema.safeParse(code);
    if (!r.success) {
      toast.error(formatZodError(r));
      return "";
    }
    return r.data;
  }

  function handleSubmit() {
    const members = [m1, m2, m3].map((s) => s.trim()).filter(Boolean);
    const parsed = createTeamSchema.safeParse({
      name,
      members,
      avatarColor: color,
      avatarSymbol: symbol,
    });
    if (!parsed.success) {
      toast.error(formatZodError(parsed));
      return;
    }

    const roomCode = getRoomCode();
    if (!roomCode) return;

    if (mode === "demo") {
      createRoom("C-137", "demo");
    } else if (mode === "create") {
      createRoom(roomCode, "local");
    }

    joinRoom(roomCode, parsed.data);
    toast.success(`Portal aberto. Sua equipe entrou na sala ${roomCode}.`);
    navigate({ to: "/lab" });
  }

  function enterDemo() {
    setMode("demo");
    setCode("C-137");
    handleFill();
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="max-w-6xl w-full grid lg:grid-cols-2 gap-10 items-center">
        <div className="space-y-6">
          <div className="relative">
            <div className="absolute -top-10 -right-6 opacity-70 hidden md:block pointer-events-none">
              <ArenaAsset
                src={ARENA_ASSETS.hero.portal}
                alt="Portal dimensional"
                decorative
                className="w-48 h-48 arena-asset-hero animate-arena-float"
                framed
              />
            </div>

            <div className="absolute -bottom-10 -left-4 opacity-50 hidden md:block pointer-events-none">
              <ArenaAsset
                src={ARENA_ASSETS.hero.planet}
                alt="Planeta no multiverso"
                decorative
                className="w-28 h-28 arena-asset animate-arena-float"
                framed
              />
            </div>

            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-portal to-neon animate-portal flex items-center justify-center glow-portal">
                <ArenaAsset
                  src={ARENA_ASSETS.brand.signature}
                  alt=""
                  decorative
                  className="w-9 h-9"
                />
              </div>
              <div>
                <h1 className="text-4xl md:text-5xl font-bold text-glow tracking-tight">
                  C-137 Arena
                </h1>
                <p className="text-sm text-muted-foreground uppercase tracking-widest">
                  Desafios Multiversais
                </p>
              </div>
            </div>

            <p className="text-xl md:text-2xl font-semibold leading-snug">
              Monte sua equipe, atravesse o portal e prove quem tem o maior{" "}
              <span className="text-portal text-glow">QI</span> da turma.
            </p>
            <p className="text-muted-foreground">
              Entre no laboratório, monte sua equipe e dispute desafios de inteligência contra a
              turma.
            </p>

            <div className="grid sm:grid-cols-3 gap-3">
              <FeatureCard
                icon={
                  <ArenaAsset
                    src={ARENA_ASSETS.features.teams}
                    alt="Equipes"
                    decorative
                    className="w-6 h-6 arena-asset"
                  />
                }
                title="Equipes de até 3"
                desc="Monte seu trio e dispute contra outras equipes."
              />
              <FeatureCard
                icon={
                  <ArenaAsset
                    src={ARENA_ASSETS.features.games}
                    alt="Jogos"
                    decorative
                    className="w-6 h-6 arena-asset"
                  />
                }
                title="Jogos rápidos"
                desc="Quiz, forca, stop, pistas e lógica em rodadas curtas."
              />
              <FeatureCard
                icon={
                  <ArenaAsset
                    src={ARENA_ASSETS.features.ranking}
                    alt="Ranking"
                    decorative
                    className="w-6 h-6 arena-asset"
                  />
                }
                title="Ranking da dimensão"
                desc="Ganhe pontos e suba no placar da sala."
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setMode("demo");
                setCode("C-137");
              }}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition ${mode === "demo" ? "bg-portal/30 text-portal ring-1 ring-portal" : "bg-secondary/60 hover:bg-secondary"}`}
            >
              <FlaskConical size={14} /> Modo demo C-137
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("create");
                setCode("");
              }}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition ${mode === "create" ? "bg-portal/30 text-portal ring-1 ring-portal" : "bg-secondary/60 hover:bg-secondary"}`}
            >
              <Plus size={14} /> Criar sala
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("join");
                setCode("");
              }}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition ${mode === "join" ? "bg-portal/30 text-portal ring-1 ring-portal" : "bg-secondary/60 hover:bg-secondary"}`}
            >
              <LogIn size={14} /> Entrar com código
            </button>
          </div>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="glass rounded-2xl p-6 md:p-8 space-y-4 glow-portal"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {mode === "demo"
                  ? "Entrar no demo"
                  : mode === "create"
                    ? "Criar sala"
                    : "Entrar na sala"}
              </h2>
              <button
                type="button"
                onClick={handleFill}
                className="text-xs px-2 py-1 rounded bg-secondary/60 hover:bg-secondary"
              >
                Preencher exemplo
              </button>
            </div>

            {mode === "demo" && (
              <div className="text-xs text-portal flex items-center gap-2 p-2 rounded bg-portal/10">
                <span className="w-2 h-2 rounded-full bg-portal animate-pulse" /> Modo demo com
                equipes simuladas
              </div>
            )}
            {mode !== "demo" && (
              <div className="text-xs text-muted-foreground p-2 rounded bg-secondary/40">
                Sala local — começa sem bots. Você pode adicionar simulados depois.
              </div>
            )}

            <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/40">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center text-2xl font-bold"
                style={{ background: color }}
              >
                {symbol}
              </div>
              <div className="text-sm">
                <div className="font-semibold">{name || "Sua equipe"}</div>
                <div className="text-muted-foreground text-xs">Prévia do avatar</div>
              </div>
            </div>

            <Input
              label="Nome da equipe"
              value={name}
              onChange={setName}
              placeholder="Ex: Portal Brains"
            />
            <Input
              label="Integrante 1 *"
              id="member-1"
              value={m1}
              onChange={setM1}
              placeholder="Nome"
            />
            <Input label="Integrante 2 (opcional)" value={m2} onChange={setM2} placeholder="Nome" />
            <Input label="Integrante 3 (opcional)" value={m3} onChange={setM3} placeholder="Nome" />

            {mode !== "demo" && (
              <div className="flex gap-2">
                <Input
                  className="flex-1"
                  label="Código da sala"
                  value={code}
                  onChange={setCode}
                  placeholder="Ex: ADS-2026"
                />
              </div>
            )}
            {mode === "demo" && (
              <div className="text-sm text-muted-foreground">
                Sala: <span className="text-portal font-mono font-bold">C-137</span>
              </div>
            )}

            <div>
              <div className="text-xs text-muted-foreground mb-1">Cor</div>
              <div className="flex flex-wrap gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`w-8 h-8 rounded-full border-2 transition-transform ${color === c ? "border-white scale-110" : "border-transparent"}`}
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
                    type="button"
                    onClick={() => setSymbol(s)}
                    className={`w-9 h-9 rounded-lg text-xl flex items-center justify-center transition ${symbol === s ? "bg-portal/30 ring-2 ring-portal" : "bg-secondary/40 hover:bg-secondary"}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              className="w-full btn-portal hover:[--tw:1] active:scale-[0.98] flex items-center justify-center gap-2 text-base"
            >
              <Zap size={18} /> Criar equipe e entrar no portal
            </button>

            {mode === "demo" && (
              <button
                type="button"
                onClick={enterDemo}
                className="w-full text-xs text-portal hover:underline"
              >
                Atalho: preencher e entrar no demo C-137
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="glass rounded-xl p-4 space-y-2">
      <div className="text-portal">{icon}</div>
      <div className="font-semibold text-sm">{title}</div>
      <div className="text-xs text-muted-foreground">{desc}</div>
    </div>
  );
}

function Input({
  label,
  id,
  value,
  onChange,
  placeholder,
  className = "",
}: {
  label: string;
  id?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <label className={`block ${className}`} htmlFor={id}>
      <div className="text-xs text-muted-foreground mb-1">{label}</div>
      <input
        id={id}
        aria-label={label.replace(/\s*\*$/, "")}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 rounded-lg bg-input/60 border border-border focus:border-portal focus:outline-none focus:ring-2 focus:ring-portal/30 transition"
      />
    </label>
  );
}
