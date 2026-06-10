import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Header } from "@/components/layout/Header";
import { RetroButton } from "@/components/ui/RetroButton";
import { RetroCard } from "@/components/ui/RetroCard";
import { SoccerField } from "@/components/field/SoccerField";
import { BoxScore } from "@/components/game/BoxScore";
import { BracketTrail } from "@/components/game/BracketTrail";
import { useGame, MAX_MANUAL_CAMPAIGN_REROLLS } from "@/hooks/useGame";
import { players as allPlayers } from "@/data/santa-cruz/players";
import { simulateMatch, type MatchResult } from "@/utils/calculateScore";
import type { Player, Position } from "@/types";

export const Route = createFileRoute("/jogar")({
  head: () => ({
    meta: [
      { title: "Jogar — Tricolor 7–0" },
      {
        name: "description",
        content: "Sorteie campanhas, monte o Santa dos sonhos e dispute a Copa do Brasil.",
      },
    ],
  }),
  component: GamePage,
});

const POS_LABEL: Record<Position, string> = {
  GOL: "Goleiro",
  LD: "Lateral-Direito",
  ZAG: "Zagueiro",
  LE: "Lateral-Esquerdo",
  VOL: "Volante",
  MC: "Meio-Campo",
  MEI: "Meia",
  PD: "Ponta-Direita",
  PE: "Ponta-Esquerda",
  CA: "Centroavante",
  ATA: "Atacante",
};

const POSITION_ORDER: Position[] = [
  "GOL",
  "LD",
  "ZAG",
  "LE",
  "VOL",
  "MEI",
  "MC",
  "PD",
  "PE",
  "CA",
  "ATA",
];

function getPositionOrder(positions: Position[]) {
  const order = positions.map((pos) => POSITION_ORDER.indexOf(pos)).filter((index) => index >= 0);
  return order.length > 0 ? Math.min(...order) : POSITION_ORDER.length;
}

const MATCH_SPEEDS = [
  { value: "lento", label: "Lento", interval: 320 },
  { value: "normal", label: "Normal", interval: 200 },
  { value: "ultra", label: "Ultra", interval: 60 },
] as const;

function formatMinute(minute: number) {
  if (minute <= 90) return `${minute}'`;
  return `90+${minute - 90}'`;
}

function getRandomOpponentKicker(opponentName?: string) {
  const surnames = [
    "Silva",
    "Souza",
    "Pereira",
    "Gomes",
    "Santos",
    "Lima",
    "Barbosa",
    "Moura",
    "Costa",
    "Oliveira",
  ];
  const first = opponentName?.split(" ")[0] || "Adversário";
  return `${first} ${surnames[Math.floor(Math.random() * surnames.length)]}`;
}

function buildPenaltyShootout(teamScorers: string[], opponentName?: string) {
  const kicks: { team: "home" | "away"; scorer: string; scored: boolean; order: number }[] = [];
  const initialAttempts = 5;
  let homeGoals = 0;
  let awayGoals = 0;

  function resolveKick(team: "home" | "away", order: number) {
    const scorer =
      team === "home"
        ? teamScorers[Math.floor(Math.random() * teamScorers.length)] || "Jogador"
        : getRandomOpponentKicker(opponentName);
    const baseChance = team === "home" ? 0.78 : 0.72;
    const pressure = Math.max(0, (order - 3) * 0.04);
    const scored = Math.random() < Math.max(0.35, baseChance - pressure);
    kicks.push({ team, scorer, scored, order });
    if (scored) {
      if (team === "home") homeGoals += 1;
      else awayGoals += 1;
    }
  }

  for (let i = 1; i <= initialAttempts; i += 1) {
    resolveKick("home", i);
    resolveKick("away", i);
    if (i < initialAttempts) {
      const remainingHome = initialAttempts - i;
      const remainingAway = initialAttempts - i;
      if (homeGoals > awayGoals + remainingAway || awayGoals > homeGoals + remainingHome) {
        break;
      }
    }
  }

  let order = initialAttempts + 1;
  while (homeGoals === awayGoals) {
    resolveKick("home", order);
    resolveKick("away", order);
    order += 1;
  }

  return kicks;
}

function GamePage() {
  const g = useGame();
  const playersById = useMemo(() => Object.fromEntries(allPlayers.map((p) => [p.id, p])), []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 py-6 lg:py-8">
        {g.phase === "setup" && <SetupView g={g} />}
        {g.phase === "draft" && <DraftView g={g} playersById={playersById} />}
        {(g.phase === "tournament" || g.phase === "champion" || g.phase === "eliminated") && (
          <TournamentView g={g} playersById={playersById} />
        )}
      </main>
    </div>
  );
}

import { createBracketWithUser, runTournament } from "@/lib/tournament";
import { opponents as baseOpponents } from "@/data/santa-cruz/opponents";
import type { Opponent } from "@/data/santa-cruz/opponents";

// =========================== SETUP ===========================
function SetupView({ g }: { g: ReturnType<typeof useGame> }) {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <div className="text-[10px] uppercase tracking-[0.3em] text-ink/60">
          Etapa 1 · Preparação
        </div>
        <h1 className="font-display text-5xl uppercase text-coral leading-none mt-2">
          Escolha o esquema
        </h1>
        <p className="text-sm text-ink/70 mt-3 max-w-md mx-auto">
          A cada rodada, uma campanha histórica é sorteada. Você escolhe um jogador dela para uma
          posição. Repete 11 vezes. Depois disso, é mata-mata da Copa do Brasil.
        </p>
      </div>

      <RetroCard eyebrow="Formação tática" title="Como o Tricolor entra em campo">
        <div className="grid grid-cols-3 gap-2">
          {g.formations.map((f) => (
            <RetroButton
              key={f.id}
              size="sm"
              active={g.formation.id === f.id}
              onClick={() => g.setFormation(f)}
            >
              {f.name}
            </RetroButton>
          ))}
        </div>
      </RetroCard>

      <RetroButton variant="primary" size="lg" className="w-full" onClick={g.startDraft}>
        🎲 Sortear primeira campanha
      </RetroButton>
    </div>
  );
}

// =========================== DRAFT ===========================
function DraftView({
  g,
  playersById,
}: {
  g: ReturnType<typeof useGame>;
  playersById: Record<string, Player>;
}) {
  const handleStartTournament = () => {
    if (!g.isComplete) return;
    const userOpponent: Opponent = {
      id: "user-santa",
      name: "Santa Cruz",
      short: "SCF",
      overall: Math.round(g.boxScore.overall),
      round: "1ª Fase",
      color: "#d40000",
    };
    const initial = createBracketWithUser(baseOpponents, userOpponent);
    const tournamentRes = runTournament(initial);
    const sequence: Opponent[] = [];
    for (let r = 0; r < tournamentRes.rounds.length; r++) {
      const match = tournamentRes.rounds[r].find(
        (m) => m.home.id === userOpponent.id || m.away.id === userOpponent.id,
      );
      if (match) {
        const opp = match.home.id === userOpponent.id ? match.away : match.home;
        sequence.push(opp);
      } else break;
    }
    g.startTournament(sequence);
  };
  return (
    <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)_300px]">
      {/* LEFT: campanha sorteada + lista */}
      <div className="space-y-4 order-2 lg:order-1">
        <RetroCard eyebrow={`Pick ${g.picks.length + 1} / 11`} title="Campanha sorteada">
          <div className={`transition-opacity ${g.rolling ? "opacity-30" : "opacity-100"}`}>
            <div className="font-display text-3xl uppercase text-coral leading-none">
              {g.currentCampaign.competition}
            </div>
            <div className="text-xs uppercase tracking-widest text-ink/60 mt-1">
              {g.currentCampaign.year}
            </div>
            <p className="text-xs text-ink/70 mt-2">{g.currentCampaign.description}</p>
          </div>
          <div className="mt-3">
            <RetroButton
              size="sm"
              className="w-full"
              onClick={() => g.rollNextCampaign()}
              disabled={g.rolling || g.rollsRemaining === 0}
            >
              ↻ Sortear outra
              {g.rollsRemaining > 0
                ? ` (${g.rollsRemaining}/${MAX_MANUAL_CAMPAIGN_REROLLS} restantes)`
                : " (limite)"}
            </RetroButton>
            {g.rollsRemaining === 0 && (
              <div className="text-[10px] text-ink/60 mt-2 uppercase tracking-widest text-center">
                Limite de {MAX_MANUAL_CAMPAIGN_REROLLS} sorteios atingido.
              </div>
            )}
          </div>
        </RetroCard>

        <RetroCard eyebrow="Escolha um jogador" title="Elenco da campanha">
          <DraftPlayerList g={g} />
          <div className="mt-3 text-[10px] uppercase tracking-widest text-ink/50">
            Clique no jogador, depois numa posição vazia do campo.
          </div>
        </RetroCard>
      </div>

      {/* CENTER: campo */}
      <div className="order-1 lg:order-2 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-[0.25em] text-ink/60">
              Draft · {g.formation.name}
            </div>
            <div className="font-display text-2xl uppercase text-ink">Monte seu Santa</div>
          </div>
          <div className="font-display text-3xl text-coral">{g.picks.length}/11</div>
        </div>
        <DraftField g={g} playersById={playersById} />
      </div>

      {/* RIGHT: box score */}
      <div className="order-3 space-y-4">
        <RetroCard>
          <BoxScore
            formation={g.formation}
            lineup={g.lineup}
            assignments={g.assignments}
            attack={g.boxScore.attack}
            defense={g.boxScore.defense}
            filled={g.picks.length}
          />
          <div className="mt-4">
            <RetroButton
              variant="primary"
              size="lg"
              className="w-full"
              disabled={!g.isComplete}
              onClick={handleStartTournament}
            >
              Iniciar Copa do Brasil →
            </RetroButton>
            {!g.isComplete && (
              <div className="text-[11px] text-ink/60 text-center mt-2 uppercase tracking-widest">
                Faltam {11 - g.picks.length} jogador{g.picks.length === 10 ? "" : "es"}
              </div>
            )}
          </div>
        </RetroCard>
      </div>
    </div>
  );
}

// Selectable player list — selection happens here, slot click confirms
function DraftPlayerList({ g }: { g: ReturnType<typeof useGame> }) {
  const sorted = [...g.availableFromCampaign].sort((a, b) => {
    const orderA = getPositionOrder(a.positions);
    const orderB = getPositionOrder(b.positions);
    if (orderA !== orderB) return orderA - orderB;
    return b.rating - a.rating;
  });

  const handlePick = (p: Player) => {
    const slots = g.emptySlots;
    const exact = slots.find((s) => s.position === p.mainPosition);
    const sec = slots.find((s) => p.positions.includes(s.position));
    const any = slots[0];
    const target = exact ?? sec ?? any;
    if (!target) return;
    g.pickPlayer(p, target.id);
  };

  const hasPlaces = (player: Player) =>
    g.emptySlots.some((slot) => player.positions.includes(slot.position));

  if (sorted.length === 0) {
    return (
      <div className="text-center py-6 text-sm text-ink/60">
        Nenhum jogador disponível desta campanha. Sorteie outra.
      </div>
    );
  }

  return (
    <ul className="divide-y divide-ink/15 max-h-[360px] overflow-y-auto">
      {sorted.map((p) => {
        const blocked = !hasPlaces(p);
        return (
          <li key={p.id}>
            <button
              disabled={blocked || g.rolling}
              onClick={() => handlePick(p)}
              className={`w-full text-left flex items-center gap-3 px-2 py-2 transition-colors ${blocked ? "bg-ink/5 opacity-60 cursor-not-allowed text-ink/60" : "hover:bg-coral/10"
                }`}
            >
              <span className="font-display text-sm w-8 text-ink/60">#{p.number}</span>
              <span className="flex-1 min-w-0">
                <span className="block font-bold text-sm truncate text-ink">
                  {p.nickname || p.name}
                </span>
                <span className="block text-[10px] uppercase tracking-wider text-ink/60">
                  {p.positions.map((pos) => POS_LABEL[pos]).join(" · ")}
                </span>
                {blocked && (
                  <span className="block text-[10px] uppercase tracking-wider text-red-600/70">
                    Posição já preenchida
                  </span>
                )}
              </span>
              <span className="font-display text-lg text-coral">{p.rating}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

// Field during draft: slots are read-only previews — empty slots highlight as targets
function DraftField({
  g,
  playersById,
}: {
  g: ReturnType<typeof useGame>;
  playersById: Record<string, Player>;
}) {
  return (
    <SoccerField
      formation={g.formation}
      assignments={g.assignments}
      playersById={playersById}
      selectedSlotId={g.lastPickFlash}
      onSlotClick={() => {
        /* no-op: picks come from list in draft */
      }}
    />
  );
}

// =========================== TOURNAMENT ===========================
function TournamentView({
  g,
  playersById,
}: {
  g: ReturnType<typeof useGame>;
  playersById: Record<string, Player>;
}) {
  const [speed, setSpeed] = useState<(typeof MATCH_SPEEDS)[number]["value"]>("normal");
  const [matchStage, setMatchStage] = useState<"idle" | "running" | "penalties" | "finished">(
    "idle",
  );
  const [clock, setClock] = useState(0);
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
  const [penaltyKicks, setPenaltyKicks] = useState<
    { team: "home" | "away"; scorer: string; scored: boolean; order: number }[]
  >([]);
  const [penaltyStep, setPenaltyStep] = useState(0);
  const [penaltyScore, setPenaltyScore] = useState({ home: 0, away: 0 });
  const [recorded, setRecorded] = useState(false);
  const [showLineups, setShowLineups] = useState(false);

  const lastMatch = g.matches[g.matches.length - 1];
  const lastOpp = lastMatch ? g.opponents.find((o) => o.id === lastMatch.opponentId) : undefined;
  const wins = g.matches.filter((m) => m.result.win).length;
  const goalsFor = g.matches.reduce((s, m) => s + m.result.scored, 0);
  const goalsAgainst = g.matches.reduce((s, m) => s + m.result.conceded, 0);
  const sevenZeros = g.matches.filter((m) => m.result.is70).length;

  const currentOpponent = g.currentOpponent;

  useEffect(() => {
    setMatchStage("idle");
    setClock(0);
    setMatchResult(null);
    setRecorded(false);
    setShowLineups(false);
  }, [g.currentMatchIndex]);

  const teamScorers = g.lineup
    .filter((l) => !["GOL", "LD", "ZAG", "LE", "VOL"].includes(l.slot.position))
    .map((l) => l.player.nickname || l.player.name);

  const startMatch = () => {
    if (!currentOpponent || matchStage !== "idle") return;
    const result = simulateMatch(
      g.boxScore.overall,
      currentOpponent.overall,
      teamScorers,
      currentOpponent.name,
    );
    setMatchResult(result);
    setPenaltyKicks([]);
    setPenaltyStep(0);
    setPenaltyScore({ home: 0, away: 0 });
    setRecorded(false);
    setMatchStage("running");
    setClock(0);
  };

  const maxMinute = matchResult
    ? Math.max(90, ...matchResult.events.map((event) => event.minute))
    : 90;
  const currentEvents = matchResult
    ? matchResult.events.filter((event) => event.minute <= clock)
    : [];
  const currentScore = {
    home: currentEvents.filter((event) => event.team === "home").length,
    away: currentEvents.filter((event) => event.team === "away").length,
  };

  useEffect(() => {
    if (matchStage !== "running" || !matchResult) return;
    const intervalMs = MATCH_SPEEDS.find((option) => option.value === speed)?.interval ?? 240;
    const id = window.setInterval(() => {
      setClock((prev) => {
        const next = prev + 1;
        if (next >= maxMinute) {
          setMatchStage(matchResult.draw ? "penalties" : "finished");
          return maxMinute;
        }
        return next;
      });
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [matchStage, matchResult, speed, maxMinute]);

  useEffect(() => {
    if (matchStage !== "penalties" || penaltyKicks.length > 0 || !matchResult) return;
    setPenaltyKicks(buildPenaltyShootout(teamScorers, currentOpponent?.name));
  }, [matchStage, penaltyKicks.length, matchResult, teamScorers, currentOpponent?.name]);

  useEffect(() => {
    if (matchStage !== "penalties" || penaltyStep >= penaltyKicks.length) return;
    const intervalMs = MATCH_SPEEDS.find((option) => option.value === speed)?.interval ?? 240;
    const id = window.setInterval(() => {
      setPenaltyStep((prev) => prev + 1);
    }, intervalMs + 120);
    return () => window.clearInterval(id);
  }, [matchStage, penaltyKicks.length, speed, penaltyStep]);

  useEffect(() => {
    if (matchStage !== "penalties" || penaltyStep === 0) return;
    const kick = penaltyKicks[penaltyStep - 1];
    if (!kick) return;
    setPenaltyScore((previous) => ({
      home: previous.home + (kick.team === "home" && kick.scored ? 1 : 0),
      away: previous.away + (kick.team === "away" && kick.scored ? 1 : 0),
    }));
  }, [penaltyKicks, penaltyStep, matchStage]);

  useEffect(() => {
    if (matchStage !== "penalties" || penaltyStep < penaltyKicks.length || !matchResult) return;
    const winner = penaltyScore.home > penaltyScore.away ? "home" : "away";
    const message = winner === "home" ? "Santa vence nos pênaltis!" : "Eliminação nos pênaltis.";
    const finalResult: MatchResult = {
      ...matchResult,
      win: winner === "home",
      draw: false,
      message,
      penalty: {
        home: penaltyScore.home,
        away: penaltyScore.away,
        winner,
        events: penaltyKicks,
      },
    };
    setMatchResult(finalResult);
    setMatchStage("finished");
  }, [matchStage, penaltyStep, penaltyKicks, penaltyScore, matchResult]);

  useEffect(() => {
    if (matchStage !== "finished" || !matchResult || recorded) return;
    g.playMatch(matchResult);
    setRecorded(true);
  }, [matchStage, matchResult, recorded, g]);

  const scorers = useMemo(() => {
    const map = new Map<string, { name: string; team: string; goals: number }>();
    g.matches
      .flatMap((m) => m.result.events)
      .forEach((event) => {
        const key = `${event.team}:${event.scorer}`;
        const existing = map.get(key);
        const label = event.team === "home" ? event.scorer : `${event.scorer} (adversário)`;
        if (existing) {
          existing.goals += 1;
        } else {
          map.set(key, { name: label, team: event.team, goals: 1 });
        }
      });
    return Array.from(map.values())
      .sort((a, b) => b.goals - a.goals)
      .slice(0, 6);
  }, [g.matches]);

  const lineups = useMemo(() => {
    return [...g.lineup].sort(
      (a, b) => getPositionOrder([a.slot.position]) - getPositionOrder([b.slot.position]),
    );
  }, [g.lineup]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_320px]">
      <div className="space-y-4">
        <div className="flex items-baseline justify-between flex-wrap gap-2">
          <div>
            <div className="text-[10px] uppercase tracking-[0.3em] text-ink/60">Copa do Brasil</div>
            <h1 className="font-display text-3xl uppercase text-coral leading-none">
              Mata-mata Tricolor
            </h1>
          </div>
          <div className="font-display text-xl text-ink">
            {wins} V · {g.matches.length - wins} D · {goalsFor} GP × {goalsAgainst} GC
          </div>
        </div>

        {currentOpponent && (
          <RetroCard eyebrow={currentOpponent.round} title={`Tricolor × ${currentOpponent.name}`}>
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <div className="font-display text-2xl uppercase text-coral">Santa</div>
                  <div className="text-[10px] uppercase tracking-widest text-ink/60 mt-1">
                    Overall
                  </div>
                  <div className="font-display text-4xl text-ink">{g.boxScore.overall}</div>
                </div>
                <div className="flex items-center justify-center">
                  <span className="font-display text-3xl text-ink/40">×</span>
                </div>
                <div>
                  <div
                    className="font-display text-2xl uppercase"
                    style={{ color: currentOpponent.color }}
                  >
                    {currentOpponent.short}
                  </div>
                  <div className="text-[10px] uppercase tracking-widest text-ink/60 mt-1">
                    Overall
                  </div>
                  <div className="font-display text-4xl text-ink">{currentOpponent.overall}</div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {MATCH_SPEEDS.map((option) => (
                  <RetroButton
                    key={option.value}
                    size="sm"
                    active={speed === option.value}
                    onClick={() => setSpeed(option.value)}
                  >
                    {option.label}
                  </RetroButton>
                ))}
              </div>

              <div className="grid grid-cols-[1fr_auto] gap-3 items-end">
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-ink/60">
                    Cronômetro
                  </div>
                  <div className="font-display text-5xl text-ink">{formatMinute(clock)}</div>
                </div>
                <RetroButton
                  variant="primary"
                  size="lg"
                  className="w-full"
                  onClick={startMatch}
                  disabled={matchStage !== "idle"}
                >
                  {matchStage === "idle"
                    ? "Iniciar partida"
                    : matchStage === "running"
                      ? "Jogo em andamento"
                      : matchStage === "penalties"
                        ? "Pênaltis"
                        : "Partida finalizada"}
                </RetroButton>
              </div>

              <div className="rounded-md border border-ink/10 bg-paper p-4">
                <div className="text-[10px] uppercase tracking-widest text-ink/60">
                  Placar atual
                </div>
                <div className="font-display text-4xl text-ink mt-2">
                  SANTA {currentScore.home} × {currentScore.away} {currentOpponent.short}
                </div>
                {matchStage === "penalties" && (
                  <div className="mt-2 text-sm text-ink/70">
                    Pênaltis: {penaltyScore.home} × {penaltyScore.away}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                {currentEvents.length === 0 ? (
                  <div className="rounded-md border border-ink/20 bg-paper px-4 py-6 text-center text-sm text-ink/70">
                    A partida começa em breve. Acompanhe o cronômetro e os gols aqui.
                  </div>
                ) : (
                  <ul className="space-y-2">
                    {currentEvents.map((event, index) => (
                      <li
                        key={`${event.team}-${event.minute}-${index}`}
                        className={`rounded-md border px-4 py-3 ${event.team === "home" ? "border-coral/20 bg-coral/5 text-coral" : "border-red-200 bg-red-50 text-red-700"}`}
                      >
                        <div className="flex items-center justify-between text-xs uppercase tracking-widest">
                          <span>{formatMinute(event.minute)}</span>
                          <span>{event.team === "home" ? "Santa" : currentOpponent.short}</span>
                        </div>
                        <div className="mt-1 text-sm font-bold">{event.scorer}</div>
                        <div className="text-[10px] text-current/70">
                          Gol do {event.team === "home" ? "Santa" : "adversário"}.
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {matchStage === "penalties" && penaltyKicks.length > 0 && (
                <div className="rounded-md border border-ink/20 bg-paper px-4 py-4 text-sm">
                  <div className="font-display text-sm uppercase tracking-widest text-ink/60 mb-3">
                    Disputa de pênaltis
                  </div>
                  <div className="space-y-2">
                    {penaltyKicks.slice(0, penaltyStep).map((kick, index) => (
                      <div
                        key={`${kick.team}-${kick.order}-${index}`}
                        className={`rounded-md border px-3 py-2 ${kick.team === "home" ? "border-coral/20 bg-coral/5 text-coral" : "border-red-200 bg-red-50 text-red-700"}`}
                      >
                        <div className="flex items-center justify-between text-xs uppercase tracking-widest">
                          <span>{kick.team === "home" ? "Santa" : currentOpponent.short}</span>
                          <span>{kick.scored ? "Gol" : "Perdeu"}</span>
                        </div>
                        <div className="mt-1 text-sm font-bold">{kick.scorer}</div>
                        <div className="text-[10px] text-current/70">Chute {kick.order}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {matchStage === "finished" && matchResult && (
                <div className="rounded-md border border-ink/20 bg-paper px-4 py-4 text-sm">
                  <div className="font-display text-lg text-ink">Placar final</div>
                  <div className="text-2xl font-bold text-coral">
                    {matchResult.scored} × {matchResult.conceded}
                  </div>
                  <div className="text-ink/70 mt-2">{matchResult.message}</div>
                </div>
              )}
            </div>
          </RetroCard>
        )}

        {lastMatch && lastOpp && (
          <div
            className={`border-2 border-ink shadow-retro p-4 paper-texture ${lastMatch.result.is70
              ? "bg-coral text-paper"
              : lastMatch.result.win
                ? "bg-card"
                : "bg-ink text-paper"
              }`}
          >
            <div className="text-[10px] uppercase tracking-[0.25em] opacity-70">
              {lastOpp.round}
            </div>
            <div className="font-display text-3xl uppercase mt-1">
              Santa {lastMatch.result.scored} × {lastMatch.result.conceded} {lastOpp.name}
            </div>
            <div className="text-sm mt-2">{lastMatch.result.message}</div>
          </div>
        )}

        {g.phase === "champion" && (
          <div className="border-2 border-ink shadow-retro p-6 paper-texture bg-coral text-paper text-center">
            <div className="font-display text-5xl uppercase">CAMPEÃO!</div>
            <div className="mt-2 text-sm">
              O Tricolor venceu os 8 jogos.{" "}
              {sevenZeros > 0 && `Com ${sevenZeros} goleada${sevenZeros > 1 ? "s" : ""} de 7 a 0.`}
            </div>
            <RetroButton size="md" className="mt-4" onClick={g.resetAll}>
              Jogar de novo
            </RetroButton>
          </div>
        )}

        {g.phase === "eliminated" && (
          <div className="border-2 border-ink shadow-retro p-6 paper-texture bg-ink text-paper text-center">
            <div className="font-display text-4xl uppercase">Fim de linha</div>
            <div className="mt-2 text-sm">
              Eliminado em {g.matches.length} jogo{g.matches.length > 1 ? "s" : ""}. O Arruda chora
              hoje.
            </div>
            <RetroButton size="md" className="mt-4" onClick={g.resetAll}>
              Tentar outra montagem
            </RetroButton>
          </div>
        )}

        <RetroCard eyebrow="A partida" title="Modo partida">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-ink/60">Escalações</div>
              <div className="font-display text-sm text-ink">Foco na partida rolando</div>
            </div>
            <RetroButton size="sm" onClick={() => setShowLineups((current) => !current)}>
              {showLineups ? "Esconder" : "Ver escalações"}
            </RetroButton>
          </div>
          {showLineups && (
            <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-md border border-ink/10 bg-paper p-3">
                <div className="font-display text-xs uppercase tracking-widest text-ink/60 mb-2">
                  Santa Cruz
                </div>
                <ul className="space-y-2">
                  {lineups.map((line) => (
                    <li key={line.slot.id} className="flex items-center justify-between">
                      <span className="text-ink/80">{POS_LABEL[line.slot.position]}</span>
                      <span className="font-semibold text-ink truncate">
                        {line.player.nickname || line.player.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-md border border-ink/10 bg-paper p-3">
                <div className="font-display text-xs uppercase tracking-widest text-ink/60 mb-2">
                  {currentOpponent?.short}
                </div>
                <div className="text-sm text-ink">Overall {currentOpponent?.overall}</div>
                <div className="text-xs uppercase tracking-widest text-ink/60 mt-3">
                  Formação não disponível
                </div>
                <div className="text-sm text-ink/70 mt-2">
                  Aposto em um time fechado, com linhas compactas e ataque rápido.
                </div>
              </div>
            </div>
          )}
        </RetroCard>
      </div>

      <div className="space-y-4">
        <RetroCard eyebrow="Chaveamento" title="8 jogos do mata-mata">
          <BracketTrail
            opponents={g.opponents}
            matches={g.matches}
            currentIndex={g.currentMatchIndex}
          />
        </RetroCard>

        <RetroCard eyebrow="Artilharia" title="Top goleadores">
          <div className="space-y-2 text-sm">
            {scorers.length === 0 ? (
              <div className="text-ink/60">Nenhum gol marcado ainda.</div>
            ) : (
              scorers.map((scorer, index) => (
                <div key={scorer.name} className="flex items-center justify-between">
                  <div className="truncate">
                    <span className="font-semibold text-ink">
                      {index + 1}. {scorer.name}
                    </span>
                  </div>
                  <span className="font-display text-coral">{scorer.goals}</span>
                </div>
              ))
            )}
          </div>
        </RetroCard>
      </div>
    </div>
  );
}
