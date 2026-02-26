import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        mono: ["var(--font-mono)"],
      },
      colors: {
        navy: { DEFAULT: "#030d1a", 2: "#071428", 3: "#0b1e3a", 4: "#102340" },
        blue: { DEFAULT: "#1352a0", 2: "#1a6ac9", 3: "#3a8fe8", light: "#6fb3f5" },
        neon: { DEFAULT: "#00d4ff", 2: "#00ffcc", 3: "#7b5cff", dim: "#0099cc" },
        frost: "#f0f6ff",
        ice: "#e4eef8",
      },
      animation: {
        "fade-up": "fadeUp 0.4s ease forwards",
        "spin-slow": "spin 2s linear infinite",
        pulse_neon: "pulseNeon 2s ease-in-out infinite",
        shimmer: "shimmer 2s linear infinite",
      },
      keyframes: {
        fadeUp: { from: { opacity: "0", transform: "translateY(12px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        pulseNeon: { "0%,100%": { boxShadow: "0 0 10px rgba(0,212,255,0.4)" }, "50%": { boxShadow: "0 0 25px rgba(0,212,255,0.8), 0 0 50px rgba(0,212,255,0.3)" } },
        shimmer: { from: { backgroundPosition: "-200% 0" }, to: { backgroundPosition: "200% 0" } },
      },
    },
  },
  plugins: [],
};
export default config;
