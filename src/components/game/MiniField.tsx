// Decorative mini field for hero
const sample = [
  { x: 50, y: 90, label: "GOL" },
  { x: 20, y: 70, label: "LE" },
  { x: 40, y: 76, label: "ZAG" },
  { x: 60, y: 76, label: "ZAG" },
  { x: 80, y: 70, label: "LD" },
  { x: 30, y: 50, label: "MC" },
  { x: 50, y: 55, label: "VOL" },
  { x: 70, y: 50, label: "MEI" },
  { x: 20, y: 22, label: "PE" },
  { x: 50, y: 18, label: "CA" },
  { x: 80, y: 22, label: "PD" },
];

export function MiniField() {
  return (
    <div className="relative w-full border-2 border-ink shadow-retro bg-field overflow-hidden" style={{ aspectRatio: "3/4" }}>
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <rect x="2" y="2" width="96" height="96" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="0.4" />
        <line x1="2" y1="50" x2="98" y2="50" stroke="rgba(255,255,255,0.7)" strokeWidth="0.4" />
        <circle cx="50" cy="50" r="9" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="0.4" />
        <rect x="25" y="2" width="50" height="14" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="0.4" />
        <rect x="25" y="84" width="50" height="14" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="0.4" />
      </svg>
      {sample.map((s, i) => (
        <div
          key={i}
          className="absolute -translate-x-1/2 -translate-y-1/2 grid place-items-center rounded-full bg-coral text-paper border-2 border-ink font-display text-[10px] shadow-retro-sm"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: 36, height: 36 }}
        >
          {s.label}
        </div>
      ))}
    </div>
  );
}
