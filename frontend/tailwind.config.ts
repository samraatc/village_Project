import type { Config } from "tailwindcss";

// Earthy village theme — terracotta, sage, cream
const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1rem",
        sm: "1.5rem",
        lg: "2rem",
        xl: "3rem",
        "2xl": "4rem",
      },
      screens: {
        sm: "640px",
        md: "768px",
        lg: "1024px",
        xl: "1280px",
        "2xl": "1440px",
      },
    },
    extend: {
      screens: {
        xs: "375px",
        "3xl": "1920px",
      },
      colors: {
        // Terracotta (primary)
        clay: {
          50: "#fdf5f1",
          100: "#fbe8df",
          200: "#f5cebb",
          300: "#edab8c",
          400: "#e1825a",
          500: "#d36033",
          600: "#b45a3c", // primary base
          700: "#943d22",
          800: "#76321f",
          900: "#5c2a1d",
          950: "#321410",
        },
        // Sage (secondary)
        sage: {
          50: "#f4f7f2",
          100: "#e3ecdd",
          200: "#c6d8bb",
          300: "#9fbb8e",
          400: "#7a9e69",
          500: "#5a8350",
          600: "#42663b",
          700: "#34522e",
          800: "#2c4127",
          900: "#243621",
          950: "#101c0f",
        },
        // Cream (background)
        cream: {
          50: "#fdfaf4",
          100: "#faf3e3",
          200: "#f3e4bf",
          300: "#ecd190",
          400: "#e3b85e",
          500: "#d99c3b",
          600: "#c07e2d",
          700: "#9b5e26",
          800: "#7c4925",
          900: "#653c21",
        },
        // Semantic
        ink: {
          DEFAULT: "#2c1f17",
          muted: "#6b574a",
        },
      },
      fontFamily: {
        sans: ['"Inter"', "system-ui", "sans-serif"],
        display: ['"Fraunces"', '"Playfair Display"', "serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      fontSize: {
        xxs: "0.65rem",
      },
      boxShadow: {
        soft: "0 4px 24px -8px rgba(76, 47, 30, 0.12)",
        elevated: "0 12px 40px -12px rgba(76, 47, 30, 0.22)",
        glow: "0 0 0 4px rgba(180, 90, 60, 0.15)",
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem",
      },
      backgroundImage: {
        "gradient-warm": "linear-gradient(135deg,#b45a3c 0%,#d99c3b 60%,#5a8350 100%)",
        "gradient-mesh":
          "radial-gradient(at 0% 0%, rgba(180,90,60,0.15) 0px, transparent 50%), radial-gradient(at 100% 0%, rgba(90,131,80,0.15) 0px, transparent 50%), radial-gradient(at 50% 100%, rgba(217,156,59,0.15) 0px, transparent 50%)",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.4s ease-out",
        shimmer: "shimmer 1.6s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
