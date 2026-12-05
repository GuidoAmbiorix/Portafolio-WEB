export type ContactIcon = "phone" | "email" | "address";

export interface ContactInfoItem {
  icon: ContactIcon;
  title: string;
  description: string;
}

export const contactInfo: ContactInfoItem[] = [
  { icon: "phone", title: "Telefono", description: "(+1) 849-455-5317" },
  { icon: "email", title: "Correo", description: "guidoambiorix@gmail.com" },
  {
    icon: "address",
    title: "Dirección",
    description:
      "Santo Domingo, km 23, Autopista Duarte, Ciudad Satélite, Manzana 68 #4",
  },
];

export const contactServiceOptions = [
  { value: "frontend", label: "Desarrollo Frontend" },
  { value: "backend", label: "Desarrollo Backend" },
  { value: "mobile", label: "Desarrollo Móvil" },
  { value: "devops", label: "DevOps & Infraestructura" },
  { value: "other", label: "Otro" },
];
