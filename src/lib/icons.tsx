import {
  FaHtml5,
  FaCss3,
  FaFigma,
  FaGithub,
  FaLinkedin,
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkedAlt,
  FaCode,
  FaServer,
  FaMobile,
  FaCloud,
} from "react-icons/fa";
import {
  SiTailwindcss,
  SiNextdotjs,
  SiTypescript,
  SiAngular,
  SiFlutter,
  SiNgrx,
  SiVuedotjs,
  SiDocker,
  SiAnsible,
  SiLinux,
  SiNginx,
  SiGrafana,
} from "react-icons/si";
import type { SkillIcon } from "@/data/skills";
import type { ServiceIcon } from "@/data/services";
import type { ContactIcon } from "@/data/contact";

export const skillIcons: Record<SkillIcon, React.ReactNode> = {
  html5: <FaHtml5 />,
  css3: <FaCss3 />,
  typescript: <SiTypescript />,
  angular: <SiAngular />,
  nextjs: <SiNextdotjs />,
  vue: <SiVuedotjs />,
  flutter: <SiFlutter />,
  figma: <FaFigma />,
  tailwind: <SiTailwindcss />,
  ngrx: <SiNgrx />,
  docker: <SiDocker />,
  ansible: <SiAnsible />,
  linux: <SiLinux />,
  nginx: <SiNginx />,
  grafana: <SiGrafana />,
};

export const serviceIcons: Record<ServiceIcon, React.ReactNode> = {
  code: <FaCode className="text-4xl" />,
  server: <FaServer className="text-4xl" />,
  mobile: <FaMobile className="text-4xl" />,
  cloud: <FaCloud className="text-4xl" />,
};

export const contactIcons: Record<ContactIcon, React.ReactNode> = {
  phone: <FaPhoneAlt />,
  email: <FaEnvelope />,
  address: <FaMapMarkedAlt />,
};

export const socialIcons: Record<string, React.ReactNode> = {
  github: <FaGithub />,
  linkedin: <FaLinkedin />,
};
