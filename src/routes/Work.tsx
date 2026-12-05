import { useState } from "react";
import { BsGithub } from "react-icons/bs";
import { FiArrowUpRight, FiLock } from "react-icons/fi";
import { projects } from "@/data/projects";
import { FrameSequencePlayer } from "@/components/scenes/FrameSequencePlayer";
import { cn } from "@/lib/utils";

const LOCKED = 2; // reinos por desbloquear: se llenan a medida que suban proyectos

export function Work() {
  const [sel, setSel] = useState(0);
  const p = projects[sel];
  const total = projects.length + LOCKED;

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") setSel((s) => Math.min(projects.length - 1, s + 1));
    if (e.key === "ArrowUp") setSel((s) => Math.max(0, s - 1));
  };

  return (
    <section className="relative min-h-svh overflow-hidden bg-tinta text-arena">
      <FrameSequencePlayer zona="bunker" mode="loop" className="absolute inset-0 h-full w-full" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(16,32,31,0.92)_0%,rgba(16,32,31,0.55)_45%,rgba(16,32,31,0.25)_100%)]" />
      {/* Rejilla tenue tipo HUD */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#5cd6ff_1px,transparent_1px),linear-gradient(90deg,#5cd6ff_1px,transparent_1px)] [background-size:48px_48px]" />

      <div className="container relative z-10 grid min-h-svh items-center gap-12 pb-16 pt-32 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="label-mono text-[#5cd6ff]">03 · El búnker · jugar</p>
          <h1 className="display-lg mt-4">
            Selecciona <span className="serif-italic text-atardecer">tu reino.</span>
          </h1>
          <p className="mt-4 max-w-md text-arena/70">
            Cada reino es algo que llevé de la idea a producción. Usa el mouse o las flechas ↑ ↓.
          </p>

          <ul className="mt-10 space-y-2" role="listbox" aria-label="Proyectos" onKeyDown={onKey}>
            {projects.map((pr, i) => (
              <li key={pr.num}>
                <button
                  role="option"
                  aria-selected={sel === i}
                  onMouseEnter={() => setSel(i)}
                  onFocus={() => setSel(i)}
                  className={cn(
                    "group flex w-full items-center gap-4 rounded-2xl border px-5 py-4 text-left transition-all duration-300 ease-rebote",
                    sel === i
                      ? "translate-x-2 border-[#5cd6ff]/60 bg-[#5cd6ff]/10 shadow-[0_0_30px_-8px_rgba(92,214,255,0.6)]"
                      : "border-arena/10 bg-arena/5 hover:border-arena/30"
                  )}
                >
                  <span className={cn("font-mono text-xs", sel === i ? "text-[#5cd6ff]" : "text-arena/50")}>
                    {sel === i ? "▶" : pr.num}
                  </span>
                  <span className="flex-1">
                    <span className="block font-display text-xl font-bold">{pr.category}</span>
                    <span className="label-mono !text-[0.6rem] text-arena/50">{pr.stack.join(" · ")}</span>
                  </span>
                  <span className="label-mono !text-[0.6rem] text-atardecer">Nv. {String(i + 1).padStart(2, "0")}</span>
                </button>
              </li>
            ))}
            {Array.from({ length: LOCKED }, (_, i) => (
              <li key={`lock-${i}`}>
                <div className="flex items-center gap-4 rounded-2xl border border-dashed border-arena/15 px-5 py-4 text-arena/40">
                  <FiLock />
                  <span className="flex-1 font-display text-xl font-bold">Reino bloqueado</span>
                  <span className="label-mono !text-[0.6rem]">Próximamente</span>
                </div>
              </li>
            ))}
          </ul>
          <p className="label-mono mt-6 text-arena/40">
            {projects.length} / {total} reinos desbloqueados
          </p>
        </div>

        <article
          key={p.num}
          className="animate-in fade-in slide-in-from-right-6 overflow-hidden rounded-[2rem] bg-arena text-tinta shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] duration-500"
        >
          <div className="relative aspect-[16/10] overflow-hidden bg-petroleo">
            <img src={p.image} alt={`Captura de ${p.category}`} className="h-full w-full object-cover" />
            <span className="label-mono absolute left-4 top-4 rounded-full bg-tinta/80 px-3 py-1 text-[#5cd6ff]">
              Reino {p.num}
            </span>
          </div>
          <div className="p-8">
            <h2 className="font-display text-3xl font-extrabold tracking-tight">{p.category}</h2>
            {p.description && <p className="mt-3 text-tinta/75">{p.description}</p>}
            <ul className="mt-5 flex flex-wrap gap-2">
              {p.stack.map((s) => (
                <li key={s} className="rounded-full bg-petroleo/10 px-3 py-1 text-sm font-semibold text-petroleo">
                  {s}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={p.live}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2 rounded-full bg-coral px-6 py-3 font-semibold text-arena transition-transform duration-300 ease-rebote hover:-translate-y-1"
              >
                Entrar al reino <FiArrowUpRight className="transition-transform duration-300 group-hover:rotate-45" />
              </a>
              <a
                href={p.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-full border-2 border-petroleo px-6 py-2.5 font-semibold text-petroleo transition-colors duration-300 hover:bg-petroleo hover:text-arena"
              >
                <BsGithub /> Código
              </a>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
