export type AchievementKind = "titulo" | "diplomado" | "especializacion" | "curso" | "sistema" | "experiencia";
export type AchievementArea = "frontend" | "backend" | "datos" | "devops" | "movil" | "ingenieria" | "sistemas";

export interface Achievement {
  id: string;
  title: string;
  issuer: string;
  /** Fecha de expedición, ISO (YYYY-MM-DD): ordena el mural. */
  date: string;
  kind: AchievementKind;
  area: AchievementArea;
  hours?: number;
  note?: string;
  /** Imagen en /assets/logros/<id>.webp (+ <id>-sm.webp). Sin imagen: tarjeta diseñada. */
  image?: boolean;
  url?: string;
  /** Solo sistemas: qué hace y con qué está hecho. */
  summary?: string;
  bullets?: string[];
  stack?: string[];
  /** Etiqueta corta ("Sistema 01", "GPE"), marca de agua y estado del sistema. */
  code?: string;
  mark?: string;
  status?: string;
  /** Periodo a mostrar en lugar del año (p. ej. "nov 2023 – 2024"). */
  period?: string;
  footnote?: string;
}

export const areaLabels: Record<AchievementArea, string> = {
  ingenieria: "Ingeniería",
  frontend: "Frontend",
  backend: "Backend",
  datos: "Datos",
  devops: "DevOps & Cloud",
  movil: "Móvil",
  sistemas: "Sistema",
};

export const kindLabels: Record<AchievementKind, string> = {
  titulo: "Título universitario",
  diplomado: "Diplomado",
  especializacion: "Especialización",
  curso: "Certificado",
  sistema: "Sistema",
  experiencia: "Experiencia",
};

const coursera = (id: string) => `https://www.coursera.org/account/accomplishments/verify/${id}`;
const udemy = (id: string) => `https://www.udemy.com/certificate/${id}/`;
const devtalles = (id: string) => `https://cursos.devtalles.com/certificates/${id}`;

// Orden cronológico (del primero al más reciente).
export const achievements: Achievement[] = [
  { id: "diplomado-js-itla", title: "Diplomado en Programación Web en JavaScript", issuer: "ITLA", date: "2021-07-31", kind: "diplomado", area: "frontend", hours: 64, image: true },
  {
    id: "jce-pasantia",
    title: "Internship Trainee",
    issuer: "JCE",
    date: "2022-03-01",
    period: "mar – jul 2022",
    kind: "experiencia",
    area: "sistemas",
    code: "Pasantía",
    mark: "JCE",
    status: "Mi primer trabajo",
    summary: "Mis primeros pasos profesionales en la Junta Central Electoral.",
    bullets: [
      "Desarrollo de aplicaciones móviles sencillas con Flutter, con interfaces eficientes y fáciles de usar.",
      "Estudio de Angular y MVC en .NET Framework para mantener y actualizar aplicaciones legacy.",
    ],
    stack: ["Flutter", "Angular", ".NET MVC"],
  },
  {
    id: "jce-fullstack",
    title: "Programador Full Stack 1",
    issuer: "JCE",
    date: "2022-07-01",
    period: "jul 2022 – feb 2025",
    kind: "experiencia",
    area: "sistemas",
    code: "Puesto",
    mark: "FS",
    status: "2 años 8 meses",
    summary: "Desarrollo y mantenimiento de aplicaciones web de punta a punta en la Junta Central Electoral.",
    bullets: [
      "Aplicaciones web nuevas: .NET en el backend, SQL para datos y Angular, React y Next.js en el frontend.",
      "Mantenimiento de sistemas legacy en MVC con .NET Framework: estabilidad, rendimiento y actualizaciones.",
      "APIs con .NET Core 7 para comunicar frontend y backend.",
      "Manejo de estado (store) con Angular y Next.js.",
      "Reportes con SQL Server Reporting Services (SSRS).",
      "Análisis de requerimientos y su traducción a soluciones técnicas.",
      "Seguridad con OAuth 2 en aplicaciones .NET Core y Next.js.",
      "Apoyo y guía al equipo, con buenas prácticas y código de calidad.",
    ],
    stack: [".NET Core 7", "Angular", "React", "Next.js", "SQL Server", "SSRS", "OAuth 2"],
  },
  { id: "rxjs", title: "RxJS 7 and Observables: Introduction", issuer: "Udemy", date: "2022-09-05", kind: "curso", area: "frontend", hours: 5.5, image: true, url: udemy("UC-4c0cb1c2-e6ff-4c5e-b48f-c23bd789368f") },
  { id: "typescript", title: "TypeScript: Tu completa guía y manual de mano", issuer: "Udemy", date: "2022-12-14", kind: "curso", area: "frontend", hours: 9, image: true, url: udemy("UC-7ac87a03-a579-400d-960a-377e1580b0fc") },
  { id: "titulo-unapec", title: "Ingeniero de Sistemas de Computación", issuer: "UNAPEC", date: "2023-03-18", kind: "titulo", area: "ingenieria", image: true },
  { id: "angular", title: "The Modern Angular Bootcamp", issuer: "Udemy", date: "2023-07-18", kind: "curso", area: "frontend", hours: 45.5, image: true, url: udemy("UC-c233d733-c59c-4ab0-9907-246c175c8483") },
  { id: "flutter", title: "Flutter — Móvil: De cero a experto", issuer: "Udemy", date: "2023-08-08", kind: "curso", area: "movil", hours: 50.5, image: true, url: udemy("UC-c9bde16b-5e0b-4309-ba1a-3673812044d9") },
  { id: "ssrs", title: "Microsoft SQL Server Reporting Services (SSRS) 2022", issuer: "Udemy", date: "2024-05-21", kind: "curso", area: "datos", hours: 5.5, image: true, url: udemy("UC-ec19fa46-00e6-4b13-9206-2dd98bafb301") },
  { id: "node-clean", title: "Node — Autenticación REST con Clean Architecture", issuer: "DevTalles", date: "2024-08-17", kind: "curso", area: "backend", image: true, url: devtalles("ymtltscnbq") },
  { id: "nest", title: "Nest: Desarrollo backend escalable con Node", issuer: "DevTalles", date: "2024-09-17", kind: "curso", area: "backend", image: true, url: devtalles("ssr8lmewnb") },
  {
    id: "jce-gpe",
    title: "GPE — Gestión de Personal Electoral",
    issuer: "JCE",
    date: "2024-12-01",
    period: "nov 2023 – 2024",
    kind: "sistema",
    area: "sistemas",
    code: "GPE",
    mark: "GPE",
    status: "Elecciones 2024",
    summary: "Todo el proceso del personal que trabaja en las elecciones, a nivel internacional.",
    bullets: [
      "Cursos para seleccionar a quienes trabajan en las elecciones.",
      "Pagos al personal electoral.",
      "Todo lo relacionado con la gestión del personal electoral.",
      "Durante el proceso electoral, de noviembre de 2023 a finales de 2024.",
    ],
    stack: ["Angular", ".NET Core", "SQL Server"],
  },
  {
    id: "jce-monitoreo",
    title: "App de monitoreo electoral",
    issuer: "JCE",
    date: "2024-12-02",
    kind: "sistema",
    area: "sistemas",
    code: "App móvil",
    mark: "App",
    status: "Uso interno",
    summary: "Aplicación móvil para monitorear, a nivel interno, cómo iban las elecciones.",
    bullets: ["Desarrollada en equipo.", "Seguimiento interno del avance de las elecciones."],
    stack: ["Flutter", "Dart"],
  },
  { id: "vue", title: "Vue.js — de Cero a Experto: Composition API", issuer: "DevTalles", date: "2025-01-15", kind: "curso", area: "frontend", url: devtalles("bsye2u0bp6") },
  {
    id: "adr-senior",
    title: "Programador Senior",
    issuer: "ADR",
    date: "2025-02-01",
    period: "feb 2025 – hoy",
    kind: "experiencia",
    area: "sistemas",
    code: "Puesto",
    mark: "Sr",
    status: "Actualidad",
    summary: "Diseño y desarrollo los sistemas del nuevo ERP de la Asociación Dominicana de Rehabilitación.",
    bullets: [
      "Sistemas integrados por API entre sí y con Facturación y SAP.",
      "Modelo central de pacientes, profesionales y turnos: una identidad única de paciente para todos los sistemas.",
      "Turnos multisede en tiempo real con SignalR y Redis Streams.",
      "Consultas críticas hasta ~80x más rápidas (de 20 s a 249 ms).",
      "Despliegue en contenedores (Docker Swarm, Harbor, TeamCity) y documentación de API con VitePress.",
    ],
    stack: [".NET 9", "Vue 3", "SQL Server", "SignalR", "Redis", "Docker"],
  },
  { id: "master-web-apis", title: "Master Web APIs ASP.NET", issuer: ".NET University", date: "2025-02-18", kind: "curso", area: "backend", image: true, url: "https://www.netuniversity.org/certificates/dfjfxta7og" },
  { id: "bd-relacionales", title: "Diseño de Bases de Datos Relacionales", issuer: "Udemy", date: "2025-03-01", kind: "curso", area: "datos", hours: 14.5, image: true, url: udemy("UC-93fc0338-4ad2-45b2-8cef-1a31fd38b7b0") },
  { id: "ibm-devops", title: "Introduction to DevOps", issuer: "IBM", date: "2025-03-09", kind: "curso", area: "devops", image: true, url: coursera("6YXZRZNC382M") },
  { id: "ibm-cloud", title: "Introduction to Cloud Computing", issuer: "IBM", date: "2025-03-13", kind: "curso", area: "devops", image: true, url: coursera("TY1AWDFPTBI2") },
  { id: "ibm-agile", title: "Introduction to Agile Development and Scrum", issuer: "IBM", date: "2025-03-15", kind: "curso", area: "ingenieria", note: "Con honores", image: true, url: coursera("Q65JO5RQE23E") },
  { id: "ibm-especializacion", title: "IBM DevOps, Cloud, and Agile Foundations", issuer: "IBM", date: "2025-03-15", kind: "especializacion", area: "devops", note: "3 cursos", image: true, url: "https://www.coursera.org/account/accomplishments/specialization/502WE0EY40F1" },
  { id: "ibm-software-eng", title: "Introduction to Software Engineering", issuer: "IBM", date: "2025-03-18", kind: "curso", area: "ingenieria", image: true, url: coursera("MDGKWPOQK8RW") },
  { id: "ibm-git", title: "Getting Started with Git and GitHub", issuer: "IBM", date: "2025-03-19", kind: "curso", area: "devops", image: true, url: coursera("X8WKR3BXHVL9") },
  { id: "ibm-linux", title: "Hands-on Introduction to Linux Commands and Shell Scripting", issuer: "IBM", date: "2025-03-20", kind: "curso", area: "devops", image: true, url: coursera("F8GMOJPD59D4") },
  {
    id: "adr-ts-rediseno",
    title: "Rediseño de Trabajo Social",
    issuer: "ADR",
    date: "2025-12-01",
    kind: "sistema",
    area: "sistemas",
    code: "Rediseño",
    mark: "TS",
    status: "En producción · legacy",
    summary: "El rediseño del sistema de Trabajo Social, en producción y conectado al sistema legacy.",
    bullets: ["Rediseño completo del sistema.", "En producción, integrado con el sistema legacy."],
    stack: [".NET", "Vue 3", "SQL Server"],
  },

  // 2026: los conocimientos llevados a producción. Siete sistemas del nuevo ERP
  // de la ADR, con la base de datos diseñada desde cero y los datos migrados
  // desde el sistema legacy.
  ...systems(),
];

function systems(): Achievement[] {
  const base = { issuer: "ADR", date: "2026-01-01", kind: "sistema", area: "sistemas" } as const;
  const list: Omit<Achievement, keyof typeof base | "id">[] = [
    {
      title: "Atención al Usuario",
      summary: "El punto de entrada del paciente: del registro a la cita y al turno en pantalla.",
      bullets: [
        "Registro y actualización de pacientes.",
        "Profesionales: alta, horarios, disponibilidad y configuración.",
        "Agenda de citas entre pacientes y profesionales.",
        "Kiosko de check-in y visores de turnos en tiempo real conectados a Redis.",
        "Integración con el call center.",
        "Todo bajo roles y permisos.",
      ],
      stack: [".NET", "Vue 3", "SQL Server", "Redis", "SignalR"],
    },
    {
      title: "Trabajo Social",
      summary: "Evaluaciones socioeconómicas de los pacientes.",
      bullets: [
        "Evaluaciones socioeconómicas completas.",
        "Conectado a la misma cola de turnos: el paciente llega al departamento sin pasos extra.",
      ],
      stack: [".NET", "Vue 3", "SQL Server", "Redis"],
    },
    {
      title: "Sistema Escolar",
      summary: "Los pacientes pueden convertirse en estudiantes y cursar sus materias.",
      bullets: ["Paso de paciente a estudiante sin duplicar datos.", "Inscripción y seguimiento de materias."],
      stack: [".NET", "Vue 3", "SQL Server"],
    },
    {
      title: "Configuración",
      summary: "El núcleo: la configuración central y las colas de Redis por donde pasan todos los sistemas.",
      bullets: ["Manejo de las colas de Redis.", "Todos los demás sistemas se conectan a través de él.", "Configuración central del ecosistema."],
      stack: [".NET", "Redis", "SQL Server"],
    },
    {
      title: "Portal de Aplicaciones",
      summary: "Todas las aplicaciones del ecosistema, reunidas en un solo lugar.",
      bullets: ["Acceso unificado a cada sistema.", "Una sola puerta de entrada para el personal."],
      stack: ["Vue 3", ".NET"],
    },
    {
      title: "Dispositivos",
      summary: "Un servicio de Windows expuesto como API: una sola API para todos los dispositivos.",
      bullets: [
        "Impresora, escáner, huella y firma desde la misma API.",
        "Preparado para sumar cualquier dispositivo nuevo.",
        "Instalación de más de 6 pasos manuales a un solo instalador; captura de firma de ~40 s a inmediata.",
      ],
      stack: [".NET", "Windows Service", "API"],
    },
    {
      title: "Inserción Laboral",
      summary: "Acompaña al candidato en todo el recorrido hasta insertarlo en el ámbito laboral.",
      bullets: ["Seguimiento completo del candidato, de principio a fin.", "Hasta su inserción en un empleo."],
      stack: [".NET", "Vue 3", "SQL Server"],
    },
  ];
  return list.map((sys, i) => ({
    ...base,
    id: `sistema-${i + 1}`,
    code: `Sistema ${String(i + 1).padStart(2, "0")}`,
    mark: String(i + 1),
    status: "En producción",
    footnote: "Base de datos diseñada desde cero y datos migrados desde el sistema legacy.",
    ...sys,
  }));
}
