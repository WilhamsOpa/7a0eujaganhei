import type { Player, Position } from "@/types";

interface Props {
  players: Player[];
  usedIds: Set<string>;
  onPick: (p: Player) => void;
  selectedSlotPosition?: Position;
}

export function PlayerList({ players, usedIds, onPick, selectedSlotPosition }: Props) {
  const sorted = [...players].sort((a, b) => b.rating - a.rating);
  return (
    <ul className="divide-y divide-ink/15 max-h-[420px] overflow-y-auto">
      {sorted.map((p) => {
        const used = usedIds.has(p.id);
        const fitsExact = selectedSlotPosition && p.mainPosition === selectedSlotPosition;
        const fitsSec = selectedSlotPosition && !fitsExact && p.positions.includes(selectedSlotPosition);
        return (
          <li key={p.id}>
            <button
              disabled={used}
              onClick={() => onPick(p)}
              className={`w-full text-left flex items-center gap-3 px-2 py-2 transition-colors ${
                used ? "opacity-40 line-through cursor-not-allowed" : "hover:bg-ink/5"
              } ${fitsExact ? "bg-gold/15" : fitsSec ? "bg-gold/5" : ""}`}
            >
              <span className="font-display text-sm w-8 text-ink/60">#{p.number}</span>
              <span className="flex-1 min-w-0">
                <span className="block font-bold text-sm truncate text-ink">{p.nickname || p.name}</span>
                <span className="block text-[10px] uppercase tracking-wider text-ink/60">
                  {p.positions.join(" · ")}
                </span>
              </span>
              <span className="font-display text-lg text-coral">{p.rating}</span>
            </button>
          </li>
        );
      })}
      {sorted.length === 0 && (
        <li className="px-2 py-6 text-center text-sm text-ink/60">Nenhum jogador disponível.</li>
      )}
    </ul>
  );
}
