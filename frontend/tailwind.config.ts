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
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      colors: {
        brand: {
          50: "#fff7ed",
          100: "#ffedd5",
          500: "#ea580c",
          600: "#c2410c",
          700: "#9a3412",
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
          canvas: "#f5f4ec",
          muted: "#eceae0",
          border: "#dfdcd0",
          darkCanvas: "#121310",
          darkCard: "#1a1c17",
          darkMuted: "#23261f",
          darkBorder: "#2e3129",
        },
      },
      boxShadow: {
        card: "0 1px 2px 0 rgb(20 22 25 / 0.04), 0 0 0 1px rgb(20 22 25 / 0.06)",
        "card-hover":
          "0 10px 28px -6px rgb(20 22 25 / 0.09), 0 0 0 1px rgb(20 22 25 / 0.1)",
        "card-dark":
          "0 1px 2px 0 rgb(0 0 0 / 0.35), 0 0 0 1px rgb(245 244 236 / 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
