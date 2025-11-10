import type { Config } from "tailwindcss";

const config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
    },
    screens: {
      sm: "640px",
      md: "768px",
      lg: "960px",
      xl: "1200px",
    },
    fontFamily: {
      sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      mono: ["var(--font-jetbrainsMono)", "monospace"],
      primary: "var(--font-inter)",
    },
    extend: {
      colors: {
        // Modern Dark Glass Theme
        primary: {
          DEFAULT: "#0A0E1A", // Deep navy blue (darker)
          light: "#0F1629",   // Slightly lighter
          dark: "#050812",    // Almost black
        },
        secondary: {
          DEFAULT: "#FFFFFF", // White text
          light: "#F8FAFC",   // Off-white
          dark: "#E2E8F0",    // Light gray
        },
        accent: {
          DEFAULT: "#3B82F6", // Modern blue (blue-500)
          light: "#60A5FA",   // Light blue (blue-400)
          dark: "#2563EB",    // Dark blue (blue-600)
          hover: "#1D4ED8",   // Hover blue (blue-700)
        },
        glass: {
          DEFAULT: "rgba(255, 255, 255, 0.05)",
          light: "rgba(255, 255, 255, 0.1)",
          medium: "rgba(255, 255, 255, 0.15)",
          strong: "rgba(255, 255, 255, 0.2)",
        },
        cyan: {
          DEFAULT: "#06B6D4", // Cyan accent (cyan-500)
          light: "#22D3EE",   // Light cyan (cyan-400)
          dark: "#0891B2",    // Dark cyan (cyan-600)
        },
        border: {
          DEFAULT: "rgba(255, 255, 255, 0.08)",
          light: "rgba(255, 255, 255, 0.05)",
          dark: "rgba(255, 255, 255, 0.12)",
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-glass': 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(6, 182, 212, 0.1) 100%)',
        'gradient-accent': 'linear-gradient(135deg, #3B82F6 0%, #06B6D4 100%)',
        'gradient-primary': 'linear-gradient(180deg, #0A0E1A 0%, #0F1629 100%)',
        'mesh-gradient': 'radial-gradient(at 40% 20%, hsla(217, 100%, 50%, 0.3) 0px, transparent 50%), radial-gradient(at 80% 0%, hsla(189, 100%, 56%, 0.3) 0px, transparent 50%), radial-gradient(at 0% 50%, hsla(217, 100%, 50%, 0.2) 0px, transparent 50%)',
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37), inset 0 1px 1px 0 rgba(255, 255, 255, 0.1)',
        'glass-hover': '0 12px 48px 0 rgba(59, 130, 246, 0.3), inset 0 1px 1px 0 rgba(255, 255, 255, 0.15)',
        'glow': '0 0 30px rgba(59, 130, 246, 0.5)',
        'glow-lg': '0 0 50px rgba(59, 130, 246, 0.6)',
        'glow-cyan': '0 0 40px rgba(6, 182, 212, 0.5)',
        'soft': '0 4px 24px rgba(0, 0, 0, 0.4)',
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "float": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-20px)" },
        },
        "glow": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
        "shimmer": {
          "0%": { backgroundPosition: "-1000px 0" },
          "100%": { backgroundPosition: "1000px 0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "float": "float 6s ease-in-out infinite",
        "glow": "glow 2s ease-in-out infinite",
        "shimmer": "shimmer 3s linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;

export default config;
