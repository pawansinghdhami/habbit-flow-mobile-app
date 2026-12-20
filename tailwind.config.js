/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        brand: {
          background: "rgb(var(--color-brand-background) / <alpha-value>)",
          surface: "rgb(var(--color-brand-surface) / <alpha-value>)",
          elevated: "rgb(var(--color-brand-elevated) / <alpha-value>)",
          purple: "rgb(var(--color-brand-purple) / <alpha-value>)",
          "purple-strong":
            "rgb(var(--color-brand-purple-strong) / <alpha-value>)",
          text: "rgb(var(--color-brand-text) / <alpha-value>)",
          muted: "rgb(var(--color-brand-muted) / <alpha-value>)",
          outline: "rgb(var(--color-brand-outline) / <alpha-value>)",
          success: "rgb(var(--color-brand-success) / <alpha-value>)",
        },
      },
    },
  },
  plugins: [],
};
