import { Suspense, useLayoutEffect, useRef } from "react";
import { useLocation, Outlet } from "react-router-dom";
import gsap from "gsap";

const WAVE_PATH =
  "M0,40 C120,10 240,10 360,40 C480,70 600,70 720,40 C840,10 960,10 1080,40 C1200,70 1320,70 1440,40 L1440,1000 L0,1000 Z";

function Wave({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 1440 1000"
      preserveAspectRatio="none"
      className={className}
      aria-hidden
    >
      <path d={WAVE_PATH} fill="currentColor" />
    </svg>
  );
}

/** Al cambiar de página, una ola (turquesa + petróleo) barre la pantalla hacia
 * arriba y destapa la página nueva. Solo destapa: no retrasa la navegación. */
export function PageTransition() {
  const location = useLocation();
  const page = useRef<HTMLDivElement>(null);
  const waves = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useLayoutEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const layers = waves.current?.children;
    if (!page.current || !layers) return;
    window.scrollTo(0, 0);

    if (first.current || reduced) {
      first.current = false;
      gsap.set(layers, { yPercent: 110 });
      return;
    }

    const tl = gsap.timeline();
    tl.set(layers, { yPercent: 0 })
      .fromTo(page.current, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "power3.out" }, 0.35)
      .to(layers, { yPercent: -115, duration: 0.9, ease: "power3.inOut", stagger: 0.08 }, 0.05);
    return () => {
      tl.kill();
    };
  }, [location.pathname]);

  return (
    <>
      <div ref={page} key={location.pathname} className="flex-1">
        <Suspense fallback={<div className="min-h-svh bg-petroleo" />}>
          <Outlet />
        </Suspense>
      </div>
      <div ref={waves} className="pointer-events-none fixed inset-0 z-[90]">
        <Wave className="absolute inset-x-0 -top-[4vh] h-[112vh] w-full text-turquesa" />
        <Wave className="absolute inset-x-0 -top-[4vh] h-[112vh] w-full text-petroleo" />
      </div>
    </>
  );
}
