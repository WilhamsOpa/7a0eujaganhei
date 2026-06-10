import { useCallback, useMemo, useState } from "react";
import { campaigns } from "@/data/santa-cruz/campaigns";
import { players as allPlayers } from "@/data/santa-cruz/players";
import { formations } from "@/data/santa-cruz/formations";
import { opponents as baseOpponents } from "@/data/santa-cruz/opponents";
import type { Opponent } from "@/data/santa-cruz/opponents";
import type { Formation, Player, Campaign } from "@/types";
import {
  calculateBoxScore,
  simulateMatch,
  type PositionedPlayer,
  type MatchResult,
} from "@/utils/calculateScore";

export type Phase = "setup" | "draft" | "tournament" | "champion" | "eliminated";

export interface DraftPick {
  slotId: string;
  playerId: string;
  campaignId: string;
}

export interface MatchRecord {
  opponentId: string;
  result: MatchResult;
}

export const MAX_MANUAL_CAMPAIGN_REROLLS = 3;

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function useGame() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [formation, setFormation] = useState<Formation>(formations[0]);
  const [picks, setPicks] = useState<DraftPick[]>([]);
  const [currentCampaign, setCurrentCampaign] = useState<Campaign>(() => randomFrom(campaigns));
  const [matches, setMatches] = useState<MatchRecord[]>([]);
  const [rolling, setRolling] = useState(false);
  const [rollsRemaining, setRollsRemaining] = useState(MAX_MANUAL_CAMPAIGN_REROLLS);
  const [lastPickFlash, setLastPickFlash] = useState<string | null>(null);

  const assignments = useMemo(() => {
    const a: Record<string, string> = {};
    for (const p of picks) a[p.slotId] = p.playerId;
    return a;
  }, [picks]);

  const usedPlayerIds = useMemo(() => new Set(picks.map((p) => p.playerId)), [picks]);

  const lineup: PositionedPlayer[] = useMemo(() => {
    const list: PositionedPlayer[] = [];
    for (const slot of formation.coordinates) {
      const pid = assignments[slot.id];
      const player = pid ? allPlayers.find((p) => p.id === pid) : undefined;
      if (player) list.push({ slot, player });
    }
    return list;
  }, [formation, assignments]);

  const boxScore = useMemo(() => calculateBoxScore(lineup), [lineup]);
  const isComplete = picks.length === 11;

  const emptySlots = useMemo(
    () => formation.coordinates.filter((s) => !assignments[s.id]),
    [formation, assignments],
  );

  const availableFromCampaign = useMemo(
    () =>
      allPlayers.filter(
        (p) =>
          !usedPlayerIds.has(p.id) &&
          (p.campaignIds.includes(currentCampaign.id) ||
            currentCampaign.availablePlayerIds.includes(p.id)),
      ),
    [currentCampaign, usedPlayerIds],
  );

  // ----- Setup -----
  const changeFormation = useCallback(
    (f: Formation) => {
      if (phase !== "setup") return;
      setFormation(f);
    },
    [phase],
  );

  const startDraft = useCallback(() => {
    setPicks([]);
    setMatches([]);
    setCurrentCampaign(randomFrom(campaigns));
    setRollsRemaining(MAX_MANUAL_CAMPAIGN_REROLLS);
    setPhase("draft");
  }, []);

  // ----- Draft -----
  const rollNextCampaign = useCallback(
    (manual = true) => {
      if (rolling) return;
      if (manual && rollsRemaining <= 0) return;
      setRolling(true);
      if (manual) {
        setRollsRemaining((current) => Math.max(0, current - 1));
      }
      setTimeout(() => {
        setCurrentCampaign((prev) => {
          if (campaigns.length <= 1) return prev;
          let next = randomFrom(campaigns);
          let guard = 0;
          while (next.id === prev.id && guard++ < 6) next = randomFrom(campaigns);
          return next;
        });
        setRolling(false);
      }, 350);
    },
    [rollsRemaining, rolling],
  );

  // Place a player from the current campaign into a chosen empty slot
  const pickPlayer = useCallback(
    (player: Player, slotId: string) => {
      if (phase !== "draft") return;
      if (usedPlayerIds.has(player.id)) return;
      const slot = formation.coordinates.find((s) => s.id === slotId);
      if (!slot || assignments[slot.id]) return;
      const newPick: DraftPick = {
        slotId: slot.id,
        playerId: player.id,
        campaignId: currentCampaign.id,
      };
      const newPicks = [...picks, newPick];
      setPicks(newPicks);
      setLastPickFlash(slot.id);
      setTimeout(() => setLastPickFlash(null), 600);
      if (newPicks.length < 11) {
        rollNextCampaign(false);
      }
    },
    [phase, usedPlayerIds, formation, assignments, currentCampaign, picks, rollNextCampaign],
  );

  const undoLastPick = useCallback(() => {
    if (phase !== "draft" || picks.length === 0) return;
    setPicks((p) => p.slice(0, -1));
  }, [phase, picks.length]);

  const resetAll = useCallback(() => {
    setPicks([]);
    setMatches([]);
    setPhase("setup");
  }, []);

  // ----- Tournament -----
  const [opponentState, setOpponentState] = useState<Opponent[]>(() => baseOpponents);

  const startTournament = useCallback(
    (initialOpponents?: Opponent[]) => {
      if (!isComplete) return;
      setMatches([]);
      if (initialOpponents && initialOpponents.length > 0) setOpponentState(initialOpponents);
      else setOpponentState(baseOpponents);
      setPhase("tournament");
    },
    [isComplete],
  );

  const currentMatchIndex = matches.length;
  const currentOpponent = opponentState[currentMatchIndex];

  const playMatch = useCallback(
    (result?: ReturnType<typeof simulateMatch>) => {
      if (phase !== "tournament") return;
      const opp = opponentState[currentMatchIndex];
      if (!opp) return;
      const outcome = result ?? simulateMatch(boxScore.overall, opp.overall);
      const rec: MatchRecord = { opponentId: opp.id, result: outcome };
      const newMatches = [...matches, rec];
      setMatches(newMatches);
      if (!outcome.win) {
        setPhase("eliminated");
      } else if (newMatches.length >= opponentState.length) {
        setPhase("champion");
      }
    },
    [phase, currentMatchIndex, boxScore.overall, matches, opponentState],
  );

  return {
    phase,
    formation,
    setFormation: changeFormation,
    formations,
    currentCampaign,
    rolling,
    rollsRemaining,
    picks,
    assignments,
    usedPlayerIds,
    lineup,
    boxScore,
    isComplete,
    emptySlots,
    availableFromCampaign,
    lastPickFlash,
    pickPlayer,
    undoLastPick,
    resetAll,
    startDraft,
    rollNextCampaign,
    startTournament,
    playMatch,
    matches,
    currentMatchIndex,
    currentOpponent,
    opponents: opponentState,
    setOpponents: setOpponentState,
  };
}
