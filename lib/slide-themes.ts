export type SlideMotif = "rings" | "bars" | "waves" | "ribbons" | "grid" | "arcs" | "stripes"

export interface SlideTheme {
  id: string
  meshBackground: string
  primaryGlow: string
  secondaryGlow: string
  tertiaryGlow: string
  accent: string
  accentText: string
  motif: SlideMotif
  isLight: boolean
  heatmapTheme: "iridescent" | "solaris" | "hyperion" | "botanical" | "noir" | "gallery"
}

export const SLIDE_THEMES: SlideTheme[] = [
  // 0: Cover — Cobalt Blue (White Ink + Chrome Yellow Accent)
  {
    id: "cover",
    meshBackground:
      "radial-gradient(circle at 86% 14%, rgba(0, 210, 255, 0.34) 0%, transparent 48%), linear-gradient(155deg, #1A4BFF 0%, #0E34D6 100%)",
    primaryGlow: "#1A4BFF",
    secondaryGlow: "#FFD400",
    tertiaryGlow: "#00D2FF",
    accent: "#FFD400",
    accentText: "#0B0C0E",
    motif: "rings",
    isLight: false,
    heatmapTheme: "iridescent",
  },
  // 1: Velocity — Chrome Yellow (Dark Ink + Cobalt Blue Accent)
  {
    id: "velocity",
    meshBackground:
      "radial-gradient(circle at 14% 16%, rgba(255, 240, 140, 0.55) 0%, transparent 46%), linear-gradient(155deg, #FFD400 0%, #FFC300 100%)",
    primaryGlow: "#FFD400",
    secondaryGlow: "#1A4BFF",
    tertiaryGlow: "#FF3B30",
    accent: "#1A4BFF",
    accentText: "#FFFFFF",
    motif: "bars",
    isLight: true,
    heatmapTheme: "gallery",
  },
  // 2: Consistency — Signal Vermilion (White Ink + Official GitHub Green)
  {
    id: "consistency",
    meshBackground:
      "radial-gradient(circle at 84% 18%, rgba(255, 118, 92, 0.32) 0%, transparent 48%), linear-gradient(155deg, #FF3B30 0%, #D91E2A 100%)",
    primaryGlow: "#FF3B30",
    secondaryGlow: "#39D353",
    tertiaryGlow: "#FFD400",
    accent: "#39D353",
    accentText: "#04180B",
    motif: "waves",
    isLight: false,
    heatmapTheme: "solaris",
  },
  // 3: Languages — Acid Lime (Dark Ink + Cobalt Blue Accent)
  {
    id: "languages",
    meshBackground:
      "radial-gradient(circle at 85% 15%, rgba(226, 255, 140, 0.45) 0%, transparent 46%), linear-gradient(155deg, #B8F527 0%, #9EE617 100%)",
    primaryGlow: "#B8F527",
    secondaryGlow: "#1A4BFF",
    tertiaryGlow: "#FF2E88",
    accent: "#1A4BFF",
    accentText: "#FFFFFF",
    motif: "ribbons",
    isLight: true,
    heatmapTheme: "gallery",
  },
  // 4: Stack & Ecosystem — Hyper Pink (White Ink + Chrome Yellow Accent)
  {
    id: "ecosystem",
    meshBackground:
      "radial-gradient(circle at 16% 18%, rgba(255, 132, 188, 0.32) 0%, transparent 48%), linear-gradient(155deg, #FF2E88 0%, #D81B6B 100%)",
    primaryGlow: "#FF2E88",
    secondaryGlow: "#FFD400",
    tertiaryGlow: "#1A4BFF",
    accent: "#FFD400",
    accentText: "#0B0C0E",
    motif: "grid",
    isLight: false,
    heatmapTheme: "hyperion",
  },
  // 5: Flagship Repos — Electric Cyan (Dark Ink + Cobalt Blue Accent)
  {
    id: "repos",
    meshBackground:
      "radial-gradient(circle at 86% 16%, rgba(180, 245, 255, 0.48) 0%, transparent 46%), linear-gradient(155deg, #00D2FF 0%, #00A8E8 100%)",
    primaryGlow: "#00D2FF",
    secondaryGlow: "#1A4BFF",
    tertiaryGlow: "#6D28D9",
    accent: "#1A4BFF",
    accentText: "#FFFFFF",
    motif: "arcs",
    isLight: true,
    heatmapTheme: "gallery",
  },
  // 6: Circadian Rhythm — Royal Violet (White Ink + Acid Lime Accent)
  {
    id: "circadian",
    meshBackground:
      "radial-gradient(circle at 14% 16%, rgba(167, 139, 250, 0.34) 0%, transparent 48%), linear-gradient(155deg, #6D28D9 0%, #4C1D95 100%)",
    primaryGlow: "#6D28D9",
    secondaryGlow: "#B8F527",
    tertiaryGlow: "#00D2FF",
    accent: "#B8F527",
    accentText: "#0B0C0E",
    motif: "rings",
    isLight: false,
    heatmapTheme: "botanical",
  },
  // 7: Commit Craft — Editorial Cream (Dark Ink + Cobalt Blue Accent)
  {
    id: "commits",
    meshBackground:
      "radial-gradient(circle at 14% 14%, rgba(255, 255, 255, 0.72) 0%, transparent 50%), linear-gradient(155deg, #FAF6EE 0%, #EFE8D8 100%)",
    primaryGlow: "#FAF6EE",
    secondaryGlow: "#1A4BFF",
    tertiaryGlow: "#FF6B00",
    accent: "#1A4BFF",
    accentText: "#FFFFFF",
    motif: "stripes",
    isLight: true,
    heatmapTheme: "gallery",
  },
  // 8: AI Verdict — Signal Orange (White Ink + Chrome Yellow Accent)
  {
    id: "verdict",
    meshBackground:
      "radial-gradient(circle at 85% 18%, rgba(255, 190, 92, 0.34) 0%, transparent 48%), linear-gradient(155deg, #FF6B00 0%, #E04F00 100%)",
    primaryGlow: "#FF6B00",
    secondaryGlow: "#FFD400",
    tertiaryGlow: "#FF2E88",
    accent: "#FFD400",
    accentText: "#0B0C0E",
    motif: "waves",
    isLight: false,
    heatmapTheme: "noir",
  },
  // 9: Summary Studio — Matte Ink Studio (Cobalt + Yellow + Red Glows)
  {
    id: "studio",
    meshBackground:
      "radial-gradient(circle at 15% 12%, rgba(26, 75, 255, 0.30) 0%, transparent 48%), radial-gradient(circle at 86% 88%, rgba(184, 245, 39, 0.20) 0%, transparent 50%), linear-gradient(160deg, #0B0D14 0%, #141826 100%)",
    primaryGlow: "#1A4BFF",
    secondaryGlow: "#FFD400",
    tertiaryGlow: "#FF3B30",
    accent: "#B8F527",
    accentText: "#0B0C0E",
    motif: "arcs",
    isLight: false,
    heatmapTheme: "iridescent",
  },
]
