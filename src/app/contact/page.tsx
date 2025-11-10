"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { FaPhoneAlt, FaEnvelope, FaMapMarkedAlt } from "react-icons/fa";
import { motion } from "framer-motion";

const info = [
  {
    icon: <FaPhoneAlt />,
    title: "Telefono",
    description: "(+1) 849-455-5317",
  },
  {
    icon: <FaEnvelope />,
    title: "Correo",
    description: "guidoambiorix@gmail.com",
  },
  {
    icon: <FaMapMarkedAlt />,
    title: "Dirección",
    description:
      "Santo Domingo, km 23, Autopista Duarte, Ciudad Satélite, Manzana 68 #4",
  },
];

function Contact() {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // TODO: Implement form submission logic
    console.log("Form submitted");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: { duration: 0.3, ease: "easeOut" },
      }}
      className="min-h-screen py-12 relative"
    >
      {/* Background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 right-10 w-64 h-64 bg-cyan/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.3 }}
          className="text-center mb-12"
        >
          <h2 className="h2 mb-4">
            Trabajemos <span className="bg-gradient-accent bg-clip-text text-transparent">Juntos</span>
          </h2>
          <p className="text-secondary/70 max-w-2xl mx-auto">
            ¿Tienes un proyecto en mente? Contáctame y conversemos sobre cómo puedo ayudarte
          </p>
        </motion.div>

        <div className="flex flex-col xl:flex-row gap-8">
          {/* form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15, duration: 0.3 }}
            className="xl:w-[60%] order-2 xl:order-none"
          >
            <form onSubmit={handleSubmit} className="glass-card p-8 xl:p-10 flex flex-col gap-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input type="text" placeholder="Nombre" required className="glass-card border-white/10" />
                <Input type="text" placeholder="Apellido" required className="glass-card border-white/10" />
                <Input type="email" placeholder="Correo electrónico" required className="glass-card border-white/10" />
                <Input type="tel" placeholder="Teléfono" className="glass-card border-white/10" />
              </div>

              <Select>
                <SelectTrigger className="w-full glass-card border-white/10">
                  <SelectValue placeholder="Selecciona un servicio" />
                </SelectTrigger>
                <SelectContent className="bg-primary-light border-white/10">
                  <SelectGroup>
                    <SelectLabel className="text-secondary/70">Servicios</SelectLabel>
                    <SelectItem value="frontend">Desarrollo Frontend</SelectItem>
                    <SelectItem value="backend">Desarrollo Backend</SelectItem>
                    <SelectItem value="mobile">Desarrollo Móvil</SelectItem>
                    <SelectItem value="consulting">Consultoría Técnica</SelectItem>
                    <SelectItem value="other">Otro</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>

              <Textarea
                className="h-[200px] glass-card border-white/10 resize-none"
                placeholder="Cuéntame sobre tu proyecto..."
                required
              />

              <Button
                type="submit"
                size="lg"
                className="bg-gradient-accent hover:shadow-glow-lg transition-all duration-200 group"
              >
                <span>Enviar mensaje</span>
                <span className="ml-2 group-hover:translate-x-1 transition-transform duration-200">→</span>
              </Button>
            </form>
          </motion.div>

          {/* contact info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.3 }}
            className="xl:w-[40%] flex items-start xl:items-center order-1 xl:order-none mb-8 xl:mb-0"
          >
            <ul className="flex flex-col gap-8 w-full">
              {info.map((item, index) => {
                return (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 + index * 0.05, duration: 0.3 }}
                    className="glass-card p-6 flex items-center gap-6 hover:shadow-glass-hover transition-all duration-200"
                  >
                    <div className="w-14 h-14 xl:w-16 xl:h-16 bg-gradient-accent rounded-lg flex justify-center items-center flex-shrink-0 shadow-glow">
                      <div className="text-2xl xl:text-3xl text-white">{item.icon}</div>
                    </div>
                    <div className="flex-1">
                      <p className="text-secondary/60 text-sm mb-1">{item.title}</p>
                      <h3 className="text-base xl:text-lg text-secondary">{item.description}</h3>
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

export default Contact;
