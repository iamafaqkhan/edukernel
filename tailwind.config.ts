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
        calm: {
          mist: "#E7EDF3",
          slate: "#9BA9B8",
          navy: "#334155",
        },
        vivid: {
          electric: "#FDE047",
          spark: "#FB7185",
          ink: "#1E1B4B",
        },
      },
    },
  },
  plugins: [],
};

export default config;
