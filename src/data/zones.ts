export interface Zone {
  path: string;
  num: string;
  page: string;
  zone: string;
  hobby: string;
  blurb: string;
  /** Nombre de la pieza en el GLB de la isla (Zona_<escena>). */
  escena?: "Cabana" | "Biblioteca" | "Bunker" | "Muelle";
}

export const zones: Zone[] = [
  {
    path: "/",
    num: "00",
    page: "Inicio",
    zone: "La isla",
    hobby: "bienvenida",
    blurb: "Donde empieza todo: arena, agua y una buena conexión.",
  },
  // Servicios oculto por ahora: descomentar para volver a mostrarlo.
  // {
  //   path: "/services",
  //   escena: "Cabana",
  //   num: "01",
  //   page: "Servicios",
  //   zone: "La cabaña",
  //   hobby: "programar",
  //   blurb: "Dos monitores frente al mar. Aquí se construye.",
  // },
  {
    path: "/resume",
    escena: "Biblioteca",
    num: "01",
    page: "Trayectoria",
    zone: "La biblioteca",
    hobby: "leer",
    blurb: "Lo que estudié y lo que construí, clavado en una sola pared.",
  },
  // Proyectos oculto por ahora: descomentar para volver a mostrarlo.
  // {
  //   path: "/work",
  //   escena: "Bunker",
  //   num: "03",
  //   page: "Proyectos",
  //   zone: "El búnker",
  //   hobby: "jugar",
  //   blurb: "Selecciona tu reino: lo que he llevado a producción.",
  // },
  // Contacto oculto por ahora: descomentar para volver a mostrarlo.
  // {
  //   path: "/contact",
  //   escena: "Muelle",
  //   num: "03",
  //   page: "Contacto",
  //   zone: "El muelle",
  //   hobby: "música",
  //   blurb: "Pon un disco y cuéntame tu idea.",
  // },
];
