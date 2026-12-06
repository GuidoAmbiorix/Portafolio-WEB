import { lazy, Suspense, useRef } from "react";
import { Link } from "react-router-dom";
import { FiArrowUpRight, FiDownload } from "react-icons/fi";
import { Social } from "@/components/Social";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { profile, stats } from "@/data/profile";
import { zones } from "@/data/zones";
import { useSplitReveal } from "@/lib/useSplitReveal";

// three.js solo se descarga en la Home, y después del primer pintado.
const IslaDiorama = lazy(() =>
  import("@/components/scenes/IslaDiorama").then((m) => ({ default: m.IslaDiorama }))
);

function SeaLines() {
  // Tres capas de olas que se desplazan a distinta velocidad: parallax barato,
  // todo en CSS (transform), sin JS por frame.
  const layers = [
    { color: "var(--color-turquesa)", dur: "14s", top: "0%", op: 1 },
    { color: "var(--color-turquesa-light)", dur: "9s", top: "18%", op: 0.55 },
    { color: "var(--color-petroleo)", dur: "18s", top: "38%", op: 1 },
  ];
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[6] h-[24vh] overflow-hidden">
      {layers.map((l, i) => (
        <svg
          key={i}
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="absolute left-0 h-full w-[200%] animate-[marea_linear_infinite]"
          style={{ top: l.top, animationDuration: l.dur, opacity: l.op }}
          aria-hidden
        >
          <path
            d="M0,20 C120,8 240,8 360,20 C480,32 600,32 720,20 C840,8 960,8 1080,20 C1200,32 1320,32 1440,20 L1440,120 L0,120 Z"
            fill={l.color}
          />
        </svg>
      ))}
    </div>
  );
}

function IslandPlaceholder() {
  return (
    <svg viewBox="0 0 420 300" className="h-auto w-full animate-[flotar_7s_ease-in-out_infinite]" aria-hidden>
      <ellipse cx="210" cy="250" rx="175" ry="26" fill="var(--color-petroleo)" opacity="0.25" />
      <path d="M40 235 C90 185 330 185 380 235 Z" fill="var(--color-arena-dark)" />
      <path d="M70 232 C120 205 300 205 350 232 Z" fill="#e4d3ac" />
      <path d="M208 230 C200 170 205 120 222 80" stroke="#7a5230" strokeWidth="9" fill="none" strokeLinecap="round" />
      <g fill="var(--color-turquesa)">
        <path d="M222 80 C185 60 150 70 128 95 C165 82 195 84 222 80Z" />
        <path d="M222 80 C258 58 296 66 316 92 C280 80 250 82 222 80Z" />
        <path d="M222 80 C205 45 180 30 150 32 C185 44 205 60 222 80Z" />
        <path d="M222 80 C242 44 268 30 298 34 C262 46 240 62 222 80Z" />
      </g>
      <rect x="262" y="196" width="46" height="30" rx="4" fill="var(--color-coral)" />
      <path d="M256 198 L285 178 L314 198Z" fill="var(--color-petroleo)" />
      <circle cx="120" cy="222" r="7" fill="#2b1a10" />
      <path d="M112 222 q-8 -3 -10 -10" stroke="#b5652b" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

// Mientras carga la escena 3D, o si el navegador no puede con WebGL.
const placeholder = (
  <div className="relative z-[5] mx-auto h-[56vh] w-full max-w-lg px-8 lg:absolute lg:right-[6%] lg:top-1/2 lg:h-auto lg:w-[40%] lg:max-w-none lg:-translate-y-1/2">
    <IslandPlaceholder />
  </div>
);

export function Home() {
  const hero = useRef<HTMLElement>(null);
  useSplitReveal(hero);

  return (
    <>
      <section
        ref={hero}
        className="relative min-h-svh overflow-hidden bg-[linear-gradient(180deg,#f7f1e5_0%,#f9dcb8_42%,#f4a259_68%,#e76f51_100%)]"
      >
        {/* Sol poniéndose detrás del horizonte */}
        <div className="absolute bottom-[18vh] left-1/2 h-[46vmin] w-[46vmin] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,#fff3dc_0%,#fbc98e_45%,transparent_70%)] opacity-90" />

        <div className="pointer-events-none container relative z-10 grid items-center gap-10 pb-6 pt-32 lg:min-h-svh lg:grid-cols-[1.1fr_1fr] lg:pb-[24vh]">
          <div className="pointer-events-auto">
            <p className="label-mono mb-6 flex items-center gap-3 text-petroleo">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-coral opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-coral" />
              </span>
              {profile.availability} · Full stack · DevOps
            </p>

            <h1 className="display-xl text-tinta" data-split>
              Hola, soy Guido.
            </h1>
            <p className="serif-italic mt-2 text-[clamp(2rem,5vw,4.5rem)] leading-none text-petroleo" data-split>
              Bienvenido a mi isla.
            </p>

            <p className="mt-8 max-w-xl text-lg leading-relaxed text-tinta/75" data-split>
              Programo, juego, leo y no trabajo sin música.
              Construyo aplicaciones web de punta a punta — y la infraestructura
              que las mantiene vivas.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a
                href={profile.cvUrl}
                download="cv.pdf"
                className="group flex items-center gap-3 rounded-full bg-coral px-7 py-4 font-semibold text-arena shadow-[0_14px_30px_-12px_rgba(231,111,81,0.9)] transition-[translate,scale,box-shadow] duration-300 ease-rebote hover:-translate-y-1 hover:shadow-[0_18px_34px_-12px_rgba(231,111,81,0.95)] active:translate-y-0 active:scale-[0.97] active:duration-100"
              >
                Descargar CV
                <FiDownload className="transition-transform duration-300 ease-rebote group-hover:translate-y-0.5" />
              </a>
              <Link
                to="/services"
                className="group flex items-center gap-2 rounded-full border-2 border-petroleo px-7 py-3.5 font-semibold text-petroleo transition-[background-color,color,scale] duration-300 ease-suave hover:bg-petroleo hover:text-arena active:scale-[0.97] active:duration-100"
              >
                Explorar la isla
                <FiArrowUpRight className="transition-transform duration-300 ease-rebote group-hover:rotate-45" />
              </Link>
              <Social
                containerStyles="flex gap-2"
                iconStyles="flex h-12 w-12 items-center justify-center rounded-full bg-arena/70 text-lg text-petroleo transition-[translate,scale,background-color,color] duration-300 ease-rebote hover:-translate-y-1 hover:bg-petroleo hover:text-arena active:translate-y-0 active:scale-[0.97] active:duration-100"
              />
            </div>
          </div>

        </div>

        {/* La isla 3D: detrás del texto en desktop (encuadrada a la derecha),
            debajo del texto en móvil. Mientras carga, la silueta en SVG. */}
        <ErrorBoundary fallback={placeholder}>
          <Suspense fallback={placeholder}>
            <IslaDiorama className="relative z-[5] h-[62vh] w-full lg:absolute lg:inset-0 lg:h-full" />
          </Suspense>
        </ErrorBoundary>

        <p className="label-mono pointer-events-none absolute bottom-[27vh] right-[8%] z-[7] hidden rounded-full bg-petroleo/80 px-4 py-2 text-arena backdrop-blur-sm lg:block">
          Toca una zona para visitarla ↗
        </p>

        <SeaLines />

        <dl className="absolute inset-x-0 bottom-6 z-10">
          <div className="container flex flex-wrap gap-x-10 gap-y-2 text-arena">
            {stats.map((s) => (
              <div key={s.text} className="flex items-baseline gap-2">
                <dt className="font-display text-3xl font-extrabold">
                  {s.num}
                  {s.suffix}
                </dt>
                <dd className="label-mono text-arena/75">{s.text}</dd>
              </div>
            ))}
          </div>
        </dl>
      </section>

      <section className="bg-petroleo py-24 text-arena">
        <div className="container">
          <p className="label-mono text-turquesa-light">Mapa de la isla</p>
          <h2 className="display-lg mt-3 max-w-3xl">
            Cuatro rincones, <span className="serif-italic text-atardecer">una misma vibra.</span>
          </h2>

          <ul className="mt-14 grid gap-4 md:grid-cols-3">
            {zones.slice(1).map((z) => (
              <li key={z.path}>
                <Link
                  to={z.path}
                  className="group flex h-full flex-col rounded-[1.75rem] bg-petroleo-deep p-7 ring-1 ring-arena/10 transition-[translate,scale,background-color,box-shadow] duration-500 ease-suave hover:-translate-y-1.5 hover:bg-turquesa hover:shadow-[0_24px_50px_-24px_rgba(0,0,0,0.6)] active:scale-[0.985] active:duration-150"
                >
                  <div className="flex items-start justify-between">
                    <span className="font-mono text-sm text-atardecer transition-colors group-hover:text-arena">
                      {z.num}
                    </span>
                    <span className="rounded-full bg-arena/10 px-3 py-1 font-mono text-[0.65rem] uppercase tracking-widest text-arena/80">
                      {z.hobby}
                    </span>
                  </div>
                  <div className="mt-10">
                    <p className="serif-italic text-2xl text-arena/70">{z.zone}</p>
                    <p className="font-display text-3xl font-extrabold">{z.page}</p>
                    <p className="mt-3 text-sm leading-relaxed text-arena/70">{z.blurb}</p>
                  </div>
                  <span className="mt-auto pt-10">
                    <FiArrowUpRight className="text-2xl transition-transform duration-500 ease-suave group-hover:rotate-45" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
