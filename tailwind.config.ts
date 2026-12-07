import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Arial", "Helvetica Neue", "sans-serif"],
      },
      colors: {
        ink: "#171717",
        paper: "#f5f4f0",
        muted: "#77756f",
      },
    },
  },
  plugins: [],
};
export default config;
