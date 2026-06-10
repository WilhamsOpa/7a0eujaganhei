import type { Formation } from "@/types";
import { getEffectiveRating, type PositionedPlayer } from "@/utils/calculateScore";

interface Props {
  formation: Formation;
  lineup: PositionedPlayer[];
  assignments: Record<string, string>;
  attack: number;
  defense: number;
  filled: number;
}

function Bar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="flex justify-between text-[10px] uppercase tracking-widest font-bold text-ink mb-1">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="h-3 border-2 border-ink bg-paper">
        <div className="h-full transition-all" style={{ width: `${Math.min(value, 100)}%`, background: color }} />
      </div>
    </div>
  );
}

export function BoxScore({ formation, lineup, assignments, attack, defense, filled }: Props) {
  const byId = new Map(lineup.map((l) => [l.slot.id, l.player]));
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="font-display text-xl uppercase text-ink">Box Score</div>
        <div className="font-display text-xl text-coral">{filled}/11</div>
      </div>
      <div className="space-y-3">
        <Bar label="Ataque" value={attack} color="var(--coral)" />
        <Bar label="Defesa" value={defense} color="var(--ink)" />
      </div>
      <ul className="divide-y divide-ink/15 border-t border-b border-ink/20">
        {formation.coordinates.map((slot) => {
          const p = byId.get(slot.id);
          return (
            <li key={slot.id} className="flex items-center justify-between py-1.5 px-1 text-xs">
              <span className="font-display text-ink/80 w-12">{slot.position}</span>
              <span className="flex-1 truncate">
                {p ? (
                  <span className="font-bold text-ink">{p.nickname || p.name}</span>
                ) : (
                  <span className="text-ink/40">— vazio —</span>
                )}
              </span>
              {p && <span className="font-display text-coral">{getEffectiveRating(p, slot.position)}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
