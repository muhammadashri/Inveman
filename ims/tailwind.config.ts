import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { 950: "#08193d", 900: "#0b2557", 800: "#10337a", 700: "#17449c" },
        brand: { DEFAULT: "#2563eb", light: "#e8f0fe", soft: "#dbe7fd" },
        ink: "#1e293b",
      },
      boxShadow: { card: "0 1px 3px rgba(15,40,90,.06), 0 4px 14px rgba(15,40,90,.05)" },
      borderRadius: { xl2: "1rem" },
    },
  },
  plugins: [],
};
export default config;
