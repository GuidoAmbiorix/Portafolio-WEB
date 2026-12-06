import { lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { RootLayout } from "@/components/layout/RootLayout";
import { Home } from "@/routes/Home";

// La Home entra en el bundle inicial; el resto de zonas se descarga al visitarlas.
// Si un chunk no baja (típico justo después de un deploy: el HTML viejo pide
// archivos que ya no existen), recarga una vez en vez de dejar la página en blanco.
const RELOAD_KEY = "chunk-reload";
const named = <K extends string>(p: Promise<Record<K, React.ComponentType>>, k: K) =>
  p
    .then((m) => {
      sessionStorage.removeItem(RELOAD_KEY);
      return { default: m[k] };
    })
    .catch((err) => {
      if (!sessionStorage.getItem(RELOAD_KEY)) {
        sessionStorage.setItem(RELOAD_KEY, "1");
        window.location.reload();
        return new Promise<never>(() => {});
      }
      throw err;
    });
const Resume = lazy(() => named(import("@/routes/Resume"), "Resume"));
// const Services = lazy(() => named(import("@/routes/Services"), "Services"));
// const Work = lazy(() => named(import("@/routes/Work"), "Work"));
// const Contact = lazy(() => named(import("@/routes/Contact"), "Contact"));

export function App() {
  return (
    <BrowserRouter>
      <Routes>
          <Route element={<RootLayout />}>
            <Route index element={<Home />} />
            <Route path="resume" element={<Resume />} />
            {/* <Route path="services" element={<Services />} /> */}
            {/* <Route path="work" element={<Work />} /> */}
            {/* <Route path="contact" element={<Contact />} /> */}
          </Route>
      </Routes>
    </BrowserRouter>
  );
}
