import { NavLink } from "react-router-dom";
import { zones } from "@/data/zones";
import { cn } from "@/lib/utils";

export function Nav({ className }: { className?: string }) {
  return (
    <nav
      className={cn(
        "items-center gap-1 rounded-full bg-petroleo p-1.5 shadow-[0_10px_30px_-12px_rgba(11,61,58,0.6)]",
        className
      )}
    >
      {zones.map((z) => (
        <NavLink
          key={z.path}
          to={z.path}
          end={z.path === "/"}
          className={({ isActive }) =>
            cn(
              "group relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300 ease-rebote",
              isActive
                ? "bg-arena text-petroleo"
                : "text-arena/80 hover:-translate-y-0.5 hover:text-arena"
            )
          }
        >
          {({ isActive }) => (
            <>
              <span
                className={cn(
                  "font-mono text-[0.65rem] transition-colors",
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
