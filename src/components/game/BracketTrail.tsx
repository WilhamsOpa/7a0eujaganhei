import type { Opponent } from "@/data/santa-cruz/opponents";
import type { MatchRecord } from "@/hooks/useGame";

interface Props {
  opponents: Opponent[];
  matches: MatchRecord[];
  currentIndex: number;
}

export function BracketTrail({ opponents, matches, currentIndex }: Props) {
  return (
    <ol className="space-y-1.5">
      {opponents.map((o, i) => {
        const m = matches[i];
        const active = i === currentIndex;
        const isPast = !!m;
        return (
          <li
            key={o.id}
            className={`flex items-center gap-3 border-2 px-2.5 py-1.5 text-xs ${
              active
                ? "border-coral bg-coral/10"
                : isPast
                ? m!.result.win
                  ? "border-ink bg-paper"
                  : "border-ink bg-ink text-paper"
                : "border-ink/30 bg-paper/50 opacity-70"
            }`}
          >
            <span className="font-display text-[10px] w-6 text-center">{i + 1}</span>
            <span className="flex-1 min-w-0">
              <span className="block font-bold uppercase truncate">{o.name}</span>
              <span className="block text-[9px] uppercase tracking-widest opacity-70">{o.round}</span>
            </span>
            <span className="font-display">
              {isPast ? `${m!.result.scored}×${m!.result.conceded}` : `OV ${o.overall}`}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
