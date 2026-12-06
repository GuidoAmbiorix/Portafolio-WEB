export interface EducationItem {
  institution: string;
  degree: string;
  duration: string;
  type: "degree" | "diploma" | "certificate";
  certificateUrl: string;
}

export const education: EducationItem[] = [
  {
    institution: "UNAPEC",
    degree: "Ingenieria en sistemas de computación",
    duration: "2018-2023",
    type: "degree",
    certificateUrl: "#",
  },
  {
    institution: "ITLA",
    degree: "Diplomado en Programación Web en Javascript",
    duration: "2021",
    type: "diploma",
    certificateUrl: "#",
  },
];
