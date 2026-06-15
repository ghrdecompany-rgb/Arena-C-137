import type { ArenaRepository } from "./types";

export class SupabaseArenaRepository implements ArenaRepository {
  constructor() {
    throw new Error("SupabaseArenaRepository não implementado nesta fase.");
  }
  loadState(): never {
    throw new Error("not implemented");
  }
  saveState(): never {
    throw new Error("not implemented");
  }
  safeLoadState(): never {
    throw new Error("not implemented");
  }
  createRoom(): never {
    throw new Error("not implemented");
  }
  joinRoom(): never {
    throw new Error("not implemented");
  }
  createTeamInRoom(): never {
    throw new Error("not implemented");
  }
  updateTeam(): never {
    throw new Error("not implemented");
  }
  resetRoom(): never {
    throw new Error("not implemented");
  }
  addSimulatedTeams(): never {
    throw new Error("not implemented");
  }
  setTeamStatus(): never {
    throw new Error("not implemented");
  }
  registerGameResult(): never {
    throw new Error("not implemented");
  }
  setSelectedGame(): never {
    throw new Error("not implemented");
  }
  setPreferences(): never {
    throw new Error("not implemented");
  }
  markIntroSeen(): never {
    throw new Error("not implemented");
  }
  resetAll(): never {
    throw new Error("not implemented");
  }
  getCurrentTeam(): never {
    throw new Error("not implemented");
  }
  getCurrentRoom(): never {
    throw new Error("not implemented");
  }
  isHost(): never {
    throw new Error("not implemented");
  }
}
