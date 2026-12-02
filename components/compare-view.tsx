"use client"

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toPng } from "html-to-image"
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Crown,
  Download,
  Link2,
  RefreshCw,
  Share2,
  Swords,
  Terminal,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import type { CompareResponse } from "@/lib/types"

interface CompareViewProps {
  initialUserA: string
  initialUserB: string
  initialYear: number
}

export function CompareView({ initialUserA, initialUserB, initialYear }: CompareViewProps) {
  const router = useRouter()
  const currentYear = new Date().getFullYear()
  const years = [currentYear, currentYear - 1, currentYear - 2]

  const [year, setYear] = useState<number>(
    years.includes(initialYear) ? initialYear : currentYear,
  )
  const [data, setData] = useState<CompareResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [nextLeft, setNextLeft] = useState(initialUserA)
  const [nextRight, setNextRight] = useState(initialUserB)
  const [isDownloading, setIsDownloading] = useState(false)
  const [isCopied, setIsCopied] = useState(false)

  const cardRef = useRef<HTMLDivElement>(null)

  const loadComparison = useCallback(
    async (targetYear: number) => {
      setIsLoading(true)
      setError(null)
      try {
        const tz = new Date().getTimezoneOffset()
        const params = new URLSearchParams({
          a: initialUserA,
          b: initialUserB,
          year: String(targetYear),
          tz: String(tz),
        })
        const res = await fetch(`/api/github/compare?${params.toString()}`)
        const payload = await res.json().catch(() => ({}))
        if (!res.ok) {
          throw new Error(payload.error || "Unable to compare those GitHub handles.")
        }
        setData(payload as CompareResponse)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load comparison.")
      } finally {
        setIsLoading(false)
      }
    },
    [initialUserA, initialUserB],
  )

  useEffect(() => {
    loadComparison(year)
  }, [loadComparison, year])

  const handleYearSwitch = (nextYear: number) => {
    setYear(nextYear)
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href)
      url.searchParams.set("year", String(nextYear))
      window.history.replaceState({}, "", `${url.pathname}${url.search}`)
    }
  }

  const handleComparePair = (e: FormEvent) => {
    e.preventDefault()
    const cleanA = nextLeft.trim().replace(/^@/, "")
    const cleanB = nextRight.trim().replace(/^@/, "")
    if (!cleanA || !cleanB) return
    router.push(`/vs/${encodeURIComponent(cleanA)}/${encodeURIComponent(cleanB)}?year=${year}`)
  }

  const handleDownload = useCallback(async () => {
    if (!cardRef.current || !data) return
    try {
      setIsDownloading(true)
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        backgroundColor: "#091118",
        pixelRatio: 3,
        style: { transform: "scale(1)" },
      })
      const link = document.createElement("a")
      link.download = `devwrapped-${data.left.user.login}-vs-${data.right.user.login}-${year}.png`
      link.href = dataUrl
      link.click()
    } catch (err) {
      console.error("VS poster download failed:", err)
    } finally {
      setIsDownloading(false)
    }
  }, [data, year])

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/vs/${encodeURIComponent(initialUserA)}/${encodeURIComponent(initialUserB)}?year=${year}`
      : `https://githubdevwrap.vercel.app/vs/${encodeURIComponent(initialUserA)}/${encodeURIComponent(initialUserB)}?year=${year}`

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2000)
  }

  const handleShareX = () => {
    if (!data) return
    const headline =
      data.winner === "tie"
        ? `@${data.left.user.login} vs @${data.right.user.login} ended in a ${data.score.left}–${data.score.right} draw`
        : `@${data.winner === "left" ? data.left.user.login : data.right.user.login} takes our ${year} DevWrapped head-to-head (${data.score.left}–${data.score.right})`
    const text = encodeURIComponent(`${headline} #DevWrapped`)
    window.open(
      `https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(shareUrl)}`,
      "_blank",
      "noopener,noreferrer",
    )
  }

  return (
    <div className="relative z-10 min-h-screen flex flex-col">
      {/* Top Bar */}
      <header className="w-full max-w-4xl mx-auto px-4 pt-5 pb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="h-8 w-8 rounded-full bg-[#1ED760]/15 border border-[#1ED760]/40 flex items-center justify-center text-[#1ED760] group-hover:bg-[#1ED760]/25 transition-colors">
              <Terminal className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold tracking-tight text-white">
              Dev<span className="font-serif italic text-[#1ED760] font-normal text-base">Wrapped</span>
            </span>
          </Link>
          <span className="text-[11px] font-mono uppercase tracking-widest text-white/75 border border-white/15 bg-white/[0.06] px-3 py-0.5 rounded-full">
            Head-to-Head
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-full border border-white/15 bg-white/[0.06] p-0.5">
            {years.map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => yr !== year && handleYearSwitch(yr)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-mono transition-colors cursor-pointer ${
                  yr === year
                    ? "bg-[#1ED760] text-[#05140A] font-bold"
                    : "text-white/70 hover:text-white"
                }`}
              >
                {yr}
              </button>
            ))}
          </div>

          <Link
            href="/"
            className="h-8 px-3.5 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] inline-flex items-center gap-1.5 text-xs text-white/80 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Unwrap Single</span>
          </Link>
        </div>
      </header>

      <div className="w-full max-w-4xl mx-auto px-4 py-6 space-y-6 flex-1">
        {isLoading ? (
          <div className="wrapped-glass rounded-3xl p-10 text-center space-y-4 animate-atelier-in">
            <div className="h-12 w-12 rounded-2xl bg-[#1ED760]/15 border border-[#1ED760]/35 flex items-center justify-center mx-auto">
              <div className="h-5 w-5 border-2 border-[#1ED760] border-t-transparent rounded-full animate-spin" />
            </div>
            <p className="text-lg font-bold text-white">
              Comparing @{initialUserA} vs @{initialUserB}
            </p>
            <p className="text-xs font-mono text-white/65">
              Analyzing {year} contributions, streaks, stars &amp; commit craft
            </p>
          </div>
        ) : error || !data ? (
          <div className="wrapped-glass rounded-3xl p-8 max-w-md mx-auto text-center space-y-5 animate-atelier-in">
            <div className="h-12 w-12 rounded-2xl bg-rose-500/15 border border-rose-400/35 flex items-center justify-center mx-auto text-rose-300">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-white">Comparison Unavailable</h2>
              <p className="text-sm text-white/70">{error || "Could not load comparison."}</p>
            </div>
            <div className="flex gap-2.5 justify-center">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/")}
                className="rounded-full border-white/15 bg-white/[0.06] hover:bg-white/[0.12] hover:text-white cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Home</span>
              </Button>
              <Button
                type="button"
                onClick={() => loadComparison(year)}
                className="rounded-full bg-[#1ED760] text-[#05140A] font-bold cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Retry</span>
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Downloadable VS Card */}
            <div
              ref={cardRef}
              className="rounded-3xl p-6 sm:p-8 space-y-6 animate-atelier-in"
              style={{
                backgroundColor: "#091118",
                border: "1px solid #1E2E3A",
                color: "#FFFFFF",
              }}
            >
              {/* Matchup Header */}
              <div
                className="flex flex-col sm:flex-row items-center justify-between gap-5 pb-6"
                style={{ borderBottom: "1px solid #1A2734" }}
              >
                {/* Left User (#1ED760) */}
                <div className="flex items-center gap-3.5 min-w-0 flex-1 w-full sm:w-auto">
                  <img
                    src={`/api/avatar?url=${encodeURIComponent(data.left.user.avatar_url)}`}
                    alt={data.left.user.login}
                    crossOrigin="anonymous"
                    className="h-14 w-14 rounded-full object-cover shrink-0"
                    style={{ border: "2.5px solid #1ED760" }}
                  />
                  <div className="min-w-0">
                    <p className="text-base font-extrabold truncate" style={{ color: "#FFFFFF" }}>
                      {data.left.user.name || data.left.user.login}
                    </p>
                    <p className="text-xs font-mono font-bold truncate" style={{ color: "#1ED760" }}>
                      @{data.left.user.login}
                    </p>
                    <p className="text-[11px] font-mono" style={{ color: "#A6B0C3" }}>
                      {data.left.stats.archetype.percentileLabel}
                    </p>
                  </div>
                </div>

                {/* Center Score Crest */}
                <div className="flex flex-col items-center gap-1.5 shrink-0 px-3">
                  <div
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: data.winner === "right" ? "#A855F7" : "#1ED760",
                      color: data.winner === "right" ? "#FFFFFF" : "#05140A",
                    }}
                  >
                    {data.winner !== "tie" ? (
                      <Crown className="h-3.5 w-3.5" />
                    ) : (
                      <Swords className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {data.winner === "tie"
                        ? `Dead Heat ${data.score.left}–${data.score.right}`
                        : `@${data.winner === "left" ? data.left.user.login : data.right.user.login} leads ${Math.max(data.score.left, data.score.right)}–${Math.min(data.score.left, data.score.right)}`}
                    </span>
                  </div>
                  <span
                    className="text-[10px] font-mono uppercase tracking-[0.2em]"
                    style={{ color: "#A6B0C3" }}
                  >
                    DevWrapped {year}
                  </span>
                </div>

                {/* Right User (#A855F7) */}
                <div className="flex items-center sm:flex-row-reverse gap-3.5 min-w-0 flex-1 w-full sm:w-auto sm:text-right">
                  <img
                    src={`/api/avatar?url=${encodeURIComponent(data.right.user.avatar_url)}`}
                    alt={data.right.user.login}
                    crossOrigin="anonymous"
                    className="h-14 w-14 rounded-full object-cover shrink-0"
                    style={{ border: "2.5px solid #A855F7" }}
                  />
                  <div className="min-w-0">
                    <p className="text-base font-extrabold truncate" style={{ color: "#FFFFFF" }}>
                      {data.right.user.name || data.right.user.login}
                    </p>
                    <p className="text-xs font-mono font-bold truncate" style={{ color: "#C084FC" }}>
                      @{data.right.user.login}
                    </p>
                    <p className="text-[11px] font-mono" style={{ color: "#A6B0C3" }}>
                      {data.right.stats.archetype.percentileLabel}
                    </p>
                  </div>
                </div>
              </div>

              {/* 5-Metric Proportional Scoreboard */}
              <div className="space-y-4">
                {data.scoreboard.map((row) => {
                  const total = row.leftValue + row.rightValue
                  const leftPct =
                    total > 0 ? Math.max(8, Math.round((row.leftValue / total) * 100)) : 50
                  const rightPct = 100 - leftPct

                  return (
                    <div key={row.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span
                          className="font-bold tabular-nums"
                          style={{ color: row.winner === "left" ? "#1ED760" : "#CBD5E1" }}
                        >
                          {row.leftValue.toLocaleString()}
                          {row.suffix || ""}
                        </span>
                        <span
                          className="text-[11px] uppercase tracking-widest"
                          style={{ color: "#A6B0C3" }}
                        >
                          {row.label}
                        </span>
                        <span
                          className="font-bold tabular-nums"
                          style={{ color: row.winner === "right" ? "#C084FC" : "#CBD5E1" }}
                        >
                          {row.rightValue.toLocaleString()}
                          {row.suffix || ""}
                        </span>
                      </div>

                      <div
                        className="h-3 w-full rounded-full overflow-hidden flex gap-[2px]"
                        style={{ backgroundColor: "#131E29" }}
                      >
                        <div
                          className="h-full transition-all duration-500"
                          style={{
                            width: `${leftPct}%`,
                            backgroundColor: row.winner === "left" ? "#1ED760" : "#225B3A",
                          }}
                        />
                        <div
                          className="h-full transition-all duration-500"
                          style={{
                            width: `${rightPct}%`,
                            backgroundColor: row.winner === "right" ? "#A855F7" : "#442866",
                          }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Card Footer */}
              <div
                className="pt-4 flex items-center justify-between text-[10px] font-mono"
                style={{ borderTop: "1px solid #1A2734", color: "#A6B0C3" }}
              >
                <span>devwrapped · head-to-head</span>
                <span className="font-bold" style={{ color: "#1ED760" }}>
                  {year}
                </span>
              </div>
            </div>

            {/* Action Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  onClick={handleDownload}
                  disabled={isDownloading}
                  className="h-10 rounded-full bg-[#1ED760] text-[#05140A] hover:bg-[#1ED760]/90 font-bold text-xs cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>{isDownloading ? "Rendering..." : "Download VS PNG"}</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCopyLink}
                  className="h-10 rounded-full border-white/15 bg-white/[0.06] hover:bg-white/[0.12] hover:text-white text-white text-xs cursor-pointer"
                >
                  {isCopied ? <Check className="h-4 w-4 text-[#1ED760]" /> : <Link2 className="h-4 w-4" />}
                  <span>{isCopied ? "Copied" : "Copy Link"}</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleShareX}
                  className="h-10 rounded-full border-white/15 bg-white/[0.06] hover:bg-white/[0.12] hover:text-white text-white text-xs cursor-pointer"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Post X</span>
                </Button>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono">
                <Link
                  href={`/?u=${encodeURIComponent(data.left.user.login)}&year=${year}`}
                  className="px-3.5 py-2 rounded-full border border-[#1ED760]/30 bg-[#1ED760]/10 hover:bg-[#1ED760]/20 text-[#1ED760] font-semibold transition-colors"
                >
                  @{data.left.user.login} Wrapped →
                </Link>
                <Link
                  href={`/?u=${encodeURIComponent(data.right.user.login)}&year=${year}`}
                  className="px-3.5 py-2 rounded-full border border-purple-400/30 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 font-semibold transition-colors"
                >
                  @{data.right.user.login} Wrapped →
                </Link>
              </div>
            </div>

            {/* Context Breakdown Grid */}
            <div className="wrapped-glass rounded-3xl p-6 space-y-4">
              <h2 className="text-xs font-mono uppercase tracking-widest text-white/70">
                Engineering Context
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  {
                    label: "Primary Language",
                    left: data.left.stats.topLanguages[0]?.name || "Polyglot",
                    right: data.right.stats.topLanguages[0]?.name || "Polyglot",
                  },
                  {
                    label: "Signature Stack",
                    left: data.left.stats.detectedStack.name,
                    right: data.right.stats.detectedStack.name,
                  },
                  {
                    label: "Best Month",
                    left: `${data.left.stats.bestMonth.name} (${data.left.stats.bestMonth.contributions})`,
                    right: `${data.right.stats.bestMonth.name} (${data.right.stats.bestMonth.contributions})`,
                  },
                  {
                    label: "Strongest Weekday",
                    left: data.left.stats.mostActiveDay,
                    right: data.right.stats.mostActiveDay,
                  },
                  {
                    label: "Chronotype",
                    left: data.left.stats.chronotype.label,
                    right: data.right.stats.chronotype.label,
                  },
                  {
                    label: "Archetype",
                    left: data.left.stats.archetype.title,
                    right: data.right.stats.archetype.title,
                  },
                ].map((ctx) => (
                  <div key={ctx.label} className="atelier-subcard rounded-2xl p-4 space-y-2">
                    <p className="text-[10px] font-mono uppercase tracking-widest text-white/60">
                      {ctx.label}
                    </p>
                    <div className="space-y-1 text-xs">
                      <p className="font-semibold text-[#1ED760] truncate">
                        @{data.left.user.login}: <span className="text-white font-normal">{ctx.left}</span>
                      </p>
                      <p className="font-semibold text-purple-300 truncate">
                        @{data.right.user.login}: <span className="text-white font-normal">{ctx.right}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Compare Another Pair */}
            <form
              onSubmit={handleComparePair}
              className="wrapped-glass rounded-3xl p-5 flex flex-col sm:flex-row items-center gap-3"
            >
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-white/75 shrink-0">
                <Swords className="h-4 w-4 text-[#1ED760]" />
                <span>New Matchup</span>
              </div>

              <div className="flex items-center gap-2 flex-1 w-full">
                <input
                  type="text"
                  value={nextLeft}
                  onChange={(e) => setNextLeft(e.target.value)}
                  placeholder="userA"
                  aria-label="First GitHub username"
                  className="w-full h-10 rounded-full border border-white/15 bg-black/35 px-4 text-xs font-mono text-white focus:outline-none focus:border-[#1ED760]"
                />
                <span className="text-xs font-mono text-white/60">vs</span>
                <input
                  type="text"
                  value={nextRight}
                  onChange={(e) => setNextRight(e.target.value)}
                  placeholder="userB"
                  aria-label="Second GitHub username"
                  className="w-full h-10 rounded-full border border-white/15 bg-black/35 px-4 text-xs font-mono text-white focus:outline-none focus:border-purple-400"
                />
              </div>

              <Button
                type="submit"
                className="h-10 px-5 rounded-full bg-[#1ED760] text-[#05140A] hover:bg-[#1ED760]/90 text-xs font-bold w-full sm:w-auto cursor-pointer"
              >
                <span>Compare</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
