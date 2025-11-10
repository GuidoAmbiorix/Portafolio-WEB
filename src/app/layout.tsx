import type { Metadata } from "next";
import { JetBrains_Mono, Inter } from "next/font/google";
import "./globals.css";

// Components
import Header from "@/components/header";
import PageTransition from "@/components/PageTransition";
import LiquidTransition from "@/components/LiquidTransition";
import WhatsAppButton from "@/components/WhatsAppButton";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800"],
  variable: "--font-jetbrainsMono",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Guido Ambiorix | Desarrollador Full Stack | Angular, Vue, React, Next.js",
  description: "Desarrollador Full Stack especializado en crear aplicaciones web escalables y modernas. Experiencia en Angular, Vue, React, Next.js, Flutter y tecnologías modernas. Disponible para proyectos freelance.",
  keywords: ["desarrollador full stack", "angular", "vue", "react", "nextjs", "typescript", "flutter", "programador web", "guido ambiorix"],
  authors: [{ name: "Guido Ambiorix" }],
  openGraph: {
    title: "Guido Ambiorix - Desarrollador Full Stack",
    description: "Especializado en crear aplicaciones web escalables y de alto rendimiento",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans`}>
        <Header />
        <LiquidTransition />
        <PageTransition>{children}</PageTransition>
        <WhatsAppButton />
      </body>
    </html>
  );
}
