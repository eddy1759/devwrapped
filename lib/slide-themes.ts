export type SlideMotif = "rings" | "bars" | "waves" | "ribbons" | "grid" | "arcs" | "stripes"

export interface SlideTheme {
  id: string
  bgStart: string
  bgEnd: string
  primaryGlow: string
  secondaryGlow: string
  accent: string
  accentText: string
  motif: SlideMotif
  isLight: boolean
  heatmapTheme: "pulse" | "sunset" | "berry" | "cream" | "coral"
}

export const SLIDE_THEMES: SlideTheme[] = [
  // 0: Cover — Deep Emerald Noir
  {
    id: "cover",
    bgStart: "#061A11",
    bgEnd: "#0B2E1E",
    primaryGlow: "#1ED760",
    secondaryGlow: "#8B5CF6",
    accent: "#1ED760",
    accentText: "#05140A",
    motif: "rings",
    isLight: false,
    heatmapTheme: "pulse",
  },
  // 1: Velocity — Radiant Forest Emerald
  {
    id: "velocity",
    bgStart: "#042B1F",
    bgEnd: "#0D4E38",
    primaryGlow: "#1ED760",
    secondaryGlow: "#A3E635",
    accent: "#1ED760",
    accentText: "#05140A",
    motif: "bars",
    isLight: false,
    heatmapTheme: "pulse",
  },
  // 2: Consistency — Electric Cobalt & Sunset Coral
  {
    id: "consistency",
    bgStart: "#111547",
    bgEnd: "#201B63",
    primaryGlow: "#FF6B4A",
    secondaryGlow: "#38BDF8",
    accent: "#FF6B4A",
    accentText: "#FFFFFF",
    motif: "waves",
    isLight: false,
    heatmapTheme: "coral",
  },
  // 3: Languages — Lush Berry Magenta
  {
    id: "languages",
    bgStart: "#330923",
    bgEnd: "#56113A",
    primaryGlow: "#F43F8E",
    secondaryGlow: "#F9A8D4",
    accent: "#F43F8E",
    accentText: "#FFFFFF",
    motif: "ribbons",
    isLight: false,
    heatmapTheme: "berry",
  },
  // 4: Stack & Ecosystem — Deep Ultraviolet & Cyan
  {
    id: "ecosystem",
    bgStart: "#190D3D",
    bgEnd: "#2D166B",
    primaryGlow: "#A855F7",
    secondaryGlow: "#22D3EE",
    accent: "#22D3EE",
    accentText: "#051319",
    motif: "grid",
    isLight: false,
    heatmapTheme: "pulse",
  },
  // 5: Flagship Repos — Burnished Amber & Espresso
  {
    id: "repos",
    bgStart: "#241406",
    bgEnd: "#42250B",
    primaryGlow: "#F59E0B",
    secondaryGlow: "#FDE68A",
    accent: "#FBBF24",
    accentText: "#1A0F03",
    motif: "arcs",
    isLight: false,
    heatmapTheme: "sunset",
  },
  // 6: Circadian Rhythm — Aurora Teal & Iris
  {
    id: "circadian",
    bgStart: "#071C2E",
    bgEnd: "#0F324C",
    primaryGlow: "#06B6D4",
    secondaryGlow: "#A855F7",
    accent: "#22D3EE",
    accentText: "#04141C",
    motif: "rings",
    isLight: false,
    heatmapTheme: "pulse",
  },
  // 7: Commit Craft — Warm Editorial Cream (Light Chapter!)
  {
    id: "commits",
    bgStart: "#F6F2E8",
    bgEnd: "#ECE4D3",
    primaryGlow: "#1ED760",
    secondaryGlow: "#FF6B4A",
    accent: "#15803D",
    accentText: "#FFFFFF",
    motif: "stripes",
    isLight: true,
    heatmapTheme: "cream",
  },
  // 8: AI Verdict — Holographic Noir
  {
    id: "verdict",
    bgStart: "#0E0A1F",
    bgEnd: "#1B1038",
    primaryGlow: "#1ED760",
    secondaryGlow: "#EC4899",
    accent: "#1ED760",
    accentText: "#05140A",
    motif: "waves",
    isLight: false,
    heatmapTheme: "pulse",
  },
  // 9: Poster Studio — Studio Velvet
  {
    id: "studio",
    bgStart: "#0B0D14",
    bgEnd: "#131724",
    primaryGlow: "#1ED760",
    secondaryGlow: "#8B5CF6",
    accent: "#1ED760",
    accentText: "#05140A",
    motif: "arcs",
    isLight: false,
    heatmapTheme: "pulse",
  },
]
