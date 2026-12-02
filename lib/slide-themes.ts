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
  // 0: Cover — Electric Aurora (Violet + Cyan + Emerald)
  {
    id: "cover",
    meshBackground:
      "radial-gradient(circle at 12% 14%, rgba(124, 58, 237, 0.72) 0%, transparent 52%), radial-gradient(circle at 88% 20%, rgba(6, 182, 212, 0.56) 0%, transparent 48%), radial-gradient(circle at 52% 92%, rgba(16, 185, 129, 0.58) 0%, transparent 56%), linear-gradient(155deg, #070B1E 0%, #0D1633 100%)",
    primaryGlow: "#10B981",
    secondaryGlow: "#7C3AED",
    tertiaryGlow: "#06B6D4",
    accent: "#34D399",
    accentText: "#041610",
    motif: "rings",
    isLight: false,
    heatmapTheme: "iridescent",
  },
  // 1: Velocity — Emerald Prism (Cobalt + Teal + Mint)
  {
    id: "velocity",
    meshBackground:
      "radial-gradient(circle at 86% 12%, rgba(34, 197, 94, 0.65) 0%, transparent 50%), radial-gradient(circle at 10% 35%, rgba(37, 99, 235, 0.68) 0%, transparent 52%), radial-gradient(circle at 60% 92%, rgba(13, 148, 136, 0.62) 0%, transparent 54%), linear-gradient(155deg, #061624 0%, #0A2536 100%)",
    primaryGlow: "#22C55E",
    secondaryGlow: "#2563EB",
    tertiaryGlow: "#14B8A6",
    accent: "#4ADE80",
    accentText: "#04180B",
    motif: "bars",
    isLight: false,
    heatmapTheme: "botanical",
  },
  // 2: Consistency — Solar Horizon (Indigo + Rose + Tangerine)
  {
    id: "consistency",
    meshBackground:
      "radial-gradient(circle at 15% 15%, rgba(79, 70, 229, 0.78) 0%, transparent 52%), radial-gradient(circle at 88% 28%, rgba(249, 115, 22, 0.64) 0%, transparent 50%), radial-gradient(circle at 48% 95%, rgba(225, 29, 72, 0.62) 0%, transparent 54%), linear-gradient(155deg, #160D2E 0%, #24103B 100%)",
    primaryGlow: "#F97316",
    secondaryGlow: "#4F46E5",
    tertiaryGlow: "#E11D48",
    accent: "#FB923C",
    accentText: "#1C0802",
    motif: "waves",
    isLight: false,
    heatmapTheme: "solaris",
  },
  // 3: Languages — Prism Magenta (Electric Blue + Fuchsia + Warm Rose)
  {
    id: "languages",
    meshBackground:
      "radial-gradient(circle at 84% 16%, rgba(217, 70, 239, 0.68) 0%, transparent 50%), radial-gradient(circle at 14% 30%, rgba(59, 130, 246, 0.72) 0%, transparent 52%), radial-gradient(circle at 55% 92%, rgba(244, 63, 94, 0.56) 0%, transparent 54%), linear-gradient(155deg, #140B2E 0%, #24113D 100%)",
    primaryGlow: "#D946EF",
    secondaryGlow: "#3B82F6",
    tertiaryGlow: "#F43F5E",
    accent: "#F472B6",
    accentText: "#1C0512",
    motif: "ribbons",
    isLight: false,
    heatmapTheme: "hyperion",
  },
  // 4: Stack & Ecosystem — Cyber Iris (Indigo + Ultraviolet + Bright Cyan)
  {
    id: "ecosystem",
    meshBackground:
      "radial-gradient(circle at 18% 12%, rgba(139, 92, 246, 0.72) 0%, transparent 52%), radial-gradient(circle at 88% 24%, rgba(34, 211, 238, 0.55) 0%, transparent 48%), radial-gradient(circle at 45% 92%, rgba(67, 56, 202, 0.74) 0%, transparent 56%), linear-gradient(155deg, #0C102B 0%, #171544 100%)",
    primaryGlow: "#22D3EE",
    secondaryGlow: "#8B5CF6",
    tertiaryGlow: "#4338CA",
    accent: "#22D3EE",
    accentText: "#04161D",
    motif: "grid",
    isLight: false,
    heatmapTheme: "iridescent",
  },
  // 5: Flagship Repos — Sunset Gold (Deep Magenta + Coral + Golden Amber)
  {
    id: "repos",
    meshBackground:
      "radial-gradient(circle at 86% 14%, rgba(251, 191, 36, 0.58) 0%, transparent 48%), radial-gradient(circle at 12% 28%, rgba(190, 24, 93, 0.7) 0%, transparent 52%), radial-gradient(circle at 52% 94%, rgba(249, 115, 22, 0.62) 0%, transparent 54%), linear-gradient(155deg, #1E0B24 0%, #2D1126 100%)",
    primaryGlow: "#FBBF24",
    secondaryGlow: "#BE185D",
    tertiaryGlow: "#F97316",
    accent: "#FCD34D",
    accentText: "#1E1102",
    motif: "arcs",
    isLight: false,
    heatmapTheme: "noir",
  },
  // 6: Circadian Rhythm — Northern Lights (Sapphire + Aurora Teal + Iris)
  {
    id: "circadian",
    meshBackground:
      "radial-gradient(circle at 14% 16%, rgba(20, 184, 166, 0.66) 0%, transparent 50%), radial-gradient(circle at 86% 24%, rgba(168, 85, 247, 0.62) 0%, transparent 50%), radial-gradient(circle at 48% 92%, rgba(37, 99, 235, 0.68) 0%, transparent 54%), linear-gradient(155deg, #051326 0%, #0C213D 100%)",
    primaryGlow: "#14B8A6",
    secondaryGlow: "#A855F7",
    tertiaryGlow: "#2563EB",
    accent: "#2DD4BF",
    accentText: "#041715",
    motif: "rings",
    isLight: false,
    heatmapTheme: "botanical",
  },
  // 7: Commit Craft — Gallery Light (Warm Alabaster washed with Mint + Lavender + Peach)
  {
    id: "commits",
    meshBackground:
      "radial-gradient(circle at 14% 14%, rgba(187, 247, 208, 0.72) 0%, transparent 50%), radial-gradient(circle at 88% 20%, rgba(233, 213, 255, 0.78) 0%, transparent 52%), radial-gradient(circle at 55% 92%, rgba(254, 215, 170, 0.68) 0%, transparent 54%), linear-gradient(155deg, #FAF8F4 0%, #F2ECE1 100%)",
    primaryGlow: "#10B981",
    secondaryGlow: "#8B5CF6",
    tertiaryGlow: "#F97316",
    accent: "#15803D",
    accentText: "#FFFFFF",
    motif: "stripes",
    isLight: true,
    heatmapTheme: "gallery",
  },
  // 8: AI Verdict — Liquid Hologram (Cobalt + Fuchsia + Emerald)
  {
    id: "verdict",
    meshBackground:
      "radial-gradient(circle at 16% 18%, rgba(37, 99, 235, 0.72) 0%, transparent 52%), radial-gradient(circle at 85% 22%, rgba(236, 72, 153, 0.64) 0%, transparent 50%), radial-gradient(circle at 50% 92%, rgba(16, 185, 129, 0.56) 0%, transparent 54%), linear-gradient(155deg, #090B1C 0%, #141236 100%)",
    primaryGlow: "#EC4899",
    secondaryGlow: "#2563EB",
    tertiaryGlow: "#10B981",
    accent: "#34D399",
    accentText: "#041610",
    motif: "waves",
    isLight: false,
    heatmapTheme: "hyperion",
  },
  // 9: Summary Studio — OLED Atelier
  {
    id: "studio",
    meshBackground:
      "radial-gradient(circle at 15% 12%, rgba(99, 102, 241, 0.35) 0%, transparent 48%), radial-gradient(circle at 85% 88%, rgba(16, 185, 129, 0.28) 0%, transparent 50%), linear-gradient(160deg, #07080D 0%, #0D101B 100%)",
    primaryGlow: "#10B981",
    secondaryGlow: "#6366F1",
    tertiaryGlow: "#06B6D4",
    accent: "#34D399",
    accentText: "#041610",
    motif: "arcs",
    isLight: false,
    heatmapTheme: "iridescent",
  },
]
