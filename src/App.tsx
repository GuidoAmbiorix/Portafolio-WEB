import { lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { RootLayout } from "@/components/layout/RootLayout";
import { Home } from "@/routes/Home";

// La Home entra en el bundle inicial; el resto de zonas se descarga al visitarlas.
const named = <K extends string>(p: Promise<Record<K, React.ComponentType>>, k: K) => p.then((m) => ({ default: m[k] }));
const Resume = lazy(() => named(import("@/routes/Resume"), "Resume"));
const Services = lazy(() => named(import("@/routes/Services"), "Services"));
// const Work = lazy(() => named(import("@/routes/Work"), "Work"));
const Contact = lazy(() => named(import("@/routes/Contact"), "Contact"));

export function App() {
  return (
    <BrowserRouter>
      <Routes>
          <Route element={<RootLayout />}>
            <Route index element={<Home />} />
            <Route path="resume" element={<Resume />} />
            <Route path="services" element={<Services />} />
            {/* <Route path="work" element={<Work />} /> */}
            <Route path="contact" element={<Contact />} />
          </Route>
      </Routes>
    </BrowserRouter>
  );
}
