/** SVGs em public/assets/icons — mapeamento visual do C-137 Arena */

export const ARENA_ASSETS = {
  brand: {
    signature: "/assets/brand/portal-signature.svg",
  },
  match: {
    timer: "/assets/icons/match-timer.svg",
    streak: "/assets/icons/match-streak.svg",
  },
  hero: {
    portal: "/assets/icons/portal-galaxy.svg",
    planet: "/assets/icons/planet-space.svg",
    dimension: "/assets/icons/dimension-portal.svg",
  },
  lab: {
    header: "/assets/icons/lab-bacteria.svg",
    scientist: "/assets/icons/scientist.svg",
  },
  features: {
    teams: "/assets/icons/teams-group.svg",
    games: "/assets/icons/portal-galaxy.svg",
    ranking: "/assets/icons/planet-space.svg",
  },
  stats: {
    teams: "/assets/icons/teams-group.svg",
    players: "/assets/icons/scientist.svg",
    matches: "/assets/icons/signal-alien.svg",
    leader: "/assets/icons/planet-space.svg",
    points: "/assets/icons/dna-logic.svg",
  },
  games: {
    quiz: "/assets/icons/scientist.svg",
    hangman: "/assets/icons/enigma-alien.svg",
    stop: "/assets/icons/globe-multiverse.svg",
    clues: "/assets/icons/clue-radar.svg",
    logic: "/assets/icons/dna-logic.svg",
  },
} as const;

export type GameAssetKey = keyof typeof ARENA_ASSETS.games;
