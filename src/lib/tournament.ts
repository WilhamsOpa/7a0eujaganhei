import type { Opponent } from "@/data/santa-cruz/opponents";

export type BracketMatch = {
  home: Opponent;
  away: Opponent;
  homeGoals?: number;
  awayGoals?: number;
  winner?: Opponent;
};

export type BracketRound = BracketMatch[];

export type Tournament = {
  rounds: BracketRound[];
};

function clamp(v: number, a = 0.05, b = 0.95) {
  return Math.max(a, Math.min(b, v));
}

export function seedPairs(opponents: Opponent[]): BracketMatch[] {
  const sorted = [...opponents].sort((a, b) => b.overall - a.overall);
  const n = sorted.length;
  const pairs: BracketMatch[] = [];
  for (let i = 0; i < n / 2; i += 1) {
    const high = sorted[i];
    const low = sorted[n - 1 - i];
    pairs.push({ home: high, away: low });
  }
  // shuffle pairs so bracket isn't strictly predictable
  for (let i = pairs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
  }
  return pairs;
}

export function simulateMatch(home: Opponent, away: Opponent) {
  const diff = home.overall - away.overall;
  // base home win probability biased by overall diff
  let pHome = 0.5 + diff / 200; // diff 20 -> +0.1
  pHome = clamp(pHome, 0.05, 0.95);
  const rand = Math.random();
  const homeWins = rand < pHome;

  // determine reasonable goals
  const baseHome = 1 + Math.max(0, (home.overall - 70) / 20);
  const baseAway = 1 + Math.max(0, (away.overall - 70) / 20);
  const homeGoals = Math.max(
    0,
    Math.round(Math.random() * 1.8 + (homeWins ? 1 : 0) + (baseHome - 1)),
  );
  const awayGoals = Math.max(
    0,
    Math.round(Math.random() * 1.6 + (homeWins ? 0 : 1) + (baseAway - 1)),
  );

  const winner =
    homeGoals === awayGoals ? (homeWins ? home : away) : homeGoals > awayGoals ? home : away;
  return { homeGoals, awayGoals, winner };
}

export function createBracketWithUser(
  opponents: Opponent[],
  userOpponent?: Opponent,
): BracketMatch[] {
  const pool = [...opponents];
  // if user provided, replace a random spot to include user in 32
  if (userOpponent) {
    const idx = Math.floor(Math.random() * pool.length);
    pool[idx] = userOpponent;
  }
  return seedPairs(pool);
}

export function runTournament(initial: BracketMatch[]): Tournament {
  const rounds: BracketRound[] = [];
  let current: BracketMatch[] = initial.map((m) => ({ ...m }));
  rounds.push(current.map((m) => ({ ...m })));

  while (current.length > 1) {
    const winners: Opponent[] = [];
    const nextRound: BracketMatch[] = [];
    // simulate each match in current round
    for (const match of current) {
      const res = simulateMatch(match.home, match.away);
      match.homeGoals = res.homeGoals;
      match.awayGoals = res.awayGoals;
      match.winner = res.winner;
      winners.push(res.winner);
    }
    // pair winners sequentially for next round
    for (let i = 0; i < winners.length; i += 2) {
      const a = winners[i];
      const b = winners[i + 1];
      nextRound.push({ home: a, away: b });
    }
    rounds.push(nextRound.map((m) => ({ ...m })));
    current = nextRound;
  }

  return { rounds };
}

// Example usage (comment):
// const initial = createBracketWithUser(opponents, { id:'santa', name:'Santa Cruz', short:'SCF', overall: 82, round: '1ª Fase', color:'#d40000' });
// const tournament = runTournament(initial);
export default {
  seedPairs,
  simulateMatch,
  createBracketWithUser,
  runTournament,
};
