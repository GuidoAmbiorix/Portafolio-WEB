import { useEffect, useRef, useState, type RefObject } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Avance (0..1) del scroll a través de una sección alta con contenido
 * `sticky`, y en qué tramo va (para mostrar una tarjeta a la vez). El avance
 * va en un ref para no re-renderizar React en cada frame; el tramo sí es
 * estado, porque cambia pocas veces. */
export function useScrollProgress(section: RefObject<HTMLElement | null>, phases: number) {
  const progress = useRef(0);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!section.current) return;
    const st = ScrollTrigger.create({
      trigger: section.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        progress.current = self.progress;
        setPhase(Math.min(phases - 1, Math.floor(self.progress * phases)));
      },
    });
    progress.current = st.progress;
    setPhase(Math.min(phases - 1, Math.floor(st.progress * phases)));
    return () => st.kill();
  }, [section, phases]);

  return { progress, phase };
}
