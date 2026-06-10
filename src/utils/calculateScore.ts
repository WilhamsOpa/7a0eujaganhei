import type { Player, Position, FormationSlot } from "@/types";

export interface PositionedPlayer {
  slot: FormationSlot;
  player: Player;
}

const ATTACK_POSITIONS: Position[] = ["MEI", "PD", "PE", "CA", "ATA", "MC"];
const DEFENSE_POSITIONS: Position[] = ["GOL", "LD", "ZAG", "LE", "VOL"];

export function getEffectiveRating(player: Player, slotPosition: Position): number {
  if (player.mainPosition === slotPosition) return player.rating;
  if (player.positions.includes(slotPosition)) return player.rating - 3;
  return player.rating - 8;
}

export function calculateBoxScore(lineup: PositionedPlayer[]) {
  const attackPlayers = lineup.filter((p) => ATTACK_POSITIONS.includes(p.slot.position));
  const defensePlayers = lineup.filter((p) => DEFENSE_POSITIONS.includes(p.slot.position));
  const avg = (arr: number[]) =>
    arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
  const attack = avg(attackPlayers.map((p) => p.player.attack));
  const defense = avg(defensePlayers.map((p) => p.player.defense));
  const overall = avg(lineup.map((p) => getEffectiveRating(p.player, p.slot.position)));
  return { attack, defense, overall };
}

export interface GoalEvent {
  minute: number;
  team: "home" | "away";
  scorer: string;
}

export interface MatchResult {
  scored: number;
  conceded: number;
  win: boolean;
  draw: boolean;
  is70: boolean;
  message: string;
  events: GoalEvent[];
  penalty?: {
    home: number;
    away: number;
    winner: "home" | "away";
    events: { team: "home" | "away"; scorer: string; scored: boolean; order: number }[];
  };
}

const OPPONENT_SCORER_NAMES = [
  "Silva",
  "Ribeiro",
  "Pereira",
  "Gomes",
  "Santos",
  "Lima",
  "Barbosa",
  "Moura",
  "Costa",
  "Oliveira",
];

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateMinutes(count: number): number[] {
  const minutes: number[] = [];
  for (let i = 0; i < count; i += 1) {
    const half = Math.random() < 0.55 ? 1 : 2;
    const minute =
      half === 1 ? Math.floor(Math.random() * 45) + 1 : Math.floor(Math.random() * 45) + 46;
    minutes.push(minute);
  }
  minutes.sort((a, b) => a - b);
  const extra = minutes.filter((m) => m > 90).length;
  if (extra > 0) {
    const max = Math.max(...minutes);
    return minutes.map((m) => (m > 90 ? 90 + Math.min(m - 90, 5) : m));
  }
  return minutes;
}

function getOpponentScorer(opponentName?: string) {
  const base = opponentName?.split(" ")[0] || "Adversário";
  const surname = randomFrom(OPPONENT_SCORER_NAMES);
  return `${base} ${surname}`;
}

function chooseScorer(candidates: string[]): string {
  if (candidates.length === 0) return getOpponentScorer();
  const index = Math.floor(Math.random() * candidates.length);
  return candidates[index];
}

// Simulação aleatória ponderada pelo overall
export function simulateMatch(
  teamOverall: number,
  opponentOverall: number,
  teamScorers: string[] = [],
  opponentName?: string,
): MatchResult {
  const diff = teamOverall - opponentOverall;

  const attBase = Math.max(0, 1.4 + diff * 0.09);
  const scored = Math.max(
    0,
    Math.min(9, Math.round(attBase + (Math.random() * 2.4 - 0.4) + (Math.random() < 0.08 ? 3 : 0))),
  );

  const defBase = Math.max(0, 1.4 - diff * 0.07);
  const conceded = Math.max(0, Math.min(6, Math.round(defBase + (Math.random() * 2 - 0.6))));

  const win = scored > conceded;
  const draw = scored === conceded;
  const is70 = scored === 7 && conceded === 0;

  const teamMinutes = generateMinutes(scored);
  const opponentMinutes = generateMinutes(conceded);

  const events: GoalEvent[] = [
    ...teamMinutes.map((minute) => ({
      minute,
      team: "home" as const,
      scorer: chooseScorer(teamScorers),
    })),
    ...opponentMinutes.map((minute) => ({
      minute,
      team: "away" as const,
      scorer: getOpponentScorer(opponentName),
    })),
  ].sort((a, b) => a.minute - b.minute);

  let message: string;
  if (is70) message = "TRICOLOR 7 A 0! O ARRUDA EXPLODIU!";
  else if (win && conceded === 0 && scored >= 4) message = "Goleada coral, defesa intacta!";
  else if (win && scored - conceded >= 3) message = "Vitória maiúscula do Tricolor!";
  else if (win) message = "Vitória do Santa Cruz!";
  else if (draw) message = "Empate amargo. Sem prorrogação… eliminado nos detalhes.";
  else message = "Eliminação cruel para o Tricolor.";

  return { scored, conceded, win, draw, is70, message, events };
}
