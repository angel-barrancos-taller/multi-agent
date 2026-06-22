import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./lib/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        neu: {
          base: "#e0e5ec",
          light: "#ffffff",
          dark: "#a3b1c6",
        },
      },
      boxShadow: {
        neu: "6px 6px 12px #bec3c9, -6px -6px 12px #ffffff",
        "neu-sm": "3px 3px 6px #bec3c9, -3px -3px 6px #ffffff",
        "neu-inset": "inset 4px 4px 8px #bec3c9, inset -4px -4px 8px #ffffff",
      },
    },
  },
  plugins: [typography],
};

export default config;
