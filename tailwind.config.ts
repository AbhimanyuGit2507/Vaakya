import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        mitthu: {
          DEFAULT: "#1CB063",
          dark: "#14844A",
          soft: "#DCFCE7",
          "soft-border": "#A7F3D0",
        },
        saffron: {
          DEFAULT: "#FF8A1E",
          dark: "#D96B07",
        },
        mango: {
          DEFAULT: "#FACC15",
          dark: "#CA8A04",
        },
        rose: {
          DEFAULT: "#F45D7B",
          dark: "#CC3B58",
        },
        ink: {
          DEFAULT: "#0F3D3A",
          muted: "#4B6B68",
        },
        canvas: "#FFFDF7",
        edge: "#E3ECE7",
      },
      fontFamily: {
        display: ["var(--font-display)", "Fredoka", "sans-serif"],
        body: [
          "var(--font-body)",
          "Nunito",
          "var(--font-devanagari)",
          "sans-serif",
        ],
        devanagari: [
          "var(--font-devanagari)",
          "var(--font-kannada)",
          "var(--font-tamil)",
          "var(--font-malayalam)",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
