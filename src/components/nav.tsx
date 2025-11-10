"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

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
    <nav className="flex gap-2">
      {links.map((link, index) => {
        const isActive = link.path === pathname;
        return (
          <Link
            href={link.path}
            key={index}
            className="relative group"
          >
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`
                px-5 py-2.5 rounded-xl font-medium capitalize
                transition-all duration-200
                ${
                  isActive
                    ? "glass-card bg-gradient-accent text-white shadow-glow"
                    : "text-white/70 hover:text-white hover:bg-white/5"
                }
              `}
            >
              {link.name}

              {/* Animated underline glow */}
              {!isActive && (
                <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-gradient-accent group-hover:w-3/4 transition-all duration-300 rounded-full" />
              )}
            </motion.div>
          </Link>
        );
      })}
    </nav>
  );
};

export default Nav;
