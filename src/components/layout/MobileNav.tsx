import { useState } from "react";
import { NavLink } from "react-router-dom";
import { zones } from "@/data/zones";
import { cn } from "@/lib/utils";

export function MobileNav({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={cn("lg:hidden", className)}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative z-50 flex h-11 items-center gap-2 rounded-full bg-petroleo px-5 text-sm font-semibold text-arena"
        aria-expanded={open}
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
      >
        <span className="font-mono text-[0.65rem] text-atardecer">{open ? "×" : "≈"}</span>
        {open ? "Cerrar" : "Explorar"}
      </button>

      <div
        className={cn(
          "fixed inset-0 z-40 flex flex-col justify-center gap-2 bg-petroleo px-8 transition-[clip-path] duration-700 ease-[cubic-bezier(0.77,0,0.18,1)]",
          open ? "[clip-path:circle(150%_at_90%_5%)]" : "pointer-events-none [clip-path:circle(0%_at_90%_5%)]"
        )}
      >
        {zones.map((z) => (
          <NavLink
            key={z.path}
            to={z.path}
            end={z.path === "/"}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              cn(
                "flex items-baseline gap-4 border-b border-arena/10 py-4",
                isActive ? "text-atardecer" : "text-arena"
              )
            }
          >
            <span className="font-mono text-xs text-turquesa-light">{z.num}</span>
            <span className="display-lg !text-5xl">{z.page}</span>
            <span className="serif-italic ml-auto text-lg text-arena/60">{z.zone}</span>
          </NavLink>
        ))}
      </div>
    </div>
  );
}
