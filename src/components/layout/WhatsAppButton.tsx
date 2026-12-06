import { FaWhatsapp } from "react-icons/fa";

const PHONE = "18494555317";
const MESSAGE = "Hola Guido! Me interesa hablar sobre un proyecto.";
const WHATSAPP_URL = `https://wa.me/${PHONE}?text=${encodeURIComponent(MESSAGE)}`;

export function WhatsAppButton() {
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbeme por WhatsApp"
      className="group fixed bottom-6 right-6 z-30 flex items-center gap-3 rounded-full bg-tinta py-2 pl-2 pr-5 text-arena shadow-[0_14px_30px_-12px_rgba(16,32,31,0.7)] transition-[translate,scale,box-shadow] duration-300 ease-rebote hover:-translate-y-1 hover:shadow-[0_18px_34px_-12px_rgba(16,32,31,0.8)] active:translate-y-0 active:scale-95 active:duration-100"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] text-xl text-white transition-transform duration-500 ease-rebote group-hover:rotate-[-12deg]">
        <FaWhatsapp />
      </span>
      <span className="text-sm font-semibold">Escríbeme</span>
    </a>
  );
}
