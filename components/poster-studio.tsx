"use client"

import { useCallback, useRef, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { toPng } from "html-to-image"
import {
  Check,
  Code2,
  Copy,
  Download,
  History,
  Link2,
  Share2,
  Star,
  Swords,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { ContributionHeatmap, type PosterTheme } from "@/components/contribution-heatmap"
import type { GitHubStats, GitHubUser } from "@/lib/types"

type PosterAspect = "card" | "story"
type CardLayout = "aurora" | "gallery" | "prism"
type BlendKey = "iridescent" | "solaris" | "hyperion" | "botanical" | "noir"
type UtilityTab = "embed" | "compare" | null

interface PosterStudioProps {
  user: GitHubUser
  stats: GitHubStats
  onOpenYoy?: () => void
}

interface BlendTokens {
  label: string
  swatchGradient: string
  auroraBg: string
  galleryWash: string
  accent: string
  accentText: string
  pillBg: string
  pillText: string
  prismBorder: string
}

const COLOR_BLENDS: Record<BlendKey, BlendTokens> = {
  iridescent: {
    label: "Iridescent",
    swatchGradient: "linear-gradient(135deg, #10B981 0%, #06B6D4 52%, #7C3AED 100%)",
    auroraBg:
      "radial-gradient(circle at 12% 14%, rgba(124, 58, 237, 0.80) 0%, transparent 52%), radial-gradient(circle at 88% 20%, rgba(6, 182, 212, 0.65) 0%, transparent 48%), radial-gradient(circle at 52% 94%, rgba(16, 185, 129, 0.65) 0%, transparent 56%), linear-gradient(155deg, #070B1E 0%, #0E1734 100%)",
    galleryWash:
      "radial-gradient(circle at 90% 10%, rgba(16, 185, 129, 0.18) 0%, transparent 45%), radial-gradient(circle at 10% 92%, rgba(124, 58, 237, 0.14) 0%, transparent 48%), #FAF8F4",
    accent: "#34D399",
    accentText: "#041610",
    pillBg: "#34D399",
    pillText: "#041610",
    prismBorder: "linear-gradient(135deg, #10B981 0%, #06B6D4 50%, #7C3AED 100%)",
  },
  solaris: {
    label: "Solaris",
    swatchGradient: "linear-gradient(135deg, #F97316 0%, #EC4899 52%, #4F46E5 100%)",
    auroraBg:
      "radial-gradient(circle at 15% 15%, rgba(79, 70, 229, 0.82) 0%, transparent 52%), radial-gradient(circle at 88% 25%, rgba(249, 115, 22, 0.72) 0%, transparent 50%), radial-gradient(circle at 48% 94%, rgba(236, 72, 153, 0.68) 0%, transparent 54%), linear-gradient(155deg, #150C2E 0%, #24103B 100%)",
    galleryWash:
      "radial-gradient(circle at 90% 10%, rgba(249, 115, 22, 0.20) 0%, transparent 45%), radial-gradient(circle at 10% 92%, rgba(236, 72, 153, 0.16) 0%, transparent 48%), #FAF8F4",
    accent: "#FB923C",
    accentText: "#1C0802",
    pillBg: "#FB923C",
    pillText: "#1C0802",
    prismBorder: "linear-gradient(135deg, #F97316 0%, #EC4899 50%, #4F46E5 100%)",
  },
  hyperion: {
    label: "Hyperion",
    swatchGradient: "linear-gradient(135deg, #3B82F6 0%, #8B5CF6 52%, #EC4899 100%)",
    auroraBg:
      "radial-gradient(circle at 84% 16%, rgba(236, 72, 153, 0.72) 0%, transparent 50%), radial-gradient(circle at 14% 28%, rgba(59, 130, 246, 0.76) 0%, transparent 52%), radial-gradient(circle at 55% 94%, rgba(139, 92, 246, 0.68) 0%, transparent 54%), linear-gradient(155deg, #120B2E 0%, #21103C 100%)",
    galleryWash:
      "radial-gradient(circle at 90% 10%, rgba(139, 92, 246, 0.20) 0%, transparent 45%), radial-gradient(circle at 10% 92%, rgba(59, 130, 246, 0.16) 0%, transparent 48%), #FAF8F4",
    accent: "#F472B6",
    accentText: "#1C0512",
    pillBg: "#F472B6",
    pillText: "#1C0512",
    prismBorder: "linear-gradient(135deg, #3B82F6 0%, #8B5CF6 50%, #EC4899 100%)",
  },
  botanical: {
    label: "Botanical",
    swatchGradient: "linear-gradient(135deg, #22C55E 0%, #14B8A6 52%, #0284C7 100%)",
    auroraBg:
      "radial-gradient(circle at 86% 12%, rgba(34, 197, 94, 0.72) 0%, transparent 50%), radial-gradient(circle at 10% 35%, rgba(2, 132, 199, 0.74) 0%, transparent 52%), radial-gradient(circle at 55% 92%, rgba(20, 184, 166, 0.68) 0%, transparent 54%), linear-gradient(155deg, #051624 0%, #0A2736 100%)",
    galleryWash:
      "radial-gradient(circle at 90% 10%, rgba(34, 197, 94, 0.18) 0%, transparent 45%), radial-gradient(circle at 10% 92%, rgba(20, 184, 166, 0.16) 0%, transparent 48%), #FAF8F4",
    accent: "#4ADE80",
    accentText: "#04180B",
    pillBg: "#4ADE80",
    pillText: "#04180B",
    prismBorder: "linear-gradient(135deg, #22C55E 0%, #14B8A6 50%, #0284C7 100%)",
  },
  noir: {
    label: "Amber Noir",
    swatchGradient: "linear-gradient(135deg, #F59E0B 0%, #F43F5E 52%, #312E81 100%)",
    auroraBg:
      "radial-gradient(circle at 86% 14%, rgba(251, 191, 36, 0.64) 0%, transparent 48%), radial-gradient(circle at 12% 28%, rgba(244, 63, 94, 0.68) 0%, transparent 52%), radial-gradient(circle at 52% 94%, rgba(49, 46, 129, 0.80) 0%, transparent 56%), linear-gradient(155deg, #1A0B22 0%, #291024 100%)",
    galleryWash:
      "radial-gradient(circle at 90% 10%, rgba(245, 158, 11, 0.20) 0%, transparent 45%), radial-gradient(circle at 10% 92%, rgba(244, 63, 94, 0.14) 0%, transparent 48%), #FAF8F4",
    accent: "#FCD34D",
    accentText: "#1E1102",
    pillBg: "#FCD34D",
    pillText: "#1E1102",
    prismBorder: "linear-gradient(135deg, #F59E0B 0%, #F43F5E 50%, #6366F1 100%)",
  },
}

export function PosterStudio({ user, stats, onOpenYoy }: PosterStudioProps) {
  const router = useRouter()
  const [layout, setLayout] = useState<CardLayout>("aurora")
  const [blend, setBlend] = useState<BlendKey>("iridescent")
  const [aspect, setAspect] = useState<PosterAspect>("card")
  const [utilityTab, setUtilityTab] = useState<UtilityTab>(null)
  const [isDownloading, setIsDownloading] = useState(false)
  const [isCopied, setIsCopied] = useState(false)
  const [isMarkdownCopied, setIsMarkdownCopied] = useState(false)
  const [friendHandle, setFriendHandle] = useState("")

  const cardRef = useRef<HTMLDivElement>(null)
  const palette = COLOR_BLENDS[blend]
  const isGallery = layout === "gallery"
  const isPrism = layout === "prism"
  const proxiedAvatar = `/api/avatar?url=${encodeURIComponent(user.avatar_url)}`

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://githubdevwrap.vercel.app"

  const cardThemeParam = isGallery ? "gallery" : blend
  const shareUrl = `${origin}/?u=${encodeURIComponent(user.login)}&year=${stats.year}`
  const cardApiPath = `/api/card?username=${encodeURIComponent(user.login)}&year=${stats.year}&theme=${cardThemeParam}`
  const readmeMarkdown = `[![DevWrapped ${stats.year}](${origin}${cardApiPath})](${shareUrl})`

  const handleDownload = useCallback(async () => {
    if (!cardRef.current) return
    try {
      setIsDownloading(true)
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        backgroundColor: isGallery ? "#FAF8F4" : "#06060A",
        pixelRatio: 3,
        style: {
          transform: "scale(1)",
        },
      })
      const link = document.createElement("a")
      link.download = `devwrapped-${user.login}-${stats.year}-${layout}-${blend}.png`
      link.href = dataUrl
      link.click()
    } catch (err) {
      console.error("Poster export failed:", err)
    } finally {
      setIsDownloading(false)
    }
  }, [blend, isGallery, layout, stats.year, user.login])

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2000)
  }

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(readmeMarkdown)
    setIsMarkdownCopied(true)
    setTimeout(() => setIsMarkdownCopied(false), 2000)
  }

  const handleCompareFriend = (e: FormEvent) => {
    e.preventDefault()
    const clean = friendHandle.trim().replace(/^@/, "")
    if (!clean || clean.toLowerCase() === user.login.toLowerCase()) return
    router.push(`/vs/${encodeURIComponent(user.login)}/${encodeURIComponent(clean)}?year=${stats.year}`)
  }

  const handleShare = (platform: "x" | "linkedin") => {
    const topLang = stats.topLanguages[0]?.name || "Code"
    const text = encodeURIComponent(
      `My ${stats.year} DevWrapped: ${stats.totalContributions.toLocaleString()} contributions, ${stats.longestStreak}-day streak, and ${topLang} as my #1 language. #DevWrapped`,
    )
    const encodedUrl = encodeURIComponent(shareUrl)
    const target =
      platform === "x"
        ? `https://twitter.com/intent/tweet?text=${text}&url=${encodedUrl}`
        : `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`

    window.open(target, "_blank", "noopener,noreferrer")
  }

  const textColor = isGallery ? "#09090B" : "#FFFFFF"
  const mutedColor = isGallery ? "#52525B" : "rgba(255, 255, 255, 0.72)"
  const surfaceBg = isGallery
    ? "rgba(255, 255, 255, 0.72)"
    : isPrism
      ? "rgba(255, 255, 255, 0.05)"
      : "rgba(6, 8, 16, 0.34)"
  const surfaceBorder = isGallery
    ? "1px solid rgba(9, 9, 11, 0.1)"
    : "1px solid rgba(255, 255, 255, 0.15)"
  const cardAccent = isGallery ? "#059669" : palette.accent

  return (
    <div className="space-y-4 flex flex-col items-center w-full">
      {/* Layout + Aspect + Color Blend Controls */}
      <div className="w-full max-w-sm space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex rounded-full border border-white/15 bg-black/35 p-1 gap-0.5">
            {(["aurora", "gallery", "prism"] as CardLayout[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setLayout(item)}
                className={`px-3 py-1 rounded-full text-[11px] font-mono capitalize transition-colors cursor-pointer ${
                  layout === item
                    ? "bg-white text-[#06070B] font-bold"
                    : "text-white/70 hover:text-white"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-full border border-white/15 bg-black/35 p-1 gap-0.5">
            <button
              type="button"
              onClick={() => setAspect("card")}
              className={`px-2.5 py-1 rounded-full text-[11px] font-mono transition-colors cursor-pointer ${
                aspect === "card"
                  ? "bg-white text-[#06070B] font-bold"
                  : "text-white/70 hover:text-white"
              }`}
            >
              4:5
            </button>
            <button
              type="button"
              onClick={() => setAspect("story")}
              className={`px-2.5 py-1 rounded-full text-[11px] font-mono transition-colors cursor-pointer ${
                aspect === "story"
                  ? "bg-white text-[#06070B] font-bold"
                  : "text-white/70 hover:text-white"
              }`}
            >
              9:16
            </button>
          </div>
        </div>

        {/* 5 Harmonious Multi-Stop Color Blend Swatches */}
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-mono uppercase tracking-widest text-white/65">
            Color Blend · {palette.label}
          </span>
          <div className="flex items-center gap-2">
            {(Object.keys(COLOR_BLENDS) as BlendKey[]).map((key) => {
              const active = blend === key
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setBlend(key)}
                  aria-label={`Select ${COLOR_BLENDS[key].label} color blend`}
                  title={COLOR_BLENDS[key].label}
                  className={`h-5 w-5 rounded-full transition-transform cursor-pointer ${
                    active ? "scale-125 ring-2 ring-white ring-offset-2 ring-offset-[#090B12]" : "opacity-80 hover:opacity-100"
                  }`}
                  style={{ background: COLOR_BLENDS[key].swatchGradient }}
                />
              )
            })}
          </div>
        </div>
      </div>

      {/* Downloadable Collectible Summary Card */}
      <div
        ref={cardRef}
        className="w-full max-w-sm rounded-[24px] transition-all"
        style={{
          padding: isPrism ? "1.5px" : "0px",
          background: isPrism ? palette.prismBorder : "transparent",
        }}
      >
        <div
          className={`w-full rounded-[23px] p-4 flex flex-col justify-between relative overflow-hidden ${
            aspect === "story" ? "min-h-[430px]" : "min-h-[340px]"
          }`}
          style={{
            background: isGallery
              ? palette.galleryWash
              : isPrism
                ? "#06060A"
                : palette.auroraBg,
            border: isPrism
              ? "none"
              : isGallery
                ? "1px solid rgba(9, 9, 11, 0.12)"
                : "1px solid rgba(255, 255, 255, 0.18)",
            color: textColor,
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 relative z-10">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={proxiedAvatar}
                alt={user.login}
                crossOrigin="anonymous"
                className="h-10 w-10 rounded-full object-cover shrink-0"
                style={{ border: `2px solid ${cardAccent}` }}
              />
              <div className="min-w-0">
                <p className="font-display text-sm font-extrabold truncate" style={{ color: textColor }}>
                  {user.name || user.login}
                </p>
                <p className="text-[11px] font-mono truncate" style={{ color: mutedColor }}>
                  @{user.login}
                </p>
              </div>
            </div>

            <span
              className="inline-block text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full font-bold shrink-0"
              style={{
                backgroundColor: isGallery ? "#09090B" : palette.pillBg,
                color: isGallery ? "#34D399" : palette.pillText,
              }}
            >
              {stats.archetype.percentileLabel}
            </span>
          </div>

          {/* Hero Contributions & Archetype */}
          <div className="py-2 space-y-0.5 relative z-10">
            <div className="flex items-baseline justify-between">
              <span
                className="text-[10px] font-mono uppercase tracking-[0.2em]"
                style={{ color: mutedColor }}
              >
                Wrapped {stats.year}
              </span>
              <span className="text-[11px] font-mono font-bold" style={{ color: cardAccent }}>
                {stats.dailyAverage} / active day
              </span>
            </div>
            <p
              className="font-display text-4xl font-black tracking-tight tabular-nums leading-none"
              style={{ color: textColor }}
            >
              {stats.totalContributions.toLocaleString()}
            </p>
            <p className="text-sm font-serif italic pt-0.5" style={{ color: cardAccent }}>
              {stats.archetype.title}
            </p>
          </div>

          {/* 2x2 Key Telemetry */}
          <div className="grid grid-cols-2 gap-2 relative z-10">
            <div className="rounded-xl p-2.5" style={{ background: surfaceBg, border: surfaceBorder }}>
              <p className="text-[9px] font-mono uppercase tracking-wider" style={{ color: mutedColor }}>
                Longest Streak
              </p>
              <p className="font-display text-base font-black tabular-nums mt-0.5" style={{ color: textColor }}>
                {stats.longestStreak} days
              </p>
            </div>

            <div className="rounded-xl p-2.5" style={{ background: surfaceBg, border: surfaceBorder }}>
              <p className="text-[9px] font-mono uppercase tracking-wider" style={{ color: mutedColor }}>
                Active Days
              </p>
              <p className="font-display text-base font-black tabular-nums mt-0.5" style={{ color: textColor }}>
                {stats.activeDays}{" "}
                <span className="text-xs font-sans font-normal" style={{ color: mutedColor }}>
                  ({stats.activeRate}%)
                </span>
              </p>
            </div>

            <div className="rounded-xl p-2.5" style={{ background: surfaceBg, border: surfaceBorder }}>
              <p className="text-[9px] font-mono uppercase tracking-wider" style={{ color: mutedColor }}>
                Best Month
              </p>
              <p className="font-display text-sm font-bold truncate mt-0.5" style={{ color: textColor }}>
                {stats.bestMonth.name}
              </p>
            </div>

            <div className="rounded-xl p-2.5" style={{ background: surfaceBg, border: surfaceBorder }}>
              <p className="text-[9px] font-mono uppercase tracking-wider" style={{ color: mutedColor }}>
                Peak Weekday
              </p>
              <p className="font-display text-sm font-bold truncate mt-0.5" style={{ color: textColor }}>
                {stats.mostActiveDay}
              </p>
            </div>
          </div>

          {/* Top Languages Strip */}
          {stats.topLanguages.length > 0 && (
            <div className="space-y-1 pt-2 relative z-10">
              <div className="h-1.5 w-full rounded-full overflow-hidden flex gap-[2px]">
                {stats.topLanguages.map((lang) => (
                  <div
                    key={lang.name}
                    className="h-full"
                    style={{
                      width: `${Math.max(lang.percentage, 4)}%`,
                      backgroundColor: lang.color,
                    }}
                  />
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] font-mono">
                {stats.topLanguages.slice(0, 3).map((lang) => (
                  <span key={lang.name} className="inline-flex items-center gap-1" style={{ color: mutedColor }}>
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: lang.color }}
                    />
                    {lang.name} {lang.percentage < 1 ? "<1%" : `${lang.percentage}%`}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Compact Heatmap */}
          <div
            className="rounded-xl p-2 mt-2 relative z-10"
            style={{
              background: isGallery ? "rgba(255, 255, 255, 0.85)" : "rgba(13, 17, 23, 0.72)",
              border: surfaceBorder,
            }}
          >
            <ContributionHeatmap
              days={stats.contributionCalendar}
              year={stats.year}
              variant="compact"
              theme={(isGallery ? "gallery" : blend) as PosterTheme}
              isLight={isGallery}
            />
          </div>

          {/* Colophon Footer */}
          <div
            className="pt-2 mt-2 flex items-center justify-between text-[10px] font-mono relative z-10"
            style={{
              borderTop: isGallery ? "1px solid rgba(9,9,11,0.1)" : "1px solid rgba(255,255,255,0.14)",
              color: mutedColor,
            }}
          >
            <span>devwrapped · {stats.detectedStack.name}</span>
            <span className="font-bold" style={{ color: cardAccent }}>
              {stats.year}
            </span>
          </div>
        </div>
      </div>

      {/* Primary Share Actions */}
      <div className="w-full max-w-sm space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            onClick={handleDownload}
            disabled={isDownloading}
            className="h-9 rounded-full font-bold text-xs cursor-pointer border-0 shadow-lg"
            style={{ background: palette.swatchGradient, color: "#FFFFFF" }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isDownloading ? "Rendering..." : "Save Image"}</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={handleCopyLink}
            className="h-9 rounded-full border-white/20 bg-white/[0.08] hover:bg-white/[0.16] hover:text-white text-white text-xs cursor-pointer"
          >
            {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Link2 className="h-3.5 w-3.5" />}
            <span>{isCopied ? "Link Copied" : "Copy Link"}</span>
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleShare("x")}
            className="h-9 rounded-full border-white/15 bg-white/[0.05] hover:bg-white/[0.14] hover:text-white text-white text-xs cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Post X</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => handleShare("linkedin")}
            className="h-9 rounded-full border-white/15 bg-white/[0.05] hover:bg-white/[0.14] hover:text-white text-white text-xs cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>LinkedIn</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() =>
              window.open("https://github.com/eddy1759/devwrapped", "_blank", "noopener,noreferrer")
            }
            className="h-9 rounded-full border-emerald-400/35 bg-emerald-400/12 hover:bg-emerald-400/20 hover:text-emerald-200 text-emerald-300 text-xs font-semibold cursor-pointer"
          >
            <Star className="h-3.5 w-3.5" />
            <span>Star Repo</span>
          </Button>
        </div>

        {/* Progressive Disclosure Utility Drawers */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => setUtilityTab((prev) => (prev === "embed" ? null : "embed"))}
            className={`h-9 rounded-full border text-[11px] font-mono inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              utilityTab === "embed"
                ? "border-white/35 bg-white/15 text-white font-semibold"
                : "border-white/12 bg-white/[0.04] text-white/75 hover:text-white"
            }`}
          >
            <Code2 className="h-3.5 w-3.5 text-emerald-300" />
            <span>README Embed</span>
          </button>

          <button
            type="button"
            onClick={() => setUtilityTab((prev) => (prev === "compare" ? null : "compare"))}
            className={`h-9 rounded-full border text-[11px] font-mono inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              utilityTab === "compare"
                ? "border-white/35 bg-white/15 text-white font-semibold"
                : "border-white/12 bg-white/[0.04] text-white/75 hover:text-white"
            }`}
          >
            <Swords className="h-3.5 w-3.5 text-violet-300" />
            <span>VS &amp; YoY</span>
          </button>
        </div>

        {utilityTab === "compare" && (
          <div className="liquid-tile rounded-2xl p-3 space-y-2.5 animate-atelier-in">
            {stats.year > 2020 && onOpenYoy && (
              <button
                type="button"
                onClick={onOpenYoy}
                className="w-full h-9 rounded-full border border-violet-400/35 bg-violet-500/15 hover:bg-violet-500/25 text-violet-200 text-xs font-mono font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <History className="h-3.5 w-3.5" />
                <span>Compare {stats.year} vs {stats.year - 1}</span>
              </button>
            )}

            <form onSubmit={handleCompareFriend} className="flex items-center gap-2">
              <input
                type="text"
                value={friendHandle}
                onChange={(e) => setFriendHandle(e.target.value)}
                placeholder="@friend to duel..."
                aria-label="Compare against another GitHub username"
                className="flex-1 h-9 rounded-full border border-white/15 bg-black/35 px-3.5 text-xs font-mono text-white placeholder:text-white/40 focus:outline-none focus:border-emerald-400"
              />
              <Button
                type="submit"
                variant="outline"
                className="h-9 px-3.5 rounded-full border-white/15 bg-white/[0.08] hover:bg-white/[0.16] hover:text-white text-white text-xs font-mono cursor-pointer"
              >
                <Swords className="h-3.5 w-3.5 text-emerald-300" />
                <span>VS</span>
              </Button>
            </form>
          </div>
        )}

        {utilityTab === "embed" && (
          <div className="liquid-tile rounded-2xl p-3.5 space-y-2.5 text-left animate-atelier-in">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-white/75">
                <Code2 className="h-3.5 w-3.5 text-emerald-300" />
                <span>Live GitHub README SVG</span>
              </span>
              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-emerald-300 hover:underline cursor-pointer"
              >
                {isMarkdownCopied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                <span>{isMarkdownCopied ? "Copied!" : "Copy Markdown"}</span>
              </button>
            </div>

            <div className="rounded-xl overflow-hidden border border-white/15 bg-black/40">
              <img
                src={cardApiPath}
                alt={`Live GitHub README SVG preview for @${user.login}`}
                className="w-full h-auto block"
              />
            </div>

            <pre className="rounded-lg bg-black/40 border border-white/10 px-2.5 py-2 text-[10px] font-mono text-white/75 overflow-x-auto whitespace-nowrap">
              {readmeMarkdown}
            </pre>
          </div>
        )}
      </div>
    </div>
  )
}
