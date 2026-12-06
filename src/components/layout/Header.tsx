import { Link } from "react-router-dom";
import { Nav } from "./Nav";
import { MobileNav } from "./MobileNav";

export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="container flex items-center justify-between py-5">
        <Link
          to="/"
          className="group flex items-center gap-3 rounded-full bg-arena/85 py-1.5 pl-1.5 pr-5 shadow-[0_10px_30px_-14px_rgba(16,32,31,0.5)] backdrop-blur-md transition-[scale,box-shadow] duration-300 ease-suave hover:shadow-[0_14px_34px_-14px_rgba(16,32,31,0.6)] active:scale-[0.97] active:duration-100"
          aria-label="Inicio"
        >
          <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-coral text-arena">
            <svg viewBox="0 0 40 40" className="h-6 w-6 transition-transform duration-700 ease-suave group-hover:-translate-x-2">
              <path
                d="M2 24c4-4 8-4 12 0s8 4 12 0 8-4 12 0M2 17c4-4 8-4 12 0s8 4 12 0 8-4 12 0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="leading-none">
            <span className="block font-display text-lg font-extrabold tracking-tight text-petroleo">
              guido<span className="text-coral">.</span>
            </span>
            <span className="label-mono block !text-[0.6rem] text-petroleo/60">18.48°N · 69.93°O</span>
          </span>
        </Link>
        <Nav className="hidden lg:flex" />
        <MobileNav />
      </div>
    </header>
  );
}
