"use client";

import {
  FaHtml5,
  FaCss3,
  FaFigma,
  FaExternalLinkAlt,
  FaDownload,
} from "react-icons/fa";
import {
  SiTailwindcss,
  SiNextdotjs,
  SiTypescript,
  SiAngular,
  SiFlutter,
  SiNgrx,
  SiVuetify,
  SiVuedotjs,
} from "react-icons/si";
import { motion } from "framer-motion";

//Components
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@radix-ui/react-tooltip";

// about data
const about = {
  title: "Acerca de mi",
  description:
    "Soy un programador web con experiencia en el desarrollo de aplicaciones y sistemas complejos utilizando una variedad de tecnologías modernas. Soy una persona en continuo aprendizaje, apasionado por la programación y los retos diarios. A lo largo de mi carrera, he desarrollado y mantenido aplicaciones web robustas y escalables, implementando buenas prácticas de desarrollo y garantizando una experiencia de usuario óptima.",
  info: [
    {
      fieldName: "Nombre",
      fieldValue: "Guido Ambiorix",
    },
    {
      fieldName: "Telefono",
      fieldValue: "(+1) 849-455-5317",
    },
    {
      fieldName: "Experiencia",
      fieldValue: "4+ años",
    },
    {
      fieldName: "Nacionalidad",
      fieldValue: "Dominicana",
    },
    {
      fieldName: "Correo",
      fieldValue: "guidoambiorix@gmail.com",
    },
    {
      fieldName: "Idiomas",
      fieldValue: "Español (Nativo), Inglés (Intermedio)",
    },
  ],
};

// experience data
const experience = {
  icon: "/assets/resume/badge.svg",
  title: "Experiencia",
  description: "",
  items: [
    {
      company: "Junta Central Electoral (JCE)",
      position: "Desarrollador Junior Full Stack",
      duration: "2022 - 2025",
      description:
        "Desarrollo de módulos críticos para procesos electorales, implementación de arquitecturas escalables y colaboración en equipos multidisciplinarios.",
      technologies: ["Angular", ".NET Core", "SQL Server", "NGRX", "Tailwind"],
    },
    {
      company: "Asociacion Dominicana de Rehabilitacion (ADR)",
      position: "Desarrollador Senior Full Stack",
      duration: "2025 - Presente",
      description:
        "Liderazgo en desarrollo de sistemas de gestión de pacientes, implementación de buenas prácticas y arquitectura limpia.",
      technologies: [
        "SQL Server",
        ".Net Core 9",
        "Vue3",
        "Tailwind",
        "Tailwind",
        "Git",
      ],
    },
  ],
};

// educational data
const education = {
  icon: "/assets/resume/cap.svg",
  title: "Educación",
  description: "",
  items: [
    {
      institution: "UNAPEC",
      degree: "Ingenieria en sistemas de computación",
      duration: "2018-2023",
      type: "degree",
      certificateUrl: "#", // Agregar URL real
    },
    {
      institution: "ITLA",
      degree: "Diplomado en Programación Web en Javascript ",
      duration: "2021",
      type: "diploma",
      certificateUrl: "#",
    },
    {
      institution: "Net University",
      degree: "Master Web Apis ASP.NET",
      duration: "2025",
      type: "certificate",
      certificateUrl: "https://www.netuniversity.org/certificates/dfjfxta7og",
    },
    {
      institution: "IBM",
      degree: "Introduction to Software Engineering",
      duration: "2025",
      type: "certificate",
      certificateUrl:
        "https://www.coursera.org/account/accomplishments/verify/MDGKWPOQK8RW",
    },
    {
      institution: "IBM",
      degree: "Introduction to DevOps",
      duration: "2025",
      type: "certificate",
      certificateUrl:
        "https://www.coursera.org/account/accomplishments/verify/6YXZRZNC382M",
    },
    {
      institution: "IBM",
      degree: "Introduction to Agile Development and Scrum",
      duration: "2025",
      type: "certificate",
      certificateUrl:
        "https://www.coursera.org/account/accomplishments/verify/Q65JO5RQE23E",
    },
    {
      institution: "UDEMY",
      degree: "Typescript: Tu Completa Guía y Manual de mano",
      duration: "2022",
      type: "certificate",
      certificateUrl:
        "https://www.udemy.com/certificate/UC-7ac87a03-a579-400d-960a-377e1580b0fc/",
    },
    {
      institution: "UDEMY",
      degree: "RXJS 7 and Observables: Introduction",
      duration: "2023",
      type: "certificate",
      certificateUrl:
        "https://www.udemy.com/certificate/UC-4c0cb1c2-e6ff-4c5e-b48f-c23bd789368f/",
    },
    {
      institution: "UDEMY",
      degree: "The Modern Angular Bootcamp",
      duration: "2023",
      type: "certificate",
      certificateUrl: "#",
    },
    {
      institution: "UDEMY",
      degree: "Microsoft SQL Server Reporting Services (2022 Edition)",
      duration: "2024",
      type: "certificate",
      certificateUrl:
        "https://www.udemy.com/certificate/UC-ec19fa46-00e6-4b13-9206-2dd98bafb301/",
    },
    {
      institution: "UDEMY",
      degree: "Flutter - Móvil: De cero a experto - Edición 2023",
      duration: "2023",
      type: "certificate",
      certificateUrl:
        "https://www.udemy.com/certificate/UC-c9bde16b-5e0b-4309-ba1a-3673812044d9/",
    },
  ],
};

const skills = {
  title: "Habilidades",
  description: "",
  skillList: [
    {
      icon: <FaHtml5 />,
      name: "html 5",
      level: "Avanzado",
      years: "5+",
    },
    {
      icon: <FaCss3 />,
      name: "Css 3",
      level: "Avanzado",
      years: "5+",
    },
    {
      icon: <SiTypescript />,
      name: "Typescript",
      level: "Avanzado",
      years: "3+",
    },
    {
      icon: <SiAngular />,
      name: "Angular",
      level: "Experto",
      years: "3+",
    },
    {
      icon: <SiNextdotjs />,
      name: "Nextjs",
      level: "Intermedio",
      years: "1+",
    },
    {
      icon: <SiVuedotjs />,
      name: "Vue",
      level: "Avanzado",
      years: "2+",
    },
    {
      icon: <SiFlutter />,
      name: "Flutter",
      level: "Intermedio",
      years: "1+",
    },
    {
      icon: <FaFigma />,
      name: "Figma",
      level: "Intermedio",
      years: "2+",
    },
    {
      icon: <SiTailwindcss />,
      name: "Tailwind",
      level: "Avanzado",
      years: "2+",
    },
    {
      icon: <SiNgrx />,
      name: "NGRX",
      level: "Avanzado",
      years: "2+",
    },
  ],
};

function Resume() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{
        opacity: 1,
        transition: { duration: 0.3, ease: "easeOut" },
      }}
      className="min-h-screen flex items-center justify-center py-12 xl:py-0 relative"
    >
      {/* Animated Background - Optimized */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.08, 1],
            rotate: [0, 30, 0],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute -top-1/2 -right-1/2 w-full h-full bg-gradient-to-br from-accent/10 via-cyan/5 to-transparent rounded-full blur-3xl"
          style={{ willChange: "transform" }}
        />
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            rotate: [0, -30, 0],
          }}
          transition={{
            duration: 14,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute -bottom-1/2 -left-1/2 w-full h-full bg-gradient-to-tr from-cyan/10 via-accent/5 to-transparent rounded-full blur-3xl"
          style={{ willChange: "transform" }}
        />
      </div>

      <div className="container mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="text-center mb-8 px-4"
        >
          <h2 className="h2 mb-4">
            Mi{" "}
            <span className="bg-gradient-accent bg-clip-text text-transparent">
              Trayectoria
            </span>
          </h2>
          <p className="text-white/70 max-w-2xl mx-auto text-sm xl:text-base">
            Conoce más sobre mi experiencia profesional, educación y stack
            tecnológico
          </p>
        </motion.div>

        <Tabs
          defaultValue="experience"
          className="flex flex-col xl:flex-row gap-4 xl:gap-8 px-4"
        >
          {/* Tabs List - Responsive Glass Cards */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1, duration: 0.25 }}
            className="w-full xl:w-[280px]"
          >
            <TabsList className="grid grid-cols-2 xl:flex xl:flex-col gap-2 p-2 glass-card h-auto">
              <TabsTrigger
                value="experience"
                className="w-full justify-center xl:justify-start gap-2 xl:gap-3 data-[state=active]:bg-gradient-accent data-[state=active]:text-white data-[state=active]:shadow-glow px-3 xl:px-6 py-3 xl:py-4 rounded-xl transition-all duration-200"
              >
                <span className="text-xl xl:text-2xl">💼</span>
                <span className="font-semibold text-xs xl:text-base">Experiencia</span>
              </TabsTrigger>
              <TabsTrigger
                value="education"
                className="w-full justify-center xl:justify-start gap-2 xl:gap-3 data-[state=active]:bg-gradient-accent data-[state=active]:text-white data-[state=active]:shadow-glow px-3 xl:px-6 py-3 xl:py-4 rounded-xl transition-all duration-200"
              >
                <span className="text-xl xl:text-2xl">🎓</span>
                <span className="font-semibold text-xs xl:text-base">Educación</span>
              </TabsTrigger>
              <TabsTrigger
                value="skills"
                className="w-full justify-center xl:justify-start gap-2 xl:gap-3 data-[state=active]:bg-gradient-accent data-[state=active]:text-white data-[state=active]:shadow-glow px-3 xl:px-6 py-3 xl:py-4 rounded-xl transition-all duration-200"
              >
                <span className="text-xl xl:text-2xl">⚡</span>
                <span className="font-semibold text-xs xl:text-base">Habilidades</span>
              </TabsTrigger>
              <TabsTrigger
                value="about"
                className="w-full justify-center xl:justify-start gap-2 xl:gap-3 data-[state=active]:bg-gradient-accent data-[state=active]:text-white data-[state=active]:shadow-glow px-3 xl:px-6 py-3 xl:py-4 rounded-xl transition-all duration-200"
              >
                <span className="text-xl xl:text-2xl">👨‍💻</span>
                <span className="font-semibold text-xs xl:text-base">Sobre Mí</span>
              </TabsTrigger>
            </TabsList>
          </motion.div>

          {/* Content Area */}
          <div className="flex-1">
            {/* Experience Tab */}
            <TabsContent value="experience" className="mt-0">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {experience.items.map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05, duration: 0.3 }}
                    className="glass-card p-4 xl:p-8 group hover:scale-[1.02] transition-all duration-300 relative overflow-hidden"
                  >
                    {/* Gradient overlay on hover */}
                    <div className="absolute inset-0 bg-gradient-accent opacity-0 group-hover:opacity-10 transition-opacity duration-300" />

                    <div className="relative z-10">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                        <div>
                          <h3 className="text-xl xl:text-2xl font-bold text-white mb-2">
                            {item.position}
                          </h3>
                          <p className="text-cyan text-base xl:text-lg font-semibold">
                            {item.company}
                          </p>
                        </div>
                        <div className="mt-2 md:mt-0">
                          <span className="inline-block px-3 xl:px-4 py-1.5 xl:py-2 rounded-full bg-accent/20 text-accent text-xs xl:text-sm font-semibold border border-accent/30">
                            {item.duration}
                          </span>
                        </div>
                      </div>

                      <p className="text-white/70 leading-relaxed mb-4 text-sm xl:text-base">
                        {item.description}
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {item.technologies.map((tech, i) => (
                          <span
                            key={i}
                            className="px-2.5 xl:px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-white/80 text-xs xl:text-sm"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </TabsContent>

            {/* Education Tab */}
            <TabsContent value="education" className="mt-0">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                {education.items.map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.03, duration: 0.25 }}
                    className="glass-card p-4 xl:p-6 group hover:shadow-glass-hover transition-all duration-300 relative"
                  >
                    <div className="absolute top-3 xl:top-4 right-3 xl:right-4">
                      {item.type === "degree" && (
                        <span className="px-2 xl:px-3 py-0.5 xl:py-1 rounded-full bg-cyan/20 text-cyan text-[10px] xl:text-xs font-semibold border border-cyan/30">
                          Título
                        </span>
                      )}
                      {item.type === "diploma" && (
                        <span className="px-2 xl:px-3 py-0.5 xl:py-1 rounded-full bg-accent/20 text-accent text-[10px] xl:text-xs font-semibold border border-accent/30">
                          Diplomado
                        </span>
                      )}
                      {item.type === "certificate" && (
                        <span className="px-2 xl:px-3 py-0.5 xl:py-1 rounded-full bg-purple-500/20 text-purple-400 text-[10px] xl:text-xs font-semibold border border-purple-500/30">
                          Certificado
                        </span>
                      )}
                    </div>

                    <div className="space-y-3 xl:space-y-4">
                      <div>
                        <span className="text-accent text-xs xl:text-sm font-semibold">
                          {item.duration}
                        </span>
                        <h4 className="text-base xl:text-lg font-bold text-white mt-1 pr-16 xl:pr-20 leading-tight">
                          {item.degree}
                        </h4>
                      </div>

                      <div className="flex items-center gap-2 text-white/60">
                        <span className="w-1.5 xl:w-2 h-1.5 xl:h-2 rounded-full bg-gradient-accent"></span>
                        <p className="text-xs xl:text-sm">{item.institution}</p>
                      </div>

                      {/* Certificate Link */}
                      <motion.a
                        href={item.certificateUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="flex items-center gap-2 text-accent hover:text-cyan transition-colors duration-300 text-sm font-semibold group/link"
                      >
                        <FaExternalLinkAlt className="text-xs" />
                        <span>Ver Certificado</span>
                        <FaDownload className="text-xs opacity-0 group-hover/link:opacity-100 transition-opacity" />
                      </motion.a>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </TabsContent>

            {/* Skills Tab */}
            <TabsContent value="skills" className="mt-0">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
              >
                {skills.skillList.map((skill, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.02, duration: 0.2 }}
                    whileHover={{ y: -8 }}
                    className="glass-card p-4 xl:p-6 flex flex-col items-center gap-2 xl:gap-4 group cursor-pointer"
                  >
                    <TooltipProvider>
                      <Tooltip delayDuration={100}>
                        <TooltipTrigger className="w-full">
                          <motion.div
                            whileHover={{
                              scale: 1.2,
                              rotate: 360,
                            }}
                            transition={{
                              duration: 0.6,
                            }}
                            className="text-3xl xl:text-5xl text-accent group-hover:text-cyan transition-colors duration-300 mb-1 xl:mb-2"
                          >
                            {skill.icon}
                          </motion.div>
                          <p className="text-[10px] xl:text-xs font-semibold text-white capitalize mb-0.5 xl:mb-1">
                            {skill.name}
                          </p>
                          <p className="text-[9px] xl:text-[10px] text-white/40">
                            {skill.years} años
                          </p>
                        </TooltipTrigger>
                        <TooltipContent className="glass-card px-3 xl:px-4 py-1.5 xl:py-2 border-accent/30">
                          <p className="text-xs xl:text-sm font-semibold text-white">
                            {skill.level}
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </motion.div>
                ))}
              </motion.div>
            </TabsContent>

            {/* About Tab */}
            <TabsContent value="about" className="mt-0">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="glass-card p-4 xl:p-8">
                  <h3 className="text-xl xl:text-2xl font-bold text-white mb-3 xl:mb-4">
                    {about.title}
                  </h3>
                  <p className="text-white/70 leading-relaxed text-justify text-sm xl:text-base">
                    {about.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 xl:gap-4">
                  {about.info.map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.03, duration: 0.25 }}
                      className="glass-card p-4 xl:p-6 flex items-center gap-3 xl:gap-4"
                    >
                      <div className="flex-1">
                        <p className="text-accent text-xs xl:text-sm font-semibold mb-0.5 xl:mb-1">
                          {item.fieldName}
                        </p>
                        <p className="text-white font-medium text-sm xl:text-base">
                          {item.fieldValue}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </motion.div>
  );
}

export default Resume;
