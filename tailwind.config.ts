import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: ["class", '[data-theme="dark"]'],
  theme: {
    fontFamily: {
      heading: ['"Space Grotesk"', "sans-serif"],
      mono: ['"JetBrains Mono"', "monospace"],
      body: ['"Inter"', "sans-serif"],
    },
    extend: {
      colors: {
        nothing: {
          bg: "var(--bg-primary)",
          surface: "var(--bg-surface)",
          elevated: "var(--bg-elevated)",
          "border-default": "var(--border-default)",
          "border-muted": "var(--border-muted)",
          "text-primary": "var(--text-primary)",
          "text-secondary": "var(--text-secondary)",
          "text-muted": "var(--text-muted)",
          "text-dim": "var(--text-dim)",
          accent: "#FF0000",
        },
      },
      borderRadius: {
        none: "0px",
      },
    },
  },
  plugins: [],
};

export default config;
