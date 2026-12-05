export interface ExperienceItem {
  company: string;
  position: string;
  duration: string;
  description: string;
  technologies: string[];
}

export const experience: ExperienceItem[] = [
  {
    company: "Estudio de desarrollo (proyecto propio)",
    position: "Encargado de Infraestructura & DevOps",
    duration: "2026 - Presente",
    description:
      "Diseño y opero, junto a 3 socios, la infraestructura self-hosted del estudio: integración continua con despliegue automatizado, infraestructura como código con Ansible, control de acceso e identidad centralizado, red privada entre servidores, observabilidad (métricas, logs y alertas) y respaldos verificados. Responsable de mantener en producción las plataformas de los clientes del estudio.",
    technologies: [
      "Docker",
      "Ansible",
      "CI/CD",
      "Linux",
      "Nginx/Traefik",
      "Monitoreo",
      "VPN/Redes",
    ],
  },
  {
    company: "Asociacion Dominicana de Rehabilitacion (ADR)",
    position: "Desarrollador Senior Full Stack",
    duration: "2025 - Presente",
    description:
      "Liderazgo en desarrollo de sistemas de gestión de pacientes, implementación de buenas prácticas y arquitectura limpia.",
    technologies: ["SQL Server", ".Net Core 9", "Vue3", "Tailwind", "Git"],
  },
  {
    company: "Junta Central Electoral (JCE)",
    position: "Desarrollador Junior Full Stack",
    duration: "2022 - 2025",
    description:
      "Desarrollo de módulos críticos para procesos electorales, implementación de arquitecturas escalables y colaboración en equipos multidisciplinarios.",
    technologies: ["Angular", ".NET Core", "SQL Server", "NGRX", "Tailwind"],
  },
];
