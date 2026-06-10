import { Link } from "@tanstack/react-router";

export function Header() {
  return (
    <header className="border-b-2 border-ink bg-paper">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="grid h-10 w-10 shrink-0 place-items-center bg-ink text-paper border-2 border-ink font-display text-base leading-none">
            7–0
          </div>
          <div className="min-w-0">
            <div className="font-display text-xl sm:text-2xl uppercase leading-none tracking-tight text-ink">
              Tricolor 7–0
            </div>
            <div className="text-[10px] uppercase tracking-[0.25em] text-ink/60 mt-0.5">
              Monte · Simule · Goleie
            </div>
          </div>
        </Link>
        <nav className="hidden sm:flex items-center gap-2 text-xs uppercase font-bold tracking-wider">
          <span className="px-2 py-1 border border-ink/30 text-ink/70">Almanaque</span>
          <span className="px-2 py-1 border border-ink/30 text-ink/70 hidden md:inline">Santa Cruz F.C.</span>
        </nav>
      </div>
    </header>
  );
}
