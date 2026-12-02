"use client"

import { useCallback, useRef, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { toPng } from "html-to-image"
import { Check, Code2, Copy, Download, History, Link2, Share2, Star, Swords } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ContributionHeatmap, type PosterTheme } from "@/components/contribution-heatmap"
import type { GitHubStats, GitHubUser } from "@/lib/types"

type PosterAspect = "card" | "story"
type CollectibleTheme = "pulse" | "sunset" | "berry" | "cream"

interface PosterStudioProps {
  user: GitHubUser
  stats: GitHubStats
  onOpenYoy?: () => void
}

interface ThemeTokens {
  label: string
  bg: string
  border: string
  surface: string
  surfaceBorder: string
  text: string
  muted: string
  accent: string
  pillBg: string
  pillText: string
}

const POSTER_THEMES: Record<CollectibleTheme, ThemeTokens> = {
  pulse: {
    label: "Pulse",
    bg: "#07140E",
    border: "#183929",
    surface: "#0D2118",
    surfaceBorder: "#1C4532",
    text: "#FFFFFF",
    muted: "#94B8A5",
    accent: "#1ED760",
    pillBg: "#1ED760",
    pillText: "#05140A",
  },
  sunset: {
    label: "Sunset",
    bg: "#111547",
    border: "#2A307A",
    surface: "#191E5C",
    surfaceBorder: "#32388C",
    text: "#FFFFFF",
    muted: "#B4BAE8",
    accent: "#FF6B4A",
    pillBg: "#FF6B4A",
    pillText: "#FFFFFF",
  },
  berry: {
    label: "Berry",
    bg: "#2D0920",
    border: "#5E1945",
    surface: "#3F0F2E",
    surfaceBorder: "#6D2052",
    text: "#FFFFFF",
    muted: "#E8B0D0",
    accent: "#F43F8E",
    pillBg: "#F43F8E",
    pillText: "#FFFFFF",
  },
  cream: {
    label: "Cream",
    bg: "#F6F2E8",
    border: "#D8D0BE",
    surface: "#EAE3D2",
    surfaceBorder: "#CFC6B2",
    text: "#111114",
    muted: "#57534E",
    accent: "#15803D",
    pillBg: "#111114",
    pillText: "#1ED760",
  },
}

export function PosterStudio({ user, stats, onOpenYoy }: PosterStudioProps) {
  const router = useRouter()
  const [theme, setTheme] = useState<CollectibleTheme>("pulse")
  const [aspect, setAspect] = useState<PosterAspect>("card")
  const [isDownloading, setIsDownloading] = useState(false)
  const [isCopied, setIsCopied] = useState(false)
  const [isMarkdownCopied, setIsMarkdownCopied] = useState(false)
  const [friendHandle, setFriendHandle] = useState("")

  const cardRef = useRef<HTMLDivElement>(null)
  const palette = POSTER_THEMES[theme]
  const proxiedAvatar = `/api/avatar?url=${encodeURIComponent(user.avatar_url)}`

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://githubdevwrap.vercel.app"

  const shareUrl = `${origin}/?u=${encodeURIComponent(user.login)}&year=${stats.year}`
  const cardApiPath = `/api/card?username=${encodeURIComponent(user.login)}&year=${stats.year}&theme=${theme}`
  const readmeMarkdown = `[![DevWrapped ${stats.year}](${origin}${cardApiPath})](${shareUrl})`

  const handleDownload = useCallback(async () => {
    if (!cardRef.current) return
    try {
      setIsDownloading(true)
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        backgroundColor: palette.bg,
        pixelRatio: 3,
        style: {
          transform: "scale(1)",
        },
      })
      const link = document.createElement("a")
      link.download = `devwrapped-${user.login}-${stats.year}-${theme}.png`
      link.href = dataUrl
      link.click()
    } catch (err) {
      console.error("Poster export failed:", err)
    } finally {
      setIsDownloading(false)
    }
  }, [palette.bg, stats.year, theme, user.login])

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

  return (
    <div className="space-y-4 flex flex-col items-center w-full">
      {/* Studio Controls */}
      <div className="w-full max-w-sm flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-full border border-white/15 bg-black/35 p-1 gap-0.5">
          {(Object.keys(POSTER_THEMES) as CollectibleTheme[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTheme(key)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-mono transition-colors cursor-pointer ${
                theme === key
                  ? "bg-[#1ED760] text-[#05140A] font-bold"
                  : "text-white/70 hover:text-white"
              }`}
            >
              {POSTER_THEMES[key].label}
            </button>
          ))}
        </div>

        <div className="inline-flex rounded-full border border-white/15 bg-black/35 p-1 gap-0.5">
          <button
            type="button"
            onClick={() => setAspect("card")}
            className={`px-2.5 py-1 rounded-full text-[11px] font-mono transition-colors cursor-pointer ${
              aspect === "card"
                ? "bg-white text-[#08090E] font-bold"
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
                ? "bg-white text-[#08090E] font-bold"
                : "text-white/70 hover:text-white"
            }`}
          >
            9:16
          </button>
        </div>
      </div>

      {/* Downloadable Collectible Wrapped Poster */}
      <div
        ref={cardRef}
        className={`w-full max-w-sm rounded-3xl p-5 flex flex-col justify-between relative overflow-hidden transition-all ${
          aspect === "story" ? "min-h-[530px]" : "min-h-[430px]"
        }`}
        style={{
          backgroundColor: palette.bg,
          border: `1px solid ${palette.border}`,
          color: palette.text,
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={proxiedAvatar}
              alt={user.login}
              crossOrigin="anonymous"
              className="h-11 w-11 rounded-full object-cover shrink-0"
              style={{ border: `2px solid ${palette.accent}` }}
            />
            <div className="min-w-0">
              <p className="text-sm font-extrabold truncate" style={{ color: palette.text }}>
                {user.name || user.login}
              </p>
              <p className="text-[11px] font-mono truncate" style={{ color: palette.muted }}>
                @{user.login}
              </p>
            </div>
          </div>

          <span
            className="inline-block text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full font-bold shrink-0"
            style={{ backgroundColor: palette.pillBg, color: palette.pillText }}
          >
            {stats.archetype.percentileLabel}
          </span>
        </div>

        {/* Hero Contributions & Title */}
        <div className="py-3 space-y-1">
          <div className="flex items-baseline justify-between">
            <span
              className="text-[10px] font-mono uppercase tracking-[0.2em]"
              style={{ color: palette.muted }}
            >
              Wrapped {stats.year}
            </span>
            <span className="text-[11px] font-mono font-bold" style={{ color: palette.accent }}>
              {stats.dailyAverage} / active day
            </span>
          </div>
          <p className="text-4xl font-extrabold tracking-tight tabular-nums" style={{ color: palette.text }}>
            {stats.totalContributions.toLocaleString()}
          </p>
          <p className="text-xs font-serif italic" style={{ color: palette.accent }}>
            {stats.archetype.title}
          </p>
        </div>

        {/* 2x2 Key Telemetry */}
        <div className="grid grid-cols-2 gap-2.5">
          <div
            className="rounded-xl p-3"
            style={{ backgroundColor: palette.surface, border: `1px solid ${palette.surfaceBorder}` }}
          >
            <p className="text-[9px] font-mono uppercase tracking-wider" style={{ color: palette.muted }}>
              Longest Streak
            </p>
            <p className="text-lg font-extrabold tabular-nums mt-0.5" style={{ color: palette.text }}>
              {stats.longestStreak} days
            </p>
          </div>

          <div
            className="rounded-xl p-3"
            style={{ backgroundColor: palette.surface, border: `1px solid ${palette.surfaceBorder}` }}
          >
            <p className="text-[9px] font-mono uppercase tracking-wider" style={{ color: palette.muted }}>
              Active Days
            </p>
            <p className="text-lg font-extrabold tabular-nums mt-0.5" style={{ color: palette.text }}>
              {stats.activeDays}{" "}
              <span className="text-xs font-normal" style={{ color: palette.muted }}>
                ({stats.activeRate}%)
              </span>
            </p>
          </div>

          <div
            className="rounded-xl p-3"
            style={{ backgroundColor: palette.surface, border: `1px solid ${palette.surfaceBorder}` }}
          >
            <p className="text-[9px] font-mono uppercase tracking-wider" style={{ color: palette.muted }}>
              Best Month
            </p>
            <p className="text-sm font-bold truncate mt-0.5" style={{ color: palette.text }}>
              {stats.bestMonth.name}
            </p>
          </div>

          <div
            className="rounded-xl p-3"
            style={{ backgroundColor: palette.surface, border: `1px solid ${palette.surfaceBorder}` }}
          >
            <p className="text-[9px] font-mono uppercase tracking-wider" style={{ color: palette.muted }}>
              Peak Weekday
            </p>
            <p className="text-sm font-bold truncate mt-0.5" style={{ color: palette.text }}>
              {stats.mostActiveDay}
            </p>
          </div>
        </div>

        {/* Top Languages Strip */}
        {stats.topLanguages.length > 0 && (
          <div className="space-y-1.5 pt-3">
            <div className="h-2 w-full rounded-full overflow-hidden flex gap-[2px]">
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
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-mono">
              {stats.topLanguages.slice(0, 3).map((lang) => (
                <span key={lang.name} className="inline-flex items-center gap-1" style={{ color: palette.muted }}>
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: lang.color }}
                  />
                  {lang.name} {lang.percentage}%
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Compact Heatmap */}
        <div
          className="rounded-xl p-2.5 mt-3"
          style={{ backgroundColor: palette.surface, border: `1px solid ${palette.surfaceBorder}` }}
        >
          <ContributionHeatmap
            days={stats.contributionCalendar}
            year={stats.year}
            variant="compact"
            theme={theme as PosterTheme}
          />
        </div>

        {/* Colophon Footer */}
        <div
          className="pt-3 mt-3 flex items-center justify-between text-[10px] font-mono"
          style={{ borderTop: `1px solid ${palette.surfaceBorder}`, color: palette.muted }}
        >
          <span>devwrapped · {stats.detectedStack.name}</span>
          <span className="font-bold" style={{ color: palette.accent }}>
            {stats.year}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="w-full max-w-sm space-y-2.5">
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            onClick={handleDownload}
            disabled={isDownloading}
            className="h-11 rounded-full bg-[#1ED760] text-[#05140A] hover:bg-[#1ED760]/90 font-bold text-xs cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>{isDownloading ? "Rendering..." : "Download PNG"}</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={handleCopyLink}
            className="h-11 rounded-full border-white/15 bg-white/[0.06] hover:bg-white/[0.12] text-white text-xs cursor-pointer"
          >
            {isCopied ? <Check className="h-4 w-4 text-[#1ED760]" /> : <Link2 className="h-4 w-4" />}
            <span>{isCopied ? "Link Copied" : "Copy Link"}</span>
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleShare("x")}
            className="h-10 rounded-full border-white/15 bg-white/[0.05] hover:bg-white/[0.12] text-xs cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Post X</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => handleShare("linkedin")}
            className="h-10 rounded-full border-white/15 bg-white/[0.05] hover:bg-white/[0.12] text-xs cursor-pointer"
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
            className="h-10 rounded-full border-[#1ED760]/35 bg-[#1ED760]/12 hover:bg-[#1ED760]/20 text-[#1ED760] text-xs font-semibold cursor-pointer"
          >
            <Star className="h-3.5 w-3.5" />
            <span>Star Repo</span>
          </Button>
        </div>

        {/* Compare & Year-over-Year Utility Strip */}
        <div className="rounded-2xl bg-white/[0.06] border border-white/12 p-3 space-y-2.5">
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
              className="flex-1 h-9 rounded-full border border-white/15 bg-black/35 px-3.5 text-xs font-mono text-white placeholder:text-white/40 focus:outline-none focus:border-[#1ED760]/70"
            />
            <Button
              type="submit"
              variant="outline"
              className="h-9 px-3.5 rounded-full border-white/15 bg-white/[0.08] hover:bg-white/[0.15] text-xs font-mono cursor-pointer"
            >
              <Swords className="h-3.5 w-3.5 text-[#1ED760]" />
              <span>VS</span>
            </Button>
          </form>
        </div>

        {/* Embed on GitHub README */}
        <div className="rounded-2xl bg-white/[0.06] border border-white/12 p-3.5 space-y-2.5 text-left">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-white/75">
              <Code2 className="h-3.5 w-3.5 text-[#1ED760]" />
              <span>Embed on GitHub README</span>
            </span>
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-[#1ED760] hover:underline cursor-pointer"
            >
              {isMarkdownCopied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              <span>{isMarkdownCopied ? "Copied!" : "Copy Markdown"}</span>
            </button>
          </div>

          <div className="rounded-xl overflow-hidden border border-white/12 bg-black/40">
            <img
              src={cardApiPath}
              alt={`Live GitHub README SVG preview for @${user.login}`}
              className="w-full h-auto block"
            />
          </div>

          <pre className="rounded-lg bg-black/40 border border-white/10 px-2.5 py-2 text-[10px] font-mono text-white/70 overflow-x-auto whitespace-nowrap">
            {readmeMarkdown}
          </pre>
        </div>
      </div>
    </div>
  )
}
