export type ServiceIcon = "code" | "server" | "mobile" | "cloud";

export interface ServiceItem {
  num: string;
  icon: ServiceIcon;
  title: string;
  description: string;
  features: string[];
}

export const services: ServiceItem[] = [
  {
    num: "01",
    icon: "code",
    title: "Desarrollo Frontend",
    description:
      "Creación de interfaces modernas y responsivas con Angular, Vue.js, React y Next.js. Implementación de arquitecturas escalables con state management (NGRX, Pinia, Redux).",
    features: [
      "SPA & PWA",
      "Optimización de rendimiento",
      "Testing automatizado",
    ],
  },
  {
    num: "02",
    icon: "server",
    title: "Desarrollo Backend",
    description:
      "Diseño y desarrollo de APIs RESTful robustas y escalables. Integración con bases de datos SQL y optimización de consultas para alto rendimiento.",
    features: [
      "APIs REST",
      "Integración de bases de datos",
      "Arquitectura escalable",
    ],
  },
  {
    num: "03",
    icon: "mobile",
    title: "Desarrollo Móvil",
    description:
      "Aplicaciones móviles multiplataforma con Flutter. Desarrollo nativo para iOS y Android con una sola base de código.",
    features: ["Apps multiplataforma", "UI/UX nativo", "Integración con APIs"],
  },
];
