import { useState } from "react";
import { FiPlay } from "react-icons/fi";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FrameSequencePlayer } from "@/components/scenes/FrameSequencePlayer";
import { contactInfo, contactServiceOptions } from "@/data/contact";
import { profile } from "@/data/profile";
import { contactIcons } from "@/lib/icons";

const field = "!bg-arena/90 !border-petroleo/15 text-tinta placeholder:text-tinta/40 focus:!border-coral";

export function Contact() {
  const [service, setService] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const label = contactServiceOptions.find((o) => o.value === service)?.label ?? "un proyecto";
    const body = [
      `Hola Guido, soy ${f.get("nombre")} ${f.get("apellido")}.`,
      "",
      String(f.get("mensaje") ?? ""),
      "",
      `Correo: ${f.get("correo")}`,
      f.get("telefono") ? `Teléfono: ${f.get("telefono")}` : "",
    ].join("\n");
    // Sin backend: el mensaje sale armado desde el cliente de correo del visitante.
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(`Proyecto: ${label}`)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <section className="relative min-h-svh overflow-hidden bg-petroleo">
      <FrameSequencePlayer zona="muelle" mode="once" play={sent} className="absolute inset-0 h-full w-full" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-tinta/75 via-tinta/35 to-transparent" />

      <div className="container relative z-10 flex min-h-svh flex-col justify-center gap-4 pb-16 pt-32">
        <div className="max-w-xl rounded-[2rem] bg-arena/95 p-8 text-tinta shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] backdrop-blur-md md:p-10">
          <p className="label-mono text-coral">04 · El muelle · música</p>
          <h1 className="display-lg mt-3 !text-[clamp(2rem,4.5vw,3.6rem)]">
            Pon un disco <span className="serif-italic block text-petroleo">y cuéntame tu idea.</span>
          </h1>

          {sent ? (
            <div className="animate-in fade-in slide-in-from-bottom-4 mt-8 space-y-4 duration-500">
              <p className="font-display text-2xl font-bold">¡Ya está sonando!</p>
              <p className="text-tinta/75">
                Se abrió tu correo con el mensaje listo. Si no se abrió, escríbeme directo a{" "}
                <a className="font-semibold text-coral underline" href={`mailto:${profile.email}`}>
                  {profile.email}
                </a>
                . Te respondo pronto.
              </p>
              <button onClick={() => setSent(false)} className="label-mono text-petroleo underline">
                Poner otro disco
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 grid gap-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Input name="nombre" placeholder="Nombre" required className={field} />
                <Input name="apellido" placeholder="Apellido" required className={field} />
                <Input name="correo" type="email" placeholder="Correo electrónico" required className={field} />
                <Input name="telefono" type="tel" placeholder="Teléfono (opcional)" className={field} />
              </div>
              <Select value={service} onValueChange={setService}>
                <SelectTrigger className={`${field} border`}>
                  <SelectValue placeholder="¿Qué disco ponemos? (servicio)" />
                </SelectTrigger>
                <SelectContent className="!bg-arena">
                  <SelectGroup>
                    <SelectLabel className="text-tinta/50">Servicios</SelectLabel>
                    {contactServiceOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value} className="!text-tinta data-[highlighted]:!bg-petroleo/10">
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <Textarea name="mensaje" required placeholder="Cuéntame sobre tu proyecto…" className={`${field} h-40 resize-none`} />
              <button
                type="submit"
                className="group mt-2 flex items-center justify-center gap-3 rounded-full bg-coral px-8 py-4 font-semibold text-arena shadow-[0_14px_30px_-12px_rgba(231,111,81,0.9)] transition-transform duration-300 ease-rebote hover:-translate-y-1"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-arena/20 transition-transform duration-500 group-hover:rotate-[360deg]">
                  <FiPlay />
                </span>
                Poner el disco y enviar
              </button>
            </form>
          )}
        </div>

        {/* Datos en fila compacta bajo el formulario: la derecha queda libre
            para ver el muelle, el tocadiscos y a Red. */}
        <ul className="flex max-w-xl flex-wrap gap-2">
          {contactInfo.map((c) => (
            <li
              key={c.title}
              className="flex items-center gap-3 rounded-2xl bg-tinta/60 py-2 pl-2 pr-4 text-sm text-arena ring-1 ring-arena/10 backdrop-blur-md"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-coral">
                {contactIcons[c.icon]}
              </span>
              <span>
                <span className="label-mono block !text-[0.6rem] text-atardecer">{c.title}</span>
                <span className="font-semibold">{c.description}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
