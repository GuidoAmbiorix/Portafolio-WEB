import { useLayoutEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { zones } from "@/data/zones";
import { cn } from "@/lib/utils";

export function Nav({ className }: { className?: string }) {
  const { pathname } = useLocation();
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  // La pill activa es una sola pieza que se desliza hasta el link actual,
  // en vez de aparecer/desaparecer en cada uno.
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  const placed = useRef(false);

  useLayoutEffect(() => {
    const measure = () => {
      const i = zones.findIndex((z) => (z.path === "/" ? pathname === "/" : pathname.startsWith(z.path)));
      const el = links.current[i];
      setPill(el ? { x: el.offsetLeft, w: el.offsetWidth } : null);
    };
    measure();
    // La fuente variable cambia el ancho de los links al terminar de cargar.
    document.fonts.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [pathname]);

  useLayoutEffect(() => {
    if (pill) requestAnimationFrame(() => (placed.current = true));
  }, [pill]);

  return (
    <nav
      className={cn(
        "relative items-center gap-1 rounded-full bg-petroleo p-1.5 shadow-[0_10px_30px_-12px_rgba(11,61,58,0.6)]",
        className
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute bottom-1.5 left-0 top-1.5 rounded-full bg-arena shadow-[0_4px_12px_-4px_rgba(0,0,0,0.35)]",
          placed.current && "transition-[translate,width,opacity] duration-500 ease-suave",
          pill ? "opacity-100" : "opacity-0"
        )}
        style={pill ? { translate: `${pill.x}px 0`, width: pill.w } : undefined}
      />
      {zones.map((z, i) => (
        <NavLink
          key={z.path}
          ref={(el) => {
            links.current[i] = el;
          }}
          to={z.path}
          end={z.path === "/"}
          className={({ isActive }) =>
            cn(
              "group relative z-10 flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-300",
              isActive ? "text-petroleo" : "text-arena/75 hover:bg-arena/10 hover:text-arena"
            )
          }
        >
          {({ isActive }) => (
            <>
              <span
                className={cn(
                  "font-mono text-[0.65rem] transition-colors duration-300",
                  isActive ? "text-coral" : "text-atardecer/70 group-hover:text-atardecer"
                )}
              >
                {z.num}
              </span>
              {z.page}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
