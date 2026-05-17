/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["DM Sans", "system-ui", "sans-serif"],
        display: ["Outfit", "system-ui", "sans-serif"],
      },
      colors: {
        ice: "#e8f7ff",
        deep: "#061426",
        navy: { DEFAULT: "#0a1628", light: "#0f2744" },
        cyan: { glow: "#22d3ee", deep: "#0891b2" },
      },
      boxShadow: {
        glass: "0 8px 32px rgba(8, 145, 178, 0.15)",
        card: "0 25px 50px -12px rgba(6, 20, 38, 0.45)",
        glow: "0 0 60px rgba(34, 211, 238, 0.25)",
        "glow-lg": "0 0 80px rgba(99, 102, 241, 0.2)",
      },
      backgroundImage: {
        "hero-radial":
          "radial-gradient(ellipse 120% 80% at 50% -20%, rgba(34,211,238,0.22), transparent 55%)",
        "mesh-dark":
          "linear-gradient(135deg, #030712 0%, #0a1628 35%, #0f172a 70%, #030712 100%)",
        "mesh-light":
          "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 40%, #f5f3ff 100%)",
        "card-gradient":
          "linear-gradient(135deg, rgba(34,211,238,0.08) 0%, rgba(99,102,241,0.06) 50%, transparent 100%)",
      },
      animation: {
        shimmer: "shimmer 2s linear infinite",
        float: "float 6s ease-in-out infinite",
        pulseGlow: "pulseGlow 2.5s ease-in-out infinite",
        scan: "scan 2s ease-in-out infinite",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.4", transform: "scale(1)" },
          "50%": { opacity: "0.9", transform: "scale(1.05)" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
      },
    },
  },
  plugins: [],
};
