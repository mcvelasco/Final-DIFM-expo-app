/**
 * Shared color palette. Mirrors tailwind.config.js theme.extend.colors
 * so JS-side style props (shadows, icon colors, etc.) match the
 * className-driven NativeWind styles exactly.
 */
export const colors = {
  background: "#0f172a", // deep slate
  surface: "#1e293b", // slate card
  surfaceAlt: "#334155",
  border: "#334155",
  foreground: "#f1f5f9", // soft white
  muted: "#94a3b8", // muted slate text
  amber: "#fbbf24", // soft amber accent
  amberSoft: "#fcd34d",
  lilac: "#c4b5fd", // pastel purple accent
  danger: "#f87171",
  dangerSoft: "#fca5a5",
  success: "#6ee7b7",
}
