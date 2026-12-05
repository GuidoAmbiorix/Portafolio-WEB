export type SkillIcon =
  | "html5"
  | "css3"
  | "typescript"
  | "angular"
  | "nextjs"
  | "vue"
  | "flutter"
  | "figma"
  | "tailwind"
  | "ngrx"
  | "docker"
  | "ansible"
  | "linux"
  | "nginx"
  | "grafana";

export interface SkillItem {
  icon: SkillIcon;
  name: string;
  level: string;
  years: string;
}

export const skills: SkillItem[] = [
  { icon: "html5", name: "HTML 5", level: "Avanzado", years: "5+" },
  { icon: "css3", name: "CSS 3", level: "Avanzado", years: "5+" },
  { icon: "typescript", name: "Typescript", level: "Avanzado", years: "3+" },
  { icon: "angular", name: "Angular", level: "Experto", years: "3+" },
  { icon: "nextjs", name: "Next.js", level: "Intermedio", years: "1+" },
  { icon: "vue", name: "Vue", level: "Avanzado", years: "2+" },
  { icon: "flutter", name: "Flutter", level: "Intermedio", years: "1+" },
  { icon: "figma", name: "Figma", level: "Intermedio", years: "2+" },
  { icon: "tailwind", name: "Tailwind", level: "Avanzado", years: "2+" },
  { icon: "ngrx", name: "NGRX", level: "Avanzado", years: "2+" },
  { icon: "docker", name: "Docker", level: "Avanzado", years: "1+" },
  { icon: "ansible", name: "Ansible", level: "Intermedio", years: "1+" },
  { icon: "linux", name: "Linux", level: "Avanzado", years: "1+" },
  { icon: "nginx", name: "Nginx/Traefik", level: "Intermedio", years: "1+" },
  { icon: "grafana", name: "Monitoreo", level: "Intermedio", years: "1+" },
];
