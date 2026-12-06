import { profile } from "@/data/profile";
import { skills } from "@/data/skills";
import { skillIcons } from "@/lib/icons";
import { FrameSequencePlayer } from "@/components/scenes/FrameSequencePlayer";
import { AchievementWall } from "@/components/AchievementWall";

export function Resume() {
  return (
    <>
      {/* Portada: la cámara entra a la biblioteca una vez y se queda ahí. */}
      <section className="relative h-[78svh] min-h-[520px] overflow-hidden bg-petroleo">
        <FrameSequencePlayer zona="biblioteca" mode="once" play className="absolute inset-0 h-full w-full" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-tinta/80 via-tinta/30 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-petroleo-deep" />
        <div className="container relative z-10 flex h-full items-center pt-20">
          <div className="max-w-xl">
            <p className="label-mono text-atardecer">01 · La biblioteca · leer</p>
            <h1 className="display-lg mt-4 text-arena">
              Mi trayectoria, <span className="serif-italic block text-atardecer">papel por papel.</span>
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-arena/80">
              {profile.yearsExperience} de experiencia y todo lo que he estudiado, clavado en una sola pared.
            </p>
          </div>
        </div>
      </section>

      <AchievementWall />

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
