import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { zones } from "@/data/zones";
import { cn } from "@/lib/utils";

export function MobileNav({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // Se cierra al navegar (también con atrás/adelante del navegador).
  useEffect(() => setOpen(false), [pathname]);

  // Con el menú abierto: la página de atrás no se mueve y Escape lo cierra.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={cn("lg:hidden", className)}>
      <button
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "relative z-50 flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold shadow-[0_10px_30px_-12px_rgba(11,61,58,0.6)] transition-[scale,background-color,color] duration-300 active:scale-95",
          open ? "bg-arena text-petroleo" : "bg-petroleo text-arena"
        )}
        aria-expanded={open}
        aria-controls="menu-movil"
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
      >
        <span
          className={cn(
            "font-mono text-[0.65rem] transition-transform duration-500 ease-suave",
            open ? "text-coral" : "text-atardecer",
            open && "rotate-180"
          )}
        >
          {open ? "×" : "≈"}
        </span>
        {open ? "Cerrar" : "Explorar"}
      </button>

      <nav
        id="menu-movil"
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "fixed inset-0 z-40 flex flex-col justify-center gap-2 bg-petroleo px-8 transition-[clip-path] duration-700 ease-[cubic-bezier(0.77,0,0.18,1)]",
          open ? "[clip-path:circle(150%_at_90%_5%)]" : "pointer-events-none [clip-path:circle(0%_at_90%_5%)]"
        )}
      >
        {zones.map((z, i) => (
          <NavLink
            key={z.path}
            to={z.path}
            end={z.path === "/"}
            onClick={() => setOpen(false)}
            style={{ transitionDelay: open ? `${180 + i * 60}ms` : "0ms" }}
            className={({ isActive }) =>
              cn(
                "flex items-baseline gap-3 border-b border-arena/10 py-4 transition-[opacity,translate,color] duration-500 ease-suave active:text-atardecer",
                open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0",
                isActive ? "text-atardecer" : "text-arena"
              )
            }
          >
            <span className="font-mono text-xs text-turquesa-light">{z.num}</span>
            <span className="display-lg !text-[clamp(2rem,9.5vw,3rem)]">{z.page}</span>
            <span className="serif-italic ml-auto whitespace-nowrap text-base text-arena/60">{z.zone}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
