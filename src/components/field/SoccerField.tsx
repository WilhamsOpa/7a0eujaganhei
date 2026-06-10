import type { Formation, Player } from "@/types";
import { getEffectiveRating } from "@/utils/calculateScore";

interface Props {
  formation: Formation;
  assignments: Record<string, string>;
  playersById: Record<string, Player>;
  selectedSlotId: string | null;
  onSlotClick: (slotId: string) => void;
}

export function SoccerField({ formation, assignments, playersById, selectedSlotId, onSlotClick }: Props) {
  return (
    <div className="relative w-full overflow-hidden border-2 border-ink shadow-retro bg-field" style={{ aspectRatio: "3/4" }}>
      {/* stripes */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute left-0 right-0"
            style={{
              top: `${(i * 100) / 8}%`,
              height: `${100 / 8}%`,
              background: i % 2 === 0 ? "rgba(255,255,255,0.04)" : "transparent",
            }}
          />
        ))}
      </div>
      {/* field lines */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <rect x="2" y="2" width="96" height="96" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="0.4" />
        <line x1="2" y1="50" x2="98" y2="50" stroke="rgba(255,255,255,0.7)" strokeWidth="0.4" />
        <circle cx="50" cy="50" r="9" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="0.4" />
        <circle cx="50" cy="50" r="0.6" fill="rgba(255,255,255,0.8)" />
        {/* boxes */}
        <rect x="25" y="2" width="50" height="14" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="0.4" />
        <rect x="38" y="2" width="24" height="6" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="0.4" />
        <rect x="25" y="84" width="50" height="14" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="0.4" />
        <rect x="38" y="92" width="24" height="6" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="0.4" />
      </svg>

      {/* slots */}
      {formation.coordinates.map((slot) => {
        const pid = assignments[slot.id];
        const player = pid ? playersById[pid] : undefined;
        const selected = selectedSlotId === slot.id;
        return (
          <button
            key={slot.id}
            onClick={() => onSlotClick(slot.id)}
            className="absolute -translate-x-1/2 -translate-y-1/2 group focus:outline-none"
            style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
          >
            <div
              className={`relative grid place-items-center rounded-full border-2 transition-all ${
                player
                  ? "bg-coral border-ink text-paper shadow-retro-sm"
                  : "bg-paper/10 border-paper/80 border-dashed text-paper"
              } ${selected ? "ring-4 ring-gold scale-110" : "group-hover:scale-105"}`}
              style={{ width: "clamp(40px, 7vw, 56px)", height: "clamp(40px, 7vw, 56px)" }}
            >
              <span className="font-display text-[10px] sm:text-xs leading-none">
                {slot.position}
              </span>
              {player && (
                <span className="absolute -top-1.5 -right-1.5 bg-ink text-paper text-[10px] font-bold rounded-full px-1.5 py-0.5 border border-paper">
                  {getEffectiveRating(player, slot.position)}
                </span>
              )}
            </div>
            {player && (
              <div className="mt-1 max-w-[90px] mx-auto text-center text-[10px] sm:text-xs font-bold text-paper bg-ink/70 px-1.5 py-0.5 border border-paper/40 truncate">
                {player.nickname || player.name}
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}
