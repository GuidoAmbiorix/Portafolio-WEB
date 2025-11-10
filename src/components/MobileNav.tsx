"use client";

import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HiMenuAlt3 } from "react-icons/hi";
import { motion } from "framer-motion";

const links = [
  {
    name: "Inicio",
    path: "/",
    icon: "🏠",
  },
  {
    name: "Servicios",
    path: "/services",
    icon: "💼",
  },
  {
    name: "Resumen",
    path: "/resume",
    icon: "📄",
  },
  // {
  //   name: "Proyectos",
  //   path: "/work",
  //   icon: "🚀",
  // },
  {
    name: "Contacto",
    path: "/contact",
    icon: "📧",
  },
];

const MobileNav = () => {
  const pathname = usePathname();
  return (
    <Sheet>
      <SheetTrigger className="flex justify-center items-center glass-card w-11 h-11 rounded-xl hover:bg-accent hover:text-white transition-all duration-200">
        <HiMenuAlt3 className="text-2xl text-accent" />
      </SheetTrigger>
      <SheetContent className="w-[300px] sm:w-[350px]">
        {/* logo with glass effect */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.3 }}
          className="mt-20 mb-16 text-center"
        >
          <Link href="/" className="inline-block">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="glass-card px-8 py-4 rounded-2xl inline-block"
            >
              <h1 className="text-4xl font-bold">
                <span className="bg-gradient-accent bg-clip-text text-transparent">
                  Guido
                </span>
                <span className="text-accent">.</span>
              </h1>
            </motion.div>
          </Link>
        </motion.div>

        {/* nav with liquid glass cards */}
        <nav className="flex flex-col gap-4 px-4">
          {links.map((link, index) => {
            const isActive = link.path === pathname;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + index * 0.05, duration: 0.3 }}
              >
                <Link href={link.path}>
                  <motion.div
                    whileHover={{ scale: 1.02, x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    className={`
                      glass-card p-4 rounded-xl flex items-center gap-4
                      transition-all duration-200
                      ${
                        isActive
                          ? "bg-gradient-accent text-white shadow-glow border-accent/50"
                          : "hover:bg-white/10 hover:border-white/20"
                      }
                    `}
                  >
                    <span className="text-2xl">{link.icon}</span>
                    <span className="text-lg font-medium capitalize">
                      {link.name}
                    </span>

                    {/* Active indicator */}
                    {isActive && (
                      <motion.div
                        layoutId="activeIndicator"
                        className="ml-auto w-2 h-2 rounded-full bg-white"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      />
                    )}
                  </motion.div>
                </Link>
              </motion.div>
            );
          })}
        </nav>

        {/* Decorative glass orbs */}
        <div className="absolute bottom-10 left-10 w-32 h-32 bg-accent/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-40 right-10 w-24 h-24 bg-cyan/10 rounded-full blur-2xl pointer-events-none" />
      </SheetContent>
    </Sheet>
  );
};

export default MobileNav;
