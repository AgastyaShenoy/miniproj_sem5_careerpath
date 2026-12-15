import type { Config } from "tailwindcss";

const config: Config = {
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
          canvas: "#faf8f5",
          muted: "#f4f1ea",
          border: "#e6e1d6",
        },
      },
      boxShadow: {
        card: "0 1px 2px 0 rgb(20 22 25 / 0.04), 0 0 0 1px rgb(20 22 25 / 0.06)",
        "card-hover":
          "0 8px 24px -4px rgb(20 22 25 / 0.08), 0 0 0 1px rgb(20 22 25 / 0.1)",
      },
    },
  },
  plugins: [],
};

export default config;
