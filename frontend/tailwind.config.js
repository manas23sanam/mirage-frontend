/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
    "./src/app/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans:    ["Inter", "sans-serif"],
        display: ["Space Grotesk", "sans-serif"],
      },
      colors: {
        bg: {
          DEFAULT: "#08080f",
          1: "#0e0e1a",
          2: "#13131f",
          3: "#1a1a2e",
        },
        brand: {
          purple:      "#7c5ff5",
          "purple-lt": "#a78bfa",
          teal:        "#14b8a6",
          amber:       "#f59e0b",
          coral:       "#f97316",
          green:       "#22c55e",
        },
        border: {
          DEFAULT: "rgba(255,255,255,0.07)",
          strong:  "rgba(255,255,255,0.12)",
        },
      },
      borderRadius: {
        xl2: "16px",
        xl3: "20px",
      },
      animation: {
        "pulse-slow": "pulse 2s cubic-bezier(0.4,0,0.6,1) infinite",
        "fade-up":    "fadeUp 0.25s ease forwards",
        "glow":       "glow 2s ease-in-out infinite",
      },
      keyframes: {
        fadeUp: {
          from: { opacity: 0, transform: "translateY(-8px)" },
          to:   { opacity: 1, transform: "translateY(0)" },
        },
        glow: {
          "0%,100%": { opacity: 1 },
          "50%":     { opacity: 0.5 },
        },
      },
    },
  },
  plugins: [],
};
