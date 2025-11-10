"use client";

import { Button } from "@/components/ui/button";
import { FiDownload } from "react-icons/fi";

import Social from "@/components/Social";
import Photo from "@/components/Photo";
import Stats from "@/components/Stats";
import { motion } from "framer-motion";

const Home = () => {
  return (
    <>
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{
          opacity: 1,
          y: 0,
          transition: { duration: 0.3, ease: "easeOut" },
        }}
        className="min-h-screen relative pb-12"
      >
        {/* Background gradient blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 right-20 w-72 h-72 bg-accent/20 rounded-full blur-3xl animate-float" />
          <div
            className="absolute bottom-20 left-20 w-96 h-96 bg-cyan/10 rounded-full blur-3xl animate-float"
            style={{ animationDelay: "2s" }}
          />
        </div>

        <div className="container mx-auto h-full relative z-10">
          <div className="flex flex-col xl:flex-row items-center justify-between xl:pt-8 xl:pb-24 gap-8">
            {/* text */}
            <div className="text-center xl:text-left order-2 xl:order-none space-y-6">
              {/* Status Badge */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.3 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card"
              >
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan"></span>
                </span>
                <span className="text-sm font-medium text-secondary">
                  Disponible para proyectos
                </span>
              </motion.div>

              <div>
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.15, duration: 0.3 }}
                  className="text-accent font-semibold tracking-wider text-sm uppercase"
                >
                  Desarrollador Full Stack
                </motion.span>
                <motion.h1
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.3 }}
                  className="h1 mb-6 mt-2"
                >
                  Hola, soy <br />
                  <span className="bg-gradient-accent bg-clip-text text-transparent">
                    Guido Ambiorix
                  </span>
                </motion.h1>
              </div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.25, duration: 0.3 }}
                className="max-w-[500px] mb-9 text-secondary/80 text-lg leading-relaxed"
              >
                Ingeniero especializado en crear aplicaciones web escalables y
                de alto rendimiento. Experiencia comprobada desarrollando
                soluciones empresariales con{" "}
                <span className="text-accent font-semibold">Angular</span>,{" "}
                <span className="text-cyan font-semibold">Vue</span>,{" "}
                <span className="text-accent font-semibold">React</span> y
                tecnologías modernas.
              </motion.p>

              {/* btn and socials */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.3 }}
                className="flex flex-col xl:flex-row items-center gap-6"
              >
                <motion.a
                  whileHover={{
                    scale: 1.05,
                    boxShadow: "0 0 30px rgba(59, 130, 246, 0.6)",
                  }}
                  whileTap={{ scale: 0.95 }}
                  href="/cv.pdf"
                  download="cv.pdf"
                  className="group relative px-8 py-4 rounded-full bg-gradient-accent text-white font-semibold flex items-center gap-3 overflow-hidden shadow-glow transition-all duration-300"
                >
                  <span className="relative z-10">Descargar CV</span>
                  <FiDownload className="text-xl relative z-10 group-hover:animate-bounce" />
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                </motion.a>

                <div className="mb-8 xl:mb-0">
                  <Social
                    containerStyles="flex gap-4"
                    iconStyles="w-11 h-11 glass-card flex justify-center items-center text-accent text-lg hover:bg-accent hover:text-primary hover:shadow-glass-hover transition-all duration-300"
                  />
                </div>
              </motion.div>
            </div>

            {/* photo */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="order-1 xl:order-none mb-8 xl:mb-0"
            >
              <Photo />
            </motion.div>
          </div>
        </div>
        <Stats />
      </motion.section>
    </>
  );
};

export default Home;
