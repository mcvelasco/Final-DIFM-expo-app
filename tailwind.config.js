/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.tsx", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Warm, cozy dark theme
        background: "#0f172a", // deep slate
        surface: "#1e293b", // slate card
        surfaceAlt: "#334155",
        border: "#334155",
        foreground: "#f1f5f9", // soft white
        muted: "#94a3b8", // muted slate text
        amber: "#fbbf24", // soft amber accent
        amberSoft: "#fcd34d",
        lilac: "#c4b5fd", // pastel purple accent
      },
    },
  },
  plugins: [],
}
