import { useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);

/** Parte en líneas los elementos `[data-split]` dentro de `scope` y los hace
 * entrar desde abajo, uno tras otro. Espera a las fuentes: si se parte antes,
 * los cortes de línea quedan mal al cargar la tipografía final. */
export function useSplitReveal(scope: RefObject<HTMLElement | null>, delay = 0.2) {
  useLayoutEffect(() => {
    const el = scope.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const targets = el.querySelectorAll<HTMLElement>("[data-split]");
    gsap.set(targets, { visibility: "hidden" });

    let splits: SplitText[] = [];
    let alive = true;
    document.fonts.ready.then(() => {
      if (!alive) return;
      gsap.set(targets, { visibility: "visible" });
      splits = Array.from(targets).map(
        (t) => new SplitText(t, { type: "lines", mask: "lines", linesClass: "split-line" })
      );
      gsap.from(
        splits.flatMap((s) => s.lines),
        { yPercent: 110, duration: 1, ease: "power4.out", stagger: 0.09, delay }
      );
    });

    return () => {
      alive = false;
      splits.forEach((s) => s.revert());
    };
  }, [scope, delay]);
}
