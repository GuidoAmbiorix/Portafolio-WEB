"use client";

import { BsArrowDownRight } from "react-icons/bs";
import { FaCode, FaMobile, FaPalette, FaServer } from "react-icons/fa";
import Link from "next/link";
import { motion } from "framer-motion";

const services = [
  {
    num: "01",
    icon: <FaCode className="text-4xl" />,
    title: "Desarrollo Frontend",
    description:
      "Creación de interfaces modernas y responsivas con Angular, Vue.js, React y Next.js. Implementación de arquitecturas escalables con state management (NGRX, Pinia, Redux).",
    features: [
      "SPA & PWA",
      "Optimización de rendimiento",
      "Testing automatizado",
    ],
    href: "/contact",
  },
  {
    num: "02",
    icon: <FaServer className="text-4xl" />,
    title: "Desarrollo Backend",
    description:
      "Diseño y desarrollo de APIs RESTful robustas y escalables. Integración con bases de datos SQL y optimización de consultas para alto rendimiento.",
    features: [
      "APIs REST",
      "Integración de bases de datos",
      "Arquitectura escalable",
    ],
    href: "/contact",
  },
  {
    num: "03",
    icon: <FaMobile className="text-4xl" />,
    title: "Desarrollo Móvil",
    description:
      "Aplicaciones móviles multiplataforma con Flutter. Desarrollo nativo para iOS y Android con una sola base de código.",
    features: ["Apps multiplataforma", "UI/UX nativo", "Integración con APIs"],
    href: "/contact",
  },
];

const Services = () => {
  return (
    <section className="min-h-screen flex flex-col justify-center py-12 xl:py-0 relative">
      {/* Background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 right-10 w-64 h-64 bg-cyan/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{
            opacity: 1,
            y: 0,
            transition: { duration: 0.3, ease: "easeOut" },
          }}
          className="text-center mb-12"
        >
          <h2 className="h2 mb-4">
            Mis{" "}
            <span className="bg-gradient-accent bg-clip-text text-transparent">
              Servicios
            </span>
          </h2>
          <p className="text-secondary/70 max-w-2xl mx-auto">
            Soluciones tecnológicas completas para llevar tu proyecto al
            siguiente nivel
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {services.map((service, index) => {
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.05, duration: 0.3 }}
                className="glass-card p-8 flex flex-col gap-6 group hover:scale-[1.02] transition-all duration-200"
              >
                {/* top */}
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4">
                    <div className="text-accent">{service.icon}</div>
                    <div className="text-5xl font-extrabold text-outline text-transparent group-hover:text-outline-hover transition-all duration-300">
                      {service.num}
                    </div>
                  </div>
                  <Link
                    href={service.href}
                    className="w-14 h-14 rounded-full bg-gradient-accent flex justify-center items-center group-hover:-rotate-45 transition-all duration-300 shadow-glow"
                  >
                    <BsArrowDownRight className="text-white text-xl" />
                  </Link>
                </div>

                {/* heading */}
                <h3 className="text-3xl font-bold text-secondary group-hover:text-accent transition-all duration-500">
                  {service.title}
                </h3>

                {/* description*/}
                <p className="text-secondary/70 leading-relaxed">
                  {service.description}
                </p>

                {/* features */}
                <ul className="flex flex-wrap gap-2">
                  {service.features.map((feature, i) => (
                    <li
                      key={i}
                      className="px-3 py-1 rounded-full bg-accent/10 border border-accent/30 text-accent text-sm"
                    >
                      {feature}
                    </li>
                  ))}
                </ul>

                {/* border */}
                <div className="border-t border-white/10 w-full"></div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Services;
