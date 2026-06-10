import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/layout/Header";
import { RetroButton } from "@/components/ui/RetroButton";
import { MiniField } from "@/components/game/MiniField";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tricolor 7–0 — Monte seu Santa dos sonhos" },
      { name: "description", content: "Sorteie uma campanha histórica do Santa Cruz, escale seus craques e simule: seu time faz 7 a 0?" },
      { property: "og:title", content: "Tricolor 7–0" },
      { property: "og:description", content: "Monte · Simule · Goleie. Um jogo de almanaque do Santa Cruz F.C." },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <section className="border-b-2 border-ink">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 lg:py-16 grid lg:grid-cols-[1fr_minmax(0,420px)] gap-10 items-center">
            <div className="min-w-0">
              <div className="flex items-baseline gap-4 mb-6">
                <div className="font-display text-[7rem] sm:text-[10rem] leading-none text-ink">7–0</div>
                <div className="hidden sm:block text-xs uppercase tracking-[0.3em] text-ink/60 border-l-2 border-ink pl-3">
                  Almanaque<br />Tricolor<br />Edição #1
                </div>
              </div>
              <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl uppercase leading-[0.95] text-ink">
                Role o dado.<br />
                <span className="text-coral">Monte seu Santa</span><br />
                dos sonhos.
              </h1>
              <p className="mt-6 max-w-xl text-base sm:text-lg text-ink/80">
                Sorteie uma campanha histórica do Santa Cruz, escale seus craques
                e simule: seu time faz <strong>7 a 0</strong>?
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/jogar">
                  <RetroButton variant="primary" size="lg">
                    Jogar agora →
                  </RetroButton>
                </Link>
                <RetroButton size="lg" onClick={() => document.getElementById("como")?.scrollIntoView({ behavior: "smooth" })}>
                  Como funciona
                </RetroButton>
              </div>
            </div>
            <div className="w-full max-w-[420px] mx-auto">
              <MiniField />
              <div className="mt-3 text-center text-[10px] uppercase tracking-[0.25em] text-ink/60">
                Escalação exemplo · Tricolor 4-3-3
              </div>
            </div>
          </div>
        </section>

        <section id="como" className="border-b-2 border-ink bg-card">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
            <div className="mb-8 flex items-end justify-between gap-4">
              <h2 className="font-display text-3xl sm:text-5xl uppercase text-ink">Como se joga</h2>
              <div className="text-[10px] uppercase tracking-[0.25em] text-ink/60">3 passos</div>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { n: "01", t: "Role", d: "Sorteie uma campanha histórica do Santa Cruz." },
                { n: "02", t: "Monte", d: "Escale os craques nas posições do seu esquema." },
                { n: "03", t: "Simule", d: "Veja se o Santa faz 7 a 0 no rival da rodada." },
              ].map((s) => (
                <div key={s.n} className="border-2 border-ink bg-paper shadow-retro p-5 paper-texture">
                  <div className="font-display text-5xl text-coral leading-none">{s.n}</div>
                  <div className="font-display text-2xl uppercase mt-2 text-ink">{s.t}</div>
                  <p className="text-sm text-ink/70 mt-2">{s.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-ink bg-paper">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs uppercase tracking-widest text-ink/70">
          <div>6 campanhas · 26 jogadores · 6 formações</div>
          <div className="font-display text-lg text-ink">Tricolor 7–0</div>
        </div>
      </footer>
    </div>
  );
}
