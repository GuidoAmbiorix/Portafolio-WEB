import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { FiArrowLeft, FiArrowUpRight, FiChevronLeft, FiChevronRight, FiX, FiZoomIn } from "react-icons/fi";
import { achievements, areaLabels, kindLabels, type Achievement } from "@/data/achievements";
import { setScrollLocked } from "@/lib/useSmoothScroll";
import { cn } from "@/lib/utils";

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const fmtDate = (iso: string) => `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
const isFile = (a: Achievement) => a.kind === "sistema" || a.kind === "experiencia";
const when = (a: Achievement) => (isFile(a) ? (a.period ?? a.date.slice(0, 4)) : fmtDate(a.date));
// Cada institución con su papel: petróleo para la ADR, azul para la JCE.
const PAPER: Record<string, string> = {
  ADR: "bg-[linear-gradient(150deg,#0b3d3a_0%,#072826_100%)]",
  JCE: "bg-[linear-gradient(150deg,#123a6b_0%,#0a2243_100%)]",
};
// Cada tipo de logro tiene su color de acento (brillo al pasar el mouse).
type Group = "titulo" | "certificado" | "experiencia" | "sistema";
const GROUPS: Record<Group, { label: string; glow: string; dot: string }> = {
  titulo: { label: "Títulos", glow: "rgba(246,196,83,0.95)", dot: "bg-[#f6c453]" },
  certificado: { label: "Certificados", glow: "rgba(92,196,181,0.95)", dot: "bg-turquesa-light" },
  experiencia: { label: "Experiencia", glow: "rgba(244,162,89,0.95)", dot: "bg-atardecer" },
  sistema: { label: "Sistemas", glow: "rgba(231,111,81,0.95)", dot: "bg-coral" },
};
const groupOf = (a: Achievement): Group =>
  a.kind === "titulo" || a.kind === "diplomado" ? "titulo" : a.kind === "experiencia" ? "experiencia" : a.kind === "sistema" ? "sistema" : "certificado";
const FEATURED = new Set(["titulo", "diplomado", "especializacion"]);

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Ficha de un sistema construido: expediente en papel petróleo. */
function SystemPaper({ a, className, hideStatus }: { a: Achievement; className?: string; hideStatus?: boolean }) {
  return (
    <div className={cn("relative flex aspect-[4/3] w-full flex-col justify-between overflow-hidden p-5 text-arena", PAPER[a.issuer] ?? PAPER.ADR, className)}>
      <span aria-hidden className="absolute -right-3 -top-6 font-display text-[7rem] font-extrabold leading-none text-arena/[0.06]">{a.mark}</span>
      <span className="flex items-center justify-between gap-2">
        <span className="label-mono !text-[0.6rem] text-turquesa-light">
          {a.code} · {a.issuer}
        </span>
        <span className={cn("flex items-center gap-1.5 whitespace-nowrap rounded-full bg-turquesa/20", hideStatus && "invisible", "px-2 py-0.5 text-[0.6rem] font-semibold text-turquesa-light")}>
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-turquesa-light" /> {a.status}
        </span>
      </span>
      <div>
        <p className="font-display text-[1.6rem] font-extrabold leading-[1.05]">{a.title}</p>
        <p className="mt-2 line-clamp-2 text-[0.72rem] leading-snug text-arena/70">{a.summary}</p>
      </div>
    </div>
  );
}

/** Tarjeta sin imagen (no hay certificado descargable): papel diseñado. */
function DesignedPaper({ a }: { a: Achievement }) {
  if (isFile(a)) return <SystemPaper a={a} hideStatus />;
  return (
    <div className="flex aspect-[4/3] w-full flex-col justify-between bg-[linear-gradient(135deg,#1d0b33_0%,#3b1466_60%,#5b2a8c_100%)] p-5 text-arena">
      <span className="font-mono text-lg font-bold tracking-tight">{"{dev/talles}"}</span>
      <div>
        <p className="label-mono !text-[0.55rem] text-arena/60">Certificado de cumplimiento</p>
        <p className="mt-1 font-display text-lg font-extrabold leading-tight">{a.title}</p>
      </div>
    </div>
  );
}

function Lightbox({ list, index, onClose, onGo }: { list: Achievement[]; index: number; onClose: () => void; onGo: (i: number) => void }) {
  const a = list[index];
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    setScrollLocked(true);
    requestAnimationFrame(() => setVisible(true));
    closeBtn.current?.focus();
    return () => {
      setScrollLocked(false);
      prevFocus?.focus();
    };
  }, []);

  const close = useCallback(() => {
    setVisible(false);
    window.setTimeout(onClose, reducedMotion() ? 0 : 220);
  }, [onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") onGo((index + 1) % list.length);
      if (e.key === "ArrowLeft") onGo((index - 1 + list.length) % list.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, index, list.length, onGo]);

  const nav = "flex h-11 w-11 items-center justify-center rounded-full bg-arena/10 text-xl text-arena ring-1 ring-arena/15 transition-[background-color,scale] duration-200 hover:bg-arena/20 active:scale-90";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={a.title}
      data-lenis-prevent
      onClick={close}
      className={cn(
        "fixed inset-0 z-[80] flex flex-col items-center justify-center gap-5 bg-tinta/85 p-4 backdrop-blur-md transition-opacity duration-300 sm:p-8",
        visible ? "opacity-100" : "opacity-0"
      )}
    >
      <button ref={closeBtn} onClick={close} aria-label="Cerrar" className={cn(nav, "absolute right-4 top-4 sm:right-8 sm:top-8")}>
        <FiX />
      </button>

      <figure
        key={a.id}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "w-full max-w-4xl transition-[opacity,scale,translate] duration-300 ease-suave",
          visible ? "translate-y-0 scale-100 opacity-100" : "translate-y-4 scale-95 opacity-0"
        )}
      >
        <div className="overflow-hidden rounded-lg bg-arena shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] animate-in fade-in zoom-in-95 duration-300">
          {isFile(a) ? (
            <div className="grid md:grid-cols-[1fr_1.1fr]">
              <SystemPaper a={a} className="md:aspect-auto md:h-full md:p-8" />
              <div className="p-6 text-tinta md:p-8">
                <p className="text-lg font-semibold leading-snug">{a.summary}</p>
                <ul className="mt-4 space-y-2">
                  {a.bullets?.map((b) => (
                    <li key={b} className="flex gap-3 text-sm leading-relaxed text-tinta/80">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
                      {b}
                    </li>
                  ))}
                </ul>
                {a.footnote && <p className="mt-5 text-xs leading-relaxed text-tinta/55">{a.footnote}</p>}
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {a.stack?.map((t) => (
                    <li key={t} className="rounded-full bg-petroleo/10 px-2.5 py-0.5 text-xs font-semibold text-petroleo">{t}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : a.image ? (
            <img src={`/assets/logros/${a.id}.webp`} alt={`Certificado: ${a.title}`} className="max-h-[68svh] w-full object-contain" />
          ) : (
            <DesignedPaper a={a} />
          )}
        </div>
        <figcaption className="mt-5 flex flex-wrap items-end justify-between gap-4 text-arena">
          <div>
            <p className="label-mono text-atardecer">
              {a.issuer} · {when(a)} · {kindLabels[a.kind]}
            </p>
            <p className="mt-1 font-display text-xl font-bold sm:text-2xl">{a.title}</p>
          </div>
          {a.url && (
            <a
              href={a.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-2 rounded-full bg-coral px-5 py-2.5 text-sm font-semibold text-arena transition-[translate,scale] duration-300 ease-rebote hover:-translate-y-0.5 active:scale-95"
            >
              Verificar credencial
              <FiArrowUpRight className="transition-transform duration-300 ease-rebote group-hover:rotate-45" />
            </a>
          )}
        </figcaption>
      </figure>

      <div className="flex items-center gap-4" onClick={(e) => e.stopPropagation()}>
        <button aria-label="Anterior" onClick={() => onGo((index - 1 + list.length) % list.length)} className={nav}>
          <FiChevronLeft />
        </button>
        <span className="font-mono text-sm text-arena/70">
          {index + 1} / {list.length}
        </span>
        <button aria-label="Siguiente" onClick={() => onGo((index + 1) % list.length)} className={nav}>
          <FiChevronRight />
        </button>
      </div>
    </div>
  );
}

// ─── Tablero de logros (gamificado) ──────────────────────────────────────────
// Todas las tarjetas viven en posiciones absolutas y solo cambian su transform:
// pasar de "todo el tablero" a un año es un único movimiento continuo. Al
// entrar en pantalla, los logros se desbloquean en orden cronológico y la barra
// de experiencia se llena hasta el nivel actual.

const BASE_W = 280; // tarjeta a escala 1 (px)
const BASE_H = 290;
const ROWS = 4; // tarjetas por columna en la vista completa
const K0 = 0.48; // escala de cada tarjeta en la vista completa
const TILTS = [-2.2, 1.6, -1, 2.4, -1.7, 0.9, -2.6, 1.3];
const EASE = "cubic-bezier(0.65, 0, 0.25, 1)";

interface Place {
  x: number;
  y: number;
  r: number;
  k: number;
}

const byYear = (() => {
  const m = new Map<string, Achievement[]>();
  achievements.forEach((a) => m.set(a.date.slice(0, 4), [...(m.get(a.date.slice(0, 4)) ?? []), a]));
  return [...m.entries()];
})();
const globalIndex = new Map(achievements.map((a, i) => [a.id, i]));

/** Vista completa: una columna (o varias) por año, de izquierda a derecha. */
const overview = (() => {
  const cw = BASE_W * K0;
  const ch = BASE_H * K0;
  const gapX = 24;
  const gapY = 40;
  const clusterGap = 60;
  const top = 150;
  const margin = 70;
  const clusters = byYear.map(([year, items]) => {
    const cols = Math.ceil(items.length / ROWS);
    return { year, items, cols, w: cols * cw + (cols - 1) * gapX };
  });
  const total = clusters.reduce((s, c) => s + c.w, 0) + clusterGap * (clusters.length - 1);
  const width = total + margin * 2;
  const height = top + ROWS * (ch + gapY) - gapY + 50;
  let cx = margin;
  const cards = new Map<string, Place>();
  const notes = new Map<string, Place>();
  clusters.forEach((c) => {
    notes.set(c.year, { x: cx + c.w / 2 - 80, y: 40, r: 0, k: 1 });
    c.items.forEach((a, i) => {
      const g = globalIndex.get(a.id)!;
      // Por columnas (de arriba abajo), en orden cronológico.
      const rows = Math.ceil(c.items.length / c.cols);
      const col = Math.floor(i / rows);
      const row = i % rows;
      cards.set(a.id, {
        x: cx + col * (cw + gapX) + (((g * 37) % 11) - 5),
        y: top + row * (ch + gapY) + (((g * 53) % 13) - 6),
        r: TILTS[g % TILTS.length],
        k: K0,
      });
    });
    cx += c.w + clusterGap;
  });
  return { cards, notes, width, height };
})();
const BOARD_W = overview.width; // tablero completo, en unidades virtuales
const BOARD_H = overview.height;

/** Vista de un año: sus tarjetas grandes, en cuadrícula centrada (px reales). */
function focusLayout(items: Achievement[], frameW: number) {
  const n = items.length;
  const narrow = frameW < 640;
  const cols = narrow ? Math.min(n, 2) : n <= 5 ? n : n <= 8 ? 4 : 6; // filas parejas, sin tarjetas huérfanas
  const pad = narrow ? 16 : 36;
  const gapX = narrow ? 14 : 28;
  const gapY = narrow ? 22 : 36;
  const cardW = Math.min(330, (frameW - pad * 2 - gapX * (cols - 1)) / cols);
  const k = cardW / BASE_W;
  const rows = Math.ceil(n / cols);
  const gridW = cols * cardW + gapX * (cols - 1);
  const x0 = (frameW - gridW) / 2;
  const y0 = pad + 8;
  const cards = new Map<string, Place>();
  items.forEach((a, i) => {
    cards.set(a.id, {
      x: x0 + (i % cols) * (cardW + gapX),
      y: y0 + Math.floor(i / cols) * (BASE_H * k + gapY),
      r: 0,
      k,
    });
  });
  return { cards, height: y0 + rows * (BASE_H * k + gapY) - gapY + pad + 12 };
}

function Card({ a, mode, hidden, fresh, dim }: { a: Achievement; mode: "overview" | "focus"; hidden: boolean; fresh: boolean; dim: boolean }) {
  const [loaded, setLoaded] = useState(!a.image);
  const g = GROUPS[groupOf(a)];
  return (
    <span
      className={cn(
        "relative block overflow-hidden rounded-xl bg-arena p-2 pb-0 ring-1 ring-tinta/5 transition-[box-shadow,filter,opacity] duration-500",
        hidden ? "opacity-0 blur-sm" : dim ? "opacity-30 saturate-50" : "opacity-100",
        "shadow-[0_14px_24px_-12px_rgba(0,0,0,0.7)] group-hover:shadow-[0_0_0_2px_var(--glow),0_0_40px_-6px_var(--glow),0_26px_40px_-16px_rgba(0,0,0,0.75)]",
        fresh && "animate-[desbloqueo_700ms_cubic-bezier(0.34,1.56,0.64,1)_both]"
      )}
      style={{ "--glow": g.glow } as CSSProperties}
    >
      <span className="relative block overflow-hidden rounded-md bg-arena-dark">
        {a.image ? (
          <img
            src={`/assets/logros/${a.id}-sm.webp`}
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
            onLoad={() => setLoaded(true)}
            className={cn(
              "aspect-[4/3] w-full object-cover transition-[opacity,scale] duration-700 ease-suave group-hover:scale-[1.05]",
              loaded ? "opacity-100" : "opacity-0"
            )}
          />
        ) : (
          <DesignedPaper a={a} />
        )}
        {/* Destello: cruza la tarjeta al pasar el mouse y cuando aparece. */}
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 bg-[linear-gradient(105deg,transparent_35%,rgba(255,255,255,0.55)_50%,transparent_65%)] bg-[length:250%_100%] bg-[position:150%_0] transition-[background-position] duration-[900ms] ease-out group-hover:bg-[position:-60%_0]",
            fresh && "animate-[brillo_900ms_ease-out_200ms_both]"
          )}
        />
        {FEATURED.has(a.kind) && (
          <span className="label-mono absolute left-2 top-2 rounded-full bg-tinta/80 px-2.5 py-1 !text-[0.6rem] text-arena backdrop-blur-sm">{kindLabels[a.kind]}</span>
        )}
        {mode === "focus" && (
          <span className="absolute bottom-2 right-2 flex h-9 w-9 scale-75 items-center justify-center rounded-full bg-tinta/80 text-arena opacity-0 backdrop-blur-sm transition-[opacity,scale] duration-300 ease-rebote group-hover:scale-100 group-hover:opacity-100">
            <FiZoomIn />
          </span>
        )}
      </span>
      <span className="relative block h-[85px]">
        {/* De lejos: quién y cuándo, en letra grande (se lee aun pequeño). */}
        <span className={cn("absolute inset-0 flex items-center justify-between gap-2 px-1 transition-opacity duration-500", mode === "overview" ? "opacity-100" : "opacity-0")}>
          <span className="truncate font-display text-[1.55rem] font-extrabold text-tinta">{a.issuer}</span>
          <span className="flex items-center gap-2 font-mono text-[1.3rem] font-bold text-tinta/50">
            <span className={cn("h-3 w-3 rounded-full", g.dot)} />
            {a.date.slice(2, 4)}'
          </span>
        </span>
        {/* De cerca: el detalle completo. */}
        <span className={cn("absolute inset-0 flex flex-col justify-center px-1 transition-opacity duration-500", mode === "focus" ? "opacity-100 delay-300" : "opacity-0")}>
          <span className="flex items-center justify-between gap-2">
            <span className="label-mono flex items-center gap-1.5 !text-[0.6rem] text-coral">
              <span className={cn("h-1.5 w-1.5 rounded-full", g.dot)} />
              {a.issuer}
            </span>
            <span className="font-mono text-[0.68rem] text-petroleo/60">{when(a)}</span>
          </span>
          <span className="mt-1 line-clamp-2 font-display text-[0.95rem] font-bold leading-snug text-tinta">{a.title}</span>
          <span className="mt-1.5 flex flex-wrap gap-1">
            <span className="rounded-full bg-petroleo/10 px-2 py-px text-[0.62rem] font-semibold text-petroleo">{a.status ?? areaLabels[a.area]}</span>
            {a.hours && <span className="rounded-full bg-arena-dark px-2 py-px text-[0.62rem] font-medium text-tinta/70">{a.hours} h</span>}
            {a.note && <span className="rounded-full bg-atardecer/30 px-2 py-px text-[0.62rem] font-semibold text-[#8a4a12]">★ {a.note}</span>}
          </span>
        </span>
      </span>
    </span>
  );
}

/** Tablero de logros: todo a la vista, apareciendo en orden cronológico. Al
 * elegir un año, la cámara se acerca a sus tarjetas. */
export function AchievementWall() {
  const wrap = useRef<HTMLDivElement>(null);
  const [frameW, setFrameW] = useState(1200);
  const [year, setYear] = useState<string | null>(null);
  const [hoverYear, setHoverYear] = useState<string | null>(null);
  const [hoverGroup, setHoverGroup] = useState<Group | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  // Cuántas tarjetas han aparecido (la secuencia arranca al ver el tablero).
  const [revealed, setRevealed] = useState(0);

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => setFrameW(el.clientWidth); // interior del marco
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Secuencia de aparición: una vez, cuando el tablero entra en pantalla.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const step = reducedMotion() ? 25 : 85;
        let n = 0;
        timer = window.setInterval(() => {
          n += 1;
          setRevealed(n);
          if (n >= achievements.length) window.clearInterval(timer);
        }, step);
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  // Esc vuelve a la vista completa (si la vista ampliada no está abierta).
  useEffect(() => {
    if (!year || open !== null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setYear(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [year, open]);

  const fit = Math.max(frameW / BOARD_W, 0.5); // en móvil el tablero se desliza
  const focusItems = useMemo(() => (year ? byYear.find(([y]) => y === year)![1] : []), [year]);
  const focus = useMemo(() => (year ? focusLayout(focusItems, frameW) : null), [year, focusItems, frameW]);
  const boardW = focus ? frameW : BOARD_W * fit;
  const boardH = focus ? focus.height : BOARD_H * fit;

  const placeOf = (a: Achievement): Place & { visible: boolean } => {
    if (focus) {
      const p = focus.cards.get(a.id);
      if (p) return { ...p, visible: true };
      const o = overview.cards.get(a.id)!;
      return { x: o.x * fit, y: o.y * fit, r: o.r, k: o.k * fit * 0.6, visible: false };
    }
    const o = overview.cards.get(a.id)!;
    return { x: o.x * fit, y: o.y * fit, r: o.r, k: o.k * fit, visible: true };
  };

  // Contadores que suben a medida que aparecen las tarjetas.
  const shown = achievements.slice(0, revealed);
  const stats = (Object.keys(GROUPS) as Group[]).map((k) => ({ k, n: shown.filter((a) => groupOf(a) === k).length }));

  const tab = (on: boolean) =>
    cn(
      "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-[background-color,color,box-shadow,scale,translate] duration-300 ease-suave hover:-translate-y-0.5 active:scale-95",
      on ? "bg-arena text-petroleo shadow-[0_8px_20px_-10px_rgba(0,0,0,0.6)]" : "bg-arena/10 text-arena ring-1 ring-arena/15 hover:bg-arena/20"
    );

  return (
    <section className="relative overflow-hidden bg-petroleo-deep py-24 text-arena">
      <div className="container relative">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <p className="label-mono text-turquesa-light">Expediente</p>
            <h2 className="display-lg mt-3">
              Mural <span className="serif-italic text-atardecer">de logros.</span>
            </h2>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-arena/70">
              Lo que estudié, dónde trabajé y lo que construí, en orden. Elige un año para verlo de cerca.
            </p>
          </div>

          {/* Contadores por tipo: al pasar el mouse resaltan sus tarjetas. */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {stats.map(({ k, n }) => (
              <button
                key={k}
                onMouseEnter={() => setHoverGroup(k)}
                onMouseLeave={() => setHoverGroup(null)}
                onFocus={() => setHoverGroup(k)}
                onBlur={() => setHoverGroup(null)}
                className={cn(
                  "group rounded-2xl px-4 py-3 text-left ring-1 transition-[background-color,box-shadow,translate] duration-300 ease-suave hover:-translate-y-1",
                  hoverGroup === k ? "bg-arena/10 ring-arena/30" : "bg-arena/[0.04] ring-arena/10"
                )}
                style={{ "--glow": GROUPS[k].glow } as CSSProperties}
              >
                <span className="block font-display text-4xl font-extrabold tabular-nums">{n}</span>
                <span className="label-mono mt-1 flex items-center gap-1.5 !text-[0.6rem] text-arena/60">
                  <span className={cn("h-2 w-2 rounded-full transition-transform duration-300 group-hover:scale-150", GROUPS[k].dot)} />
                  {GROUPS[k].label}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-2" role="group" aria-label="Elegir año">
          <button onClick={() => setYear(null)} aria-pressed={!year} className={tab(!year)}>
            {year ? <FiArrowLeft /> : null}
            Todo el mural
          </button>
          {byYear.map(([y, items]) => (
            <button
              key={y}
              onClick={() => setYear(y)}
              onMouseEnter={() => setHoverYear(y)}
              onMouseLeave={() => setHoverYear(null)}
              aria-pressed={year === y}
              className={tab(year === y)}
            >
              {y}
              <span className={cn("font-mono text-[0.65rem]", year === y ? "text-coral" : "text-atardecer/80")}>{items.length}</span>
            </button>
          ))}
        </div>

        <div className="relative mt-8">
          {/* Panel del tablero: pantalla de juego con cuadrícula y brillo. */}
          <div
            ref={wrap}
            className={cn(
              "group/panel relative rounded-[1.75rem] bg-[radial-gradient(ellipse_at_top,#145650_0%,#0b3d3a_45%,#072826_100%)] ring-1 ring-turquesa/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),inset_0_0_80px_rgba(0,0,0,0.45),0_40px_80px_-40px_rgba(0,0,0,0.9)]",
              !focus && frameW / BOARD_W < 0.5 ? "overflow-x-auto overflow-y-hidden" : "overflow-hidden"
            )}
            style={{ height: boardH + 20, transition: `height 900ms ${EASE}` }}
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
              e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
            }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 [background:radial-gradient(520px_circle_at_var(--mx)_var(--my),rgba(92,196,181,0.16),transparent_60%)] group-hover/panel:opacity-100"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-60 [background-image:linear-gradient(rgba(92,196,181,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(92,196,181,0.08)_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_85%)]"
            />
            <div className="relative" style={{ width: boardW, height: boardH, margin: 10 }}>
              {/* Etiqueta de cada año (solo en la vista completa). */}
              {byYear.map(([y, items]) => {
                const n = overview.notes.get(y)!;
                const ready = items.every((a) => globalIndex.get(a.id)! < revealed);
                return (
                  <button
                    key={y}
                    onClick={() => setYear(y)}
                    onMouseEnter={() => setHoverYear(y)}
                    onMouseLeave={() => setHoverYear(null)}
                    tabIndex={focus ? -1 : 0}
                    aria-hidden={!!focus}
                    aria-label={`Acercarse a ${y}`}
                    className={cn("group absolute left-0 top-0 origin-top-left", focus ? "pointer-events-none opacity-0" : "opacity-100")}
                    style={{
                      transform: `translate(${n.x * fit}px, ${n.y * fit}px) scale(${fit})`,
                      transition: `transform 900ms ${EASE}, opacity 400ms ease`,
                    }}
                  >
                    <span
                      className={cn(
                        "flex w-[160px] items-end justify-between rounded-2xl px-4 py-3 ring-1 transition-[translate,scale,background-color,color,box-shadow,opacity] duration-500 ease-rebote group-hover:-translate-y-1.5 group-hover:scale-105 group-hover:bg-arena group-hover:text-tinta group-hover:shadow-[0_0_30px_-6px_rgba(92,196,181,0.8)]",
                        ready ? "bg-arena/10 text-arena ring-arena/25" : "bg-transparent text-arena/30 ring-arena/10",
                        hoverYear === y && "-translate-y-1.5 bg-arena text-tinta"
                      )}
                    >
                      <span className="font-display text-[2.3rem] font-extrabold leading-none">{y}</span>
                      <span className="label-mono flex items-center gap-1 !text-[0.62rem] opacity-70">
                        {items.length} <FiArrowUpRight className="transition-transform duration-300 group-hover:rotate-45" />
                      </span>
                    </span>
                  </button>
                );
              })}

              {achievements.map((a) => {
                const p = placeOf(a);
                const g = globalIndex.get(a.id)!;
                const hidden = g >= revealed;
                const fresh = !hidden && g === revealed - 1;
                const inYear = year ? focusItems.indexOf(a) : -1;
                const near = !focus && hoverYear === a.date.slice(0, 4);
                const dim = !!hoverGroup && groupOf(a) !== hoverGroup;
                const lift = near || (!!hoverGroup && groupOf(a) === hoverGroup);
                const delay = focus ? Math.max(0, inYear) * 35 : (g % 10) * 14;
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => (focus ? setOpen(inYear) : setYear(a.date.slice(0, 4)))}
                    onMouseEnter={() => !focus && setHoverYear(a.date.slice(0, 4))}
                    onMouseLeave={(e) => {
                      if (!focus) setHoverYear(null);
                      e.currentTarget.style.setProperty("--rx", "0deg");
                      e.currentTarget.style.setProperty("--ry", "0deg");
                    }}
                    onPointerMove={(e) => {
                      // Inclinación 3D hacia el cursor.
                      if (reducedMotion() || e.pointerType !== "mouse") return;
                      const r = e.currentTarget.getBoundingClientRect();
                      e.currentTarget.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 14}deg`);
                      e.currentTarget.style.setProperty("--rx", `${-((e.clientY - r.top) / r.height - 0.5) * 14}deg`);
                    }}
                    tabIndex={p.visible ? 0 : -1}
                    aria-hidden={!p.visible}
                    aria-label={focus ? `Ver: ${a.title}` : `${a.title} (${a.date.slice(0, 4)}): acercarse al año`}
                    className={cn("group absolute left-0 top-0 origin-top-left text-left hover:z-20 focus-visible:z-20", !p.visible && "pointer-events-none")}
                    style={
                      {
                        width: BASE_W,
                        opacity: p.visible ? 1 : 0,
                        transform: `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg) scale(${p.k})`,
                        transition: `transform 900ms ${EASE} ${delay}ms, opacity 500ms ease ${p.visible ? delay : 0}ms`,
                        borderRadius: 12,
                      } as CSSProperties
                    }
                  >
                    <span
                      className={cn(
                        "block transition-[translate,rotate,scale,transform] duration-300 ease-suave [transform:perspective(700px)_rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] group-hover:-translate-y-2 group-hover:scale-[1.06] group-active:scale-[0.97]",
                        lift && "-translate-y-3 scale-[1.04]",
                        !focus && "group-hover:[rotate:calc(var(--r)*-1)]",
                        hidden && "scale-90"
                      )}
                      style={{ "--r": `${p.r}deg` } as CSSProperties}
                    >
                      <Card a={a} mode={focus ? "focus" : "overview"} hidden={hidden} fresh={fresh} dim={dim} />
                    </span>
                  </button>
                );
              })}
            </div>

          </div>
          {!focus && fit * BOARD_W > frameW + 2 && <p className="label-mono mt-3 text-center text-arena/50">Desliza el tablero →</p>}
          {focus && <p className="label-mono mt-3 text-center text-arena/50">Toca una tarjeta para verla completa · Esc para volver</p>}
        </div>
      </div>

      {open !== null && focus && <Lightbox list={focusItems} index={open} onClose={() => setOpen(null)} onGo={setOpen} />}
    </section>
  );
}
