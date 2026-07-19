import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        midnight: "#101828",
        ink: "#111827",
        muted: "#667085",
        cream: "#FFF7ED",
        peach: "#FED7AA",
        orange: "#FDBA74",
        mint: "#BBF7D0",
        green: "#86EFAC",
        sky: "#BAE6FD",
        blue: "#38BDF8",
        lavender: "#DDD6FE",
        pink: "#FBCFE8",
        mist: "#FFFBF5",
        coral: "#F97316",
        teal: "#0F766E"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ['"Kode Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
        display: ["Orbitron", "Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        premium: "0 24px 80px rgba(16, 24, 40, 0.16)",
        card: "0 18px 50px rgba(16, 24, 40, 0.08)",
        lift: "0 18px 32px rgba(16, 24, 40, 0.12)"
      }
    }
  },
  plugins: []
};

export default config;
