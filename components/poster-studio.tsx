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
type CardLayout = "pop" | "gallery" | "prism"
type BlendKey = "cobalt" | "chrome" | "vermilion" | "lime" | "pink"
type UtilityTab = "embed" | "compare" | null

interface PosterStudioProps {
  user: GitHubUser
  stats: GitHubStats
  onOpenYoy?: () => void
}

interface BlendTokens {
  label: string
  isLight: boolean
  swatchGradient: string
  popBg: string
  galleryWash: string
  accent: string
  pillBg: string
  pillText: string
  prismBorder: string
}

const COLOR_BLENDS: Record<BlendKey, BlendTokens> = {
  cobalt: {
    label: "Cobalt Blue",
    isLight: false,
    swatchGradient: "linear-gradient(135deg, #1A4BFF 0%, #00D2FF 100%)",
    popBg:
      "radial-gradient(circle at 88% 12%, rgba(0, 210, 255, 0.32) 0%, transparent 48%), linear-gradient(155deg, #1A4BFF 0%, #0E34D6 100%)",
    galleryWash:
      "radial-gradient(circle at 90% 10%, rgba(26, 75, 255, 0.16) 0%, transparent 48%), #FAF6EE",
    accent: "#FFD400",
    pillBg: "#FFD400",
    pillText: "#0B0C0E",
    prismBorder: "linear-gradient(135deg, #1A4BFF 0%, #00D2FF 50%, #FFD400 100%)",
  },
  chrome: {
    label: "Chrome Yellow",
    isLight: true,
    swatchGradient: "linear-gradient(135deg, #FFD400 0%, #FF9500 100%)",
    popBg:
      "radial-gradient(circle at 14% 14%, rgba(255, 245, 160, 0.52) 0%, transparent 48%), linear-gradient(155deg, #FFD400 0%, #FFC300 100%)",
    galleryWash:
      "radial-gradient(circle at 90% 10%, rgba(255, 212, 0, 0.25) 0%, transparent 48%), #FAF6EE",
    accent: "#1A4BFF",
    pillBg: "#0B0C0E",
    pillText: "#FFD400",
    prismBorder: "linear-gradient(135deg, #FFD400 0%, #FF6B00 50%, #1A4BFF 100%)",
  },
  vermilion: {
    label: "Vermilion Red",
    isLight: false,
    swatchGradient: "linear-gradient(135deg, #FF3B30 0%, #FF6B00 100%)",
    popBg:
      "radial-gradient(circle at 86% 16%, rgba(255, 130, 92, 0.30) 0%, transparent 48%), linear-gradient(155deg, #FF3B30 0%, #D91E2A 100%)",
    galleryWash:
      "radial-gradient(circle at 90% 10%, rgba(255, 59, 48, 0.16) 0%, transparent 48%), #FAF6EE",
    accent: "#39D353",
    pillBg: "#0D1117",
    pillText: "#39D353",
    prismBorder: "linear-gradient(135deg, #FF3B30 0%, #FFD400 50%, #39D353 100%)",
  },
  lime: {
    label: "Acid Lime",
    isLight: true,
    swatchGradient: "linear-gradient(135deg, #B8F527 0%, #39D353 100%)",
    popBg:
      "radial-gradient(circle at 86% 14%, rgba(226, 255, 145, 0.48) 0%, transparent 48%), linear-gradient(155deg, #B8F527 0%, #9EE617 100%)",
    galleryWash:
      "radial-gradient(circle at 90% 10%, rgba(184, 245, 39, 0.28) 0%, transparent 48%), #FAF6EE",
    accent: "#1A4BFF",
    pillBg: "#0B0C0E",
    pillText: "#B8F527",
    prismBorder: "linear-gradient(135deg, #B8F527 0%, #00D2FF 50%, #1A4BFF 100%)",
  },
  pink: {
    label: "Hyper Pink",
    isLight: false,
    swatchGradient: "linear-gradient(135deg, #FF2E88 0%, #6D28D9 100%)",
    popBg:
      "radial-gradient(circle at 14% 16%, rgba(255, 132, 188, 0.32) 0%, transparent 48%), linear-gradient(155deg, #FF2E88 0%, #D81B6B 100%)",
    galleryWash:
      "radial-gradient(circle at 90% 10%, rgba(255, 46, 136, 0.16) 0%, transparent 48%), #FAF6EE",
    accent: "#FFD400",
    pillBg: "#FFD400",
    pillText: "#0B0C0E",
    prismBorder: "linear-gradient(135deg, #FF2E88 0%, #6D28D9 50%, #00D2FF 100%)",
  },
}

export function PosterStudio({ user, stats, onOpenYoy }: PosterStudioProps) {
  const router = useRouter()
  const [layout, setLayout] = useState<CardLayout>("pop")
  const [blend, setBlend] = useState<BlendKey>("cobalt")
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
  const isLightCard = isGallery || (!isPrism && palette.isLight)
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
        backgroundColor: isGallery ? "#FAF6EE" : "#090A0D",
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

  const textColor = isLightCard ? "#0B0C0E" : "#FFFFFF"
  const mutedColor = isLightCard ? "rgba(11, 12, 14, 0.72)" : "rgba(255, 255, 255, 0.78)"
  const surfaceBg = isLightCard
    ? "rgba(255, 255, 255, 0.62)"
    : isPrism
      ? "rgba(255, 255, 255, 0.06)"
      : "rgba(8, 10, 18, 0.30)"
  const surfaceBorder = isLightCard
    ? "1.5px solid rgba(11, 12, 14, 0.14)"
    : "1.5px solid rgba(255, 255, 255, 0.22)"
  const cardAccent = isLightCard ? "#1A4BFF" : palette.accent

  return (
    <div className="space-y-3.5 flex flex-col items-center w-full">
      {/* Layout + Aspect + Bright Primary Swatches */}
      <div className="w-full max-w-sm space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex rounded-full border border-white/15 bg-black/35 p-1 gap-0.5">
            {(["pop", "gallery", "prism"] as CardLayout[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setLayout(item)}
                className={`px-3 py-1 rounded-full text-[11px] font-mono capitalize transition-colors cursor-pointer ${
                  layout === item
                    ? "bg-[#FFD400] text-[#0B0C0E] font-bold"
                    : "text-white/75 hover:text-white"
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
                  ? "bg-white text-[#0B0C0E] font-bold"
                  : "text-white/75 hover:text-white"
              }`}
            >
              4:5
            </button>
            <button
              type="button"
              onClick={() => setAspect("story")}
              className={`px-2.5 py-1 rounded-full text-[11px] font-mono transition-colors cursor-pointer ${
                aspect === "story"
                  ? "bg-white text-[#0B0C0E] font-bold"
                  : "text-white/75 hover:text-white"
              }`}
            >
              9:16
            </button>
          </div>
        </div>

        {/* 5 Bright Primary Swatches */}
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-mono uppercase tracking-widest text-white/75">
            Primary · {palette.label}
          </span>
          <div className="flex items-center gap-2">
            {(Object.keys(COLOR_BLENDS) as BlendKey[]).map((key) => {
              const active = blend === key
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setBlend(key)}
                  aria-label={`Select ${COLOR_BLENDS[key].label} theme`}
                  title={COLOR_BLENDS[key].label}
                  className={`h-5 w-5 rounded-full transition-transform cursor-pointer ${
                    active ? "scale-125 ring-2 ring-white ring-offset-2 ring-offset-[#090A0D]" : "opacity-85 hover:opacity-100"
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
          padding: isPrism ? "2px" : "0px",
          background: isPrism ? palette.prismBorder : "transparent",
        }}
      >
        <div
          className={`w-full rounded-[22px] p-4 flex flex-col justify-between relative overflow-hidden ${
            aspect === "story" ? "min-h-[430px]" : "min-h-[340px]"
          }`}
          style={{
            background: isGallery
              ? palette.galleryWash
              : isPrism
                ? "#090A0D"
                : palette.popBg,
            border: isPrism
              ? "none"
              : isLightCard
                ? "1.5px solid rgba(11, 12, 14, 0.16)"
                : "1.5px solid rgba(255, 255, 255, 0.22)",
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
                backgroundColor: isGallery ? "#0B0C0E" : palette.pillBg,
                color: isGallery ? "#B8F527" : palette.pillText,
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
            <p className="text-sm font-serif italic pt-0.5 font-semibold" style={{ color: cardAccent }}>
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
              <div
                className="h-1.5 w-full rounded-full overflow-hidden flex gap-[2px]"
                style={{ background: isLightCard ? "rgba(11,12,14,0.12)" : "rgba(0,0,0,0.3)" }}
              >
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
              background: isLightCard ? "rgba(255, 255, 255, 0.88)" : "rgba(13, 17, 23, 0.90)",
              border: surfaceBorder,
            }}
          >
            <ContributionHeatmap
              days={stats.contributionCalendar}
              year={stats.year}
              variant="compact"
              theme={(isLightCard ? "gallery" : "iridescent") as PosterTheme}
              isLight={isLightCard}
            />
          </div>

          {/* Colophon Footer */}
          <div
            className="pt-2 mt-2 flex items-center justify-between text-[10px] font-mono relative z-10"
            style={{
              borderTop: isLightCard ? "1px solid rgba(11,12,14,0.12)" : "1px solid rgba(255,255,255,0.18)",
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
            className="h-9 rounded-full font-bold text-xs cursor-pointer border-0 shadow-lg bg-[#FFD400] text-[#0B0C0E] hover:bg-[#FFE14D]"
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
            {isCopied ? <Check className="h-3.5 w-3.5 text-[#39D353]" /> : <Link2 className="h-3.5 w-3.5" />}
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
            className="h-9 rounded-full border-[#39D353]/40 bg-[#39D353]/15 hover:bg-[#39D353]/25 hover:text-[#39D353] text-[#39D353] text-xs font-semibold cursor-pointer"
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
                ? "border-[#FFD400]/60 bg-[#FFD400]/15 text-[#FFD400] font-bold"
                : "border-white/15 bg-white/[0.05] text-white/80 hover:text-white"
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>README Embed</span>
          </button>

          <button
            type="button"
            onClick={() => setUtilityTab((prev) => (prev === "compare" ? null : "compare"))}
            className={`h-9 rounded-full border text-[11px] font-mono inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              utilityTab === "compare"
                ? "border-[#1A4BFF]/60 bg-[#1A4BFF]/25 text-white font-bold"
                : "border-white/15 bg-white/[0.05] text-white/80 hover:text-white"
            }`}
          >
            <Swords className="h-3.5 w-3.5" />
            <span>VS &amp; YoY</span>
          </button>
        </div>

        {utilityTab === "embed" && (
          <div className="rounded-2xl border border-white/15 bg-black/40 p-3.5 space-y-2.5 animate-atelier-in">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#FFD400] font-semibold">
                Live GitHub README SVG
              </span>
              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="inline-flex items-center gap-1 text-[11px] font-mono text-white/85 hover:text-[#FFD400] cursor-pointer"
              >
                {isMarkdownCopied ? (
                  <>
                    <Check className="h-3 w-3 text-[#39D353]" />
                    <span className="text-[#39D353]">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy Markdown</span>
                  </>
                )}
              </button>
            </div>

            <img
              src={cardApiPath}
              alt={`Live GitHub README SVG preview for @${user.login}`}
              className="w-full rounded-xl border border-white/10"
            />

            <pre className="text-[10px] font-mono text-white/75 bg-black/50 rounded-lg p-2 overflow-x-auto">
              <code>{readmeMarkdown}</code>
            </pre>
          </div>
        )}

        {utilityTab === "compare" && (
          <div className="rounded-2xl border border-white/15 bg-black/40 p-3.5 space-y-2.5 animate-atelier-in">
            {onOpenYoy && stats.year > 2020 && (
              <Button
                type="button"
                variant="outline"
                onClick={onOpenYoy}
                className="w-full h-9 rounded-full border-[#B8F527]/35 bg-[#B8F527]/12 hover:bg-[#B8F527]/22 hover:text-[#B8F527] text-[#B8F527] text-xs font-mono cursor-pointer"
              >
                <History className="h-3.5 w-3.5" />
                <span>
                  Compare {stats.year} vs {stats.year - 1}
                </span>
              </Button>
            )}

            <form onSubmit={handleCompareFriend} className="flex items-center gap-1.5">
              <input
                type="text"
                value={friendHandle}
                onChange={(e) => setFriendHandle(e.target.value)}
                placeholder="@friend handle"
                aria-label="Compare against another GitHub user"
                className="flex-1 h-9 rounded-full border border-white/15 bg-black/40 px-3.5 text-xs font-mono text-white placeholder:text-white/40 focus:outline-none focus:border-[#FFD400]"
              />
              <Button
                type="submit"
                variant="outline"
                className="h-9 px-3.5 rounded-full border-white/20 bg-white/[0.08] hover:bg-white/[0.16] hover:text-white text-white text-xs font-mono cursor-pointer"
              >
                <Swords className="h-3.5 w-3.5" />
                <span>VS</span>
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
