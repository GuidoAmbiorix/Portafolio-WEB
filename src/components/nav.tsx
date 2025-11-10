"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  {
    name: "Inicio",
    path: "/",
  },
  {
    name: "Servicios",
    path: "/services",
  },
  {
    name: "Resumen",
    path: "/resume",
  },
  // {
  //   name: "Proyectos",
  //   path: "/work",
  // },
  {
    name: "Contacto",
    path: "/contact",
  },
];

const Nav = () => {
  const pathname = usePathname();
  return (
    <nav className="flex gap-8">
      {links.map((link, index) => {
        return (
          <Link
            href={link.path}
            key={index}
            className={`${
              link.path === pathname
                ? "text-accent font-semibold"
                : "text-white/80"
            } capitalize font-medium hover:text-accent transition-all relative group`}
          >
            {link.name}
            <span
              className={`absolute -bottom-1 left-0 h-0.5 bg-gradient-accent transition-all duration-300 ${
                link.path === pathname ? "w-full" : "w-0 group-hover:w-full"
              }`}
            />
          </Link>
        );
      })}
    </nav>
  );
};

export default Nav;
