import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        brand: {
          50: "#fff3ed",
          100: "#ffe3d4",
          500: "#e05a24",
          600: "#d9531e",
          700: "#b84012",
          900: "#431407",
        },
        teal: {
          50: "#f0fdfa",
          100: "#ccfbf1",
          600: "#0d9488",
          700: "#0f766e",
          800: "#115e59",
        },
        surface: {
          DEFAULT: "#ffffff",
          canvas: "#f4f4f2",
          muted: "#eaeae6",
          border: "rgba(12, 13, 14, 0.12)",
          darkCanvas: "#0b0c0d",
          darkCard: "#131416",
          darkMuted: "#1a1b1e",
          darkBorder: "rgba(255, 255, 255, 0.11)",
        },
      },
      boxShadow: {
        card: "0 1px 2px 0 rgb(12 13 14 / 0.04), 0 0 0 1px rgb(12 13 14 / 0.08)",
        "card-hover":
          "0 12px 32px -8px rgb(12 13 14 / 0.12), 0 0 0 1px rgb(12 13 14 / 0.14)",
        "card-dark":
          "0 0 0 1px rgba(255, 255, 255, 0.1), 0 12px 32px -12px rgba(0, 0, 0, 0.65)",
      },
    },
  },
  plugins: [],
};

export default config;
