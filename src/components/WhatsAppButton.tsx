"use client";

import { FaWhatsapp } from "react-icons/fa";
import { motion } from "framer-motion";

const WhatsAppButton = () => {
  const phoneNumber = "18494555317"; // Tu número de WhatsApp sin espacios ni símbolos
  const message = "Hola Guido! Me interesa hablar sobre un proyecto.";
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

  return (
    <motion.a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1, duration: 0.5, type: "spring" }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      className="fixed bottom-8 right-8 z-50 w-16 h-16 bg-gradient-to-br from-[#25D366] to-[#128C7E] rounded-full flex items-center justify-center shadow-glow-lg hover:shadow-[0_0_40px_rgba(37,211,102,0.8)] transition-all duration-300 group glass-card border-2 border-white/20"
      aria-label="Contactar por WhatsApp"
    >
      {/* Animated ring */}
      <span className="absolute inset-0 rounded-full">
        <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-20" />
      </span>

      {/* WhatsApp Icon */}
      <FaWhatsapp className="text-white text-3xl relative z-10 group-hover:rotate-12 transition-transform duration-300" />

      {/* Tooltip */}
      <span className="absolute right-full mr-3 px-4 py-2 bg-primary-light/95 backdrop-blur-md text-secondary text-sm rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-glass border border-white/10">
        ¡Escríbeme por WhatsApp!
      </span>
    </motion.a>
  );
};

export default WhatsAppButton;
