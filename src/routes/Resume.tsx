import { useRef } from "react";
import { FiArrowUpRight } from "react-icons/fi";
import { profile } from "@/data/profile";
import { experience } from "@/data/experience";
import { education } from "@/data/education";
import { skills } from "@/data/skills";
import { skillIcons } from "@/lib/icons";
import { FrameSequencePlayer } from "@/components/scenes/FrameSequencePlayer";
import { ScrollHint, StageItem, StageRail } from "@/components/scenes/SceneStage";
import { useScrollProgress } from "@/lib/useScrollProgress";

interface Chapter {
  roman: string;
  years: string;
  title: string;
  org: string;
  text: string;
  tags: string[];
  spine: string;
}

const [adr, jce] = experience;
const [unapec, itla] = education;

// Orden cronológico: cada libro del librero, un capítulo.
const chapters: Chapter[] = [
  { roman: "I", years: unapec.duration, title: unapec.degree, org: unapec.institution, text: "Donde empezó todo: la base de sistemas, algoritmos y bases de datos que uso cada día.", tags: ["Ingeniería", "Sistemas"], spine: "bg-turquesa" },
  { roman: "II", years: itla.duration, title: itla.degree, org: itla.institution, text: "El salto a la web: JavaScript en serio y mis primeras aplicaciones completas.", tags: ["JavaScript", "Web"], spine: "bg-atardecer" },
  { roman: "III", years: jce.duration, title: jce.position, org: jce.company, text: jce.description, tags: jce.technologies, spine: "bg-coral" },
  { roman: "IV", years: adr.duration, title: adr.position, org: adr.company, text: adr.description, tags: adr.technologies, spine: "bg-petroleo" },
];

const PHASES = chapters.length + 1;
const certs = education.filter((e) => e.type === "certificate");

export function Resume() {
  const section = useRef<HTMLElement>(null);
  const { progress, phase } = useScrollProgress(section, PHASES);

  return (
    <>
      <section ref={section} className="relative" style={{ height: `${PHASES * 90}vh` }}>
        <div className="sticky top-0 h-svh overflow-hidden bg-petroleo">
          <FrameSequencePlayer zona="biblioteca" mode="scroll" progress={progress} className="absolute inset-0 h-full w-full" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-tinta/80 via-tinta/30 to-transparent" />

          <div className="container relative z-10 flex h-full items-center pt-20">
            <div className="relative w-full max-w-xl">
              <StageItem active={phase === 0}>
                <p className="label-mono text-atardecer">02 · La biblioteca · leer</p>
                <h1 className="display-lg mt-4 text-arena">
                  Mi trayectoria, <span className="serif-italic block text-atardecer">libro por libro.</span>
                </h1>
                <p className="mt-6 max-w-md text-lg leading-relaxed text-arena/80">
                  {profile.yearsExperience} de experiencia en cuatro capítulos. Recorre el librero para leerlos.
                </p>
              </StageItem>

              {chapters.map((c, i) => (
                <StageItem key={c.roman} active={phase === i + 1}>
                  <article className="relative overflow-hidden rounded-[1.5rem] bg-arena/95 p-8 pl-12 text-tinta shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)]">
                    <span className={`absolute inset-y-0 left-0 w-5 ${c.spine}`} aria-hidden />
                    <div className="flex items-baseline justify-between gap-4">
                      <p className="label-mono text-coral">Capítulo {c.roman}</p>
                      <p className="font-mono text-sm text-petroleo/70">{c.years}</p>
                    </div>
                    <h2 className="mt-4 font-display text-2xl font-extrabold leading-tight tracking-tight md:text-3xl">{c.title}</h2>
                    <p className="serif-italic mt-1 text-xl text-petroleo">{c.org}</p>
                    <p className="mt-4 leading-relaxed text-tinta/75">{c.text}</p>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {c.tags.map((t) => (
                        <li key={t} className="rounded-full bg-petroleo/10 px-3 py-1 text-xs font-semibold text-petroleo">
                          {t}
                        </li>
                      ))}
                    </ul>
                  </article>
                </StageItem>
              ))}
            </div>
          </div>

          <StageRail count={PHASES} active={phase} labels={["Portada", ...chapters.map((c) => `Cap. ${c.roman}`)]} />
          <ScrollHint show={phase === 0} text="Baja para recorrer el librero" />
        </div>
      </section>

      <section className="bg-arena py-24">
        <div className="container">
          <p className="label-mono text-coral">Apéndice A</p>
          <h2 className="display-lg mt-3 text-tinta">
            Certificaciones <span className="serif-italic text-petroleo">y cursos.</span>
          </h2>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {certs.map((c) => (
              <li key={c.degree}>
                <a
                  href={c.certificateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full flex-col justify-between gap-6 rounded-[1.5rem] bg-arena-dark/60 p-6 ring-1 ring-petroleo/10 transition-[translate,scale,background-color,color,box-shadow] duration-500 ease-suave hover:-translate-y-1 hover:bg-petroleo hover:text-arena hover:shadow-[0_24px_50px_-24px_rgba(11,61,58,0.7)] active:scale-[0.985] active:duration-150"
                >
                  <div className="flex items-center justify-between">
                    <span className="label-mono text-coral transition-colors duration-500 group-hover:text-atardecer">{c.institution}</span>
                    <span className="font-mono text-xs opacity-60">{c.duration}</span>
                  </div>
                  <p className="font-display text-lg font-bold leading-snug">{c.degree}</p>
                  <span className="flex items-center gap-1 text-sm font-semibold text-petroleo transition-colors duration-500 group-hover:text-atardecer">
                    Ver certificado <FiArrowUpRight className="transition-transform duration-300 ease-rebote group-hover:rotate-45" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-petroleo py-24 text-arena">
        <div className="container">
          <p className="label-mono text-turquesa-light">Apéndice B</p>
          <h2 className="display-lg mt-3">
            Mis herramientas <span className="serif-italic text-atardecer">de todos los días.</span>
          </h2>
          <ul className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {skills.map((s) => (
              <li
                key={s.name}
                className="group flex flex-col items-center gap-3 rounded-[1.5rem] bg-petroleo-deep p-6 text-center ring-1 ring-arena/10 transition-[translate,background-color] duration-500 ease-suave hover:-translate-y-1 hover:bg-turquesa"
              >
                <span className="text-4xl text-atardecer transition-[scale,color] duration-500 ease-rebote group-hover:scale-110 group-hover:text-arena">
                  {skillIcons[s.icon]}
                </span>
                <span className="font-semibold">{s.name}</span>
                <span className="label-mono !text-[0.6rem] text-arena/60">
                  {s.level} · {s.years} años
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-arena py-24">
        <div className="container grid gap-12 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="label-mono text-coral">Sobre el autor</p>
            <h2 className="display-lg mt-3 text-tinta">
              Hola otra vez, <span className="serif-italic text-petroleo">soy Guido.</span>
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-tinta/75">{profile.bio}</p>
          </div>
          <dl className="grid content-start gap-3 sm:grid-cols-2">
            {[
              ["Nombre", profile.name],
              ["Experiencia", profile.yearsExperience],
              ["Teléfono", profile.phone],
              ["Correo", profile.email],
              ["Nacionalidad", profile.nationality],
              ["Idiomas", profile.languages],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-arena-dark/60 p-5 ring-1 ring-petroleo/10">
                <dt className="label-mono text-coral">{k}</dt>
                <dd className="mt-1 font-semibold text-tinta">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
