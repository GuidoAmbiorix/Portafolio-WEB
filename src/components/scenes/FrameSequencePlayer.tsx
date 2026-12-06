import { useEffect, useRef, type MutableRefObject } from "react";
import escenas from "@/data/escenas.json";

export type Zona = keyof typeof escenas;

/**
 * Reproduce una secuencia pre-renderizada en Blender dibujándola en un canvas
 * 2D (sin three.js: solo `drawImage`). Tres modos:
 *  - scroll: el frame lo decide `progress` (0..1), que controla la página.
 *  - loop:   ida y vuelta a 12 fps; se pausa fuera de pantalla o con la
 *            pestaña oculta, y queda quieto con prefers-reduced-motion.
 *  - once:   frame 0 hasta que `play` se vuelve true; entonces avanza hasta
 *            el final y se queda ahí.
 * En pantallas chicas carga uno de cada dos frames (mitad de peso).
 */
export function FrameSequencePlayer({
  zona,
  mode,
  progress,
  play = false,
  className,
}: {
  zona: Zona;
  mode: "scroll" | "loop" | "once";
  progress?: MutableRefObject<number>;
  play?: boolean;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const images = useRef<HTMLImageElement[]>([]);
  const frame = useRef(0);
  const playing = useRef(play);
  playing.current = play;

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const { frames } = escenas[zona];
    const step = window.innerWidth < 768 && mode !== "once" ? 2 : 1;
    const idx = Array.from({ length: Math.ceil(frames / step) }, (_, i) => Math.min(frames - 1, i * step));
    const n = idx.length;
    let alive = true;
    let drawn = -1;

    const draw = (i: number, force = false) => {
      i = Math.max(0, Math.min(n - 1, Math.round(i)));
      if (i === drawn && !force) return;
      // Si el frame exacto no bajó todavía, el más cercano que sí: mejor un
      // frame viejo que un parpadeo en blanco.
      let k = i;
      while (k > 0 && !(images.current[k]?.complete && images.current[k].naturalWidth)) k--;
      const img = images.current[k];
      if (!img?.complete || !img.naturalWidth) return;
      drawn = i;
      const w = cv.width;
      const h = cv.height;
      const s = Math.max(w / img.naturalWidth, h / img.naturalHeight); // cover
      const dw = img.naturalWidth * s;
      const dh = img.naturalHeight * s;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    };

    images.current = idx.map((f, i) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (alive && (i === 0 || i === Math.round(frame.current))) draw(frame.current, true);
      };
      img.src = `/scenes/${zona}/${String(f).padStart(3, "0")}.webp`;
      return img;
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(cv.clientWidth * dpr);
      cv.height = Math.round(cv.clientHeight * dpr);
      draw(frame.current, true);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "100px" });
    io.observe(cv);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    let last = performance.now();
    let dir = 1;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const dt = (t - last) / 1000;
      last = t;
      if (mode === "scroll") {
        frame.current = (progress?.current ?? 0) * (n - 1);
        draw(frame.current);
      } else if (mode === "loop") {
        if (!visible || document.hidden || reduced) return;
        frame.current += dir * dt * (12 / step);
        if (frame.current >= n - 1) (frame.current = n - 1), (dir = -1);
        if (frame.current <= 0) (frame.current = 0), (dir = 1);
        draw(frame.current);
      } else if (mode === "once") {
        if (!playing.current) {
          frame.current = 0;
        } else if (frame.current < n - 1) {
          frame.current = reduced ? n - 1 : Math.min(n - 1, frame.current + dt * 16);
        }
        draw(frame.current);
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [zona, mode, progress]);

  return <canvas ref={canvas} className={className} aria-hidden />;
}
