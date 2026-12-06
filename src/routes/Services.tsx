import { useRef } from "react";
import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
import { services } from "@/data/services";
import { serviceIcons } from "@/lib/icons";
import { FrameSequencePlayer } from "@/components/scenes/FrameSequencePlayer";
import { ScrollHint, StageItem, StageRail } from "@/components/scenes/SceneStage";
import { useScrollProgress } from "@/lib/useScrollProgress";

const PHASES = services.length + 1; // intro + un tramo por servicio

export function Services() {
  const section = useRef<HTMLElement>(null);
  const { progress, phase } = useScrollProgress(section, PHASES);

  return (
    <>
      <section ref={section} className="relative" style={{ height: `${PHASES * 95}vh` }}>
        <div className="sticky top-0 h-svh overflow-hidden bg-petroleo">
          <FrameSequencePlayer zona="cabana" mode="scroll" progress={progress} className="absolute inset-0 h-full w-full" />
          {/* Velo del lado del texto: la escena manda, pero el texto se lee. */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-tinta/80 via-tinta/35 to-transparent" />

          <div className="container relative z-10 flex h-full items-center pt-20">
            <div className="relative w-full max-w-xl">
              <StageItem active={phase === 0}>
                <p className="label-mono text-atardecer">01 · La cabaña · programar</p>
                <h1 className="display-lg mt-4 text-arena">
                  Lo que construyo <span className="serif-italic block text-atardecer">desde mi cabaña.</span>
                </h1>
                <p className="mt-6 max-w-md text-lg leading-relaxed text-arena/80">
                  Dos monitores frente al mar, café y buena música. Baja despacio: mientras entras te cuento
                  cada cosa que hago.
                </p>
              </StageItem>

              {services.map((s, i) => (
                <StageItem key={s.num} active={phase === i + 1}>
                  <article className="rounded-[2rem] bg-arena/95 p-8 text-tinta shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] backdrop-blur-md">
                    <div className="flex items-center justify-between">
                      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-petroleo text-atardecer">
                        {serviceIcons[s.icon]}
                      </span>
                      <span className="font-display text-6xl font-extrabold text-petroleo/10">{s.num}</span>
                    </div>
                    <h2 className="mt-6 font-display text-3xl font-extrabold tracking-tight">{s.title}</h2>
                    <p className="mt-3 leading-relaxed text-tinta/75">{s.description}</p>
                    <ul className="mt-6 flex flex-wrap gap-2">
                      {s.features.map((f) => (
                        <li key={f} className="rounded-full bg-turquesa/15 px-3 py-1 text-sm font-medium text-petroleo">
                          {f}
                        </li>
                      ))}
                    </ul>
                  </article>
                </StageItem>
              ))}
            </div>
          </div>

          <StageRail count={PHASES} active={phase} labels={["Entrada", ...services.map((s) => s.title)]} />
          <ScrollHint show={phase === 0} text="Baja para entrar a la cabaña" />
        </div>
      </section>

      <section className="bg-arena py-24">
        <div className="container grid items-end gap-10 md:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="label-mono text-coral">¿Y ahora?</p>
            <h2 className="display-lg mt-3 text-tinta">
              Cuéntame tu idea, <span className="serif-italic text-petroleo">yo pongo el café.</span>
            </h2>
          </div>
          <Link
            to="/contact"
            className="group flex items-center justify-between gap-6 rounded-full bg-coral px-8 py-5 text-lg font-semibold text-arena shadow-[0_14px_30px_-12px_rgba(231,111,81,0.9)] transition-[translate,scale,box-shadow] duration-300 ease-rebote hover:-translate-y-1 hover:shadow-[0_18px_34px_-12px_rgba(231,111,81,0.95)] active:translate-y-0 active:scale-[0.98] active:duration-100"
          >
            Ir al muelle a escribirme
            <FiArrowUpRight className="text-2xl transition-transform duration-300 ease-rebote group-hover:rotate-45" />
          </Link>
        </div>
      </section>
    </>
  );
}
