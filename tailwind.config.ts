import type { Config } from "tailwindcss";

const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: token("paper"), 2: token("paper-2") },
        ink: token("ink"),
        copy: token("copy"),
        muted: token("muted"),
        faint: token("faint"),
        line: token("line"),
        accent: { DEFAULT: token("accent"), ink: token("accent-ink") },
        lime: { DEFAULT: token("lime"), ink: token("lime-ink") },
        coral: token("coral"),
        sq: { light: token("sq-light"), dark: token("sq-dark") },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      borderRadius: {
        ctl: "var(--radius-sm)",
        box: "var(--radius)",
      },
      keyframes: {
        "pop-in": {
          from: { opacity: "0", transform: "translateY(-6px) scale(0.98)" },
          to: { opacity: "1", transform: "none" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%, 60%": { transform: "translateX(-5px)" },
          "40%, 80%": { transform: "translateX(5px)" },
        },
      },
      animation: {
        "pop-in": "pop-in 160ms cubic-bezier(.2,.7,.2,1) both",
        shake: "shake 360ms ease-in-out",
      },
    },
  },
  plugins: [],
};

export default config;
