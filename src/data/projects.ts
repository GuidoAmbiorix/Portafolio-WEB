export interface ProjectItem {
  num: string;
  category: string;
  title: string;
  description: string;
  stack: string[];
  image: string;
  live: string;
  github: string;
}

export const projects: ProjectItem[] = [
  {
    num: "01",
    category: "Notion (Clone)",
    title: "Proyecto 1",
    description: "",
    stack: ["Vue", "Pinia", "Daisy UI"],
    image: "/assets/work/NotionClone.png",
    live: "https://heartfelt-wisp-2adbe4.netlify.app",
    github:
      "https://github.com/GuidoAmbiorix/Vue-course/tree/main/06-projects-app",
  },
];
