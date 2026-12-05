import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Tarjeta que se superpone a una escena: una a la vez, con entrada suave.
 * Las inactivas siguen en el DOM (se leen con lector de pantalla y buscadores)
 * pero ocultas visualmente. */
export function StageItem({ active, children, className }: { active: boolean; children: ReactNode; className?: string }) {
  return (
    <div
      aria-hidden={!active}
      className={cn(
        "transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
        active ? "relative translate-y-0 opacity-100 blur-0" : "pointer-events-none absolute inset-x-0 top-1/2 -translate-y-[40%] opacity-0 blur-sm",
        className
      )}
    >
      {children}
    </div>
  );
}

/** Riel de avance: un punto por tramo, el activo alargado. */
export function StageRail({ count, active, labels }: { count: number; active: number; labels?: string[] }) {
  return (
    <ol className="absolute right-6 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-end gap-3 md:flex">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="flex items-center gap-3">
          {labels?.[i] && (
            <span
              className={cn(
                "label-mono !text-[0.6rem] transition-opacity duration-300",
                i === active ? "text-arena opacity-100" : "text-arena/0 opacity-0"
              )}
            >
              {labels[i]}
            </span>
          )}
          <span
            className={cn(
              "h-1.5 rounded-full transition-all duration-500 ease-rebote",
              i === active ? "w-8 bg-atardecer" : i < active ? "w-3 bg-arena/70" : "w-3 bg-arena/25"
            )}
          />
        </li>
      ))}
    </ol>
  );
}

export function ScrollHint({ show, text = "Baja para entrar" }: { show: boolean; text?: string }) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-8 z-20 flex flex-col items-center gap-2 transition-opacity duration-500",
        show ? "opacity-100" : "opacity-0"
      )}
    >
      <span className="label-mono rounded-full bg-tinta/50 px-4 py-1.5 text-arena backdrop-blur-sm">{text}</span>
      <span className="h-8 w-px animate-pulse bg-gradient-to-b from-atardecer to-transparent" />
    </div>
  );
}
