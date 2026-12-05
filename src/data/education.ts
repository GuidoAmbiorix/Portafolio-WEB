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
];
