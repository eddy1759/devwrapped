"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowRight, TrendingDown, TrendingUp, X } from "lucide-react"
import type { GitHubStats } from "@/lib/types"

interface YoyModalProps {
  isOpen: boolean
  onClose: () => void
  username: string
  currentStats: GitHubStats
}

function formatDeltaBadge(prev: number, curr: number): { label: string; positive: boolean | null } {
  if (prev === 0 && curr === 0) return { label: "0%", positive: null }
  if (prev === 0) return { label: "New", positive: true }
  const pct = Math.round(((curr - prev) / prev) * 100)
  if (pct === 0) return { label: "0%", positive: null }
  return {
    label: `${pct > 0 ? "+" : ""}${pct}%`,
    positive: pct > 0,
  }
}

export function YoyModal({ isOpen, onClose, username, currentStats }: YoyModalProps) {
  const prevYear = currentStats.year - 1
  const cacheKey = `${username.toLowerCase()}:${prevYear}`

  const cacheRef = useRef<Record<string, GitHubStats>>({})
  const [prevStats, setPrevStats] = useState<GitHubStats | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen) return

    const cached = cacheRef.current[cacheKey]
    if (cached) {
      setPrevStats(cached)
      setError(null)
      return
    }

    let cancelled = false
    const loadPrev = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const tz = new Date().getTimezoneOffset()
        const params = new URLSearchParams({
          username,
          year: String(prevYear),
          tz: String(tz),
        })
        const res = await fetch(`/api/github/stats?${params.toString()}`)
        const payload = await res.json().catch(() => ({}))
        if (!res.ok) {
          throw new Error(payload.error || `Unable to load ${prevYear} telemetry.`)
        }
        if (!cancelled) {
          cacheRef.current[cacheKey] = payload.stats
          setPrevStats(payload.stats)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : `Failed to fetch ${prevYear} data.`)
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    loadPrev()
    return () => {
      cancelled = true
    }
  }, [cacheKey, isOpen, prevYear, username])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const maxMonthly = prevStats
    ? Math.max(
        ...currentStats.monthlyActivity.map((m) => m.contributions),
        ...prevStats.monthlyActivity.map((m) => m.contributions),
        1,
      )
    : 1

  const metrics = prevStats
    ? [
        {
          label: "Contributions",
          prev: prevStats.totalContributions,
          curr: currentStats.totalContributions,
          suffix: "",
        },
        {
          label: "Longest Streak",
          prev: prevStats.longestStreak,
          curr: currentStats.longestStreak,
          suffix: "d",
        },
        {
          label: "Active Days",
          prev: prevStats.activeDays,
          curr: currentStats.activeDays,
          suffix: "",
        },
        {
          label: "Daily Pace",
          prev: prevStats.dailyAverage,
          curr: currentStats.dailyAverage,
          suffix: "",
        },
        {
          label: "PRs Merged",
          prev: prevStats.pullRequestsMerged,
          curr: currentStats.pullRequestsMerged,
          suffix: "",
        },
      ]
    : []

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="yoy-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-atelier-in"
      onClick={onClose}
    >
      <div
        className="wrapped-stage-shadow rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-6"
        style={{
          background: "linear-gradient(155deg, #0A1B14 0%, #111326 100%)",
          border: "1px solid rgba(30, 215, 96, 0.28)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/12">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#1ED760] font-semibold">
              Year-over-Year Evolution
            </p>
            <h2 id="yoy-modal-title" className="text-xl sm:text-2xl font-extrabold text-white mt-1">
              @{username} · {prevYear} <ArrowRight className="inline h-4 w-4 text-white/60 mx-0.5" />{" "}
              <span className="text-[#1ED760]">{currentStats.year}</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close year-over-year modal"
            className="h-9 w-9 rounded-full border border-white/15 bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {isLoading ? (
          <div className="py-12 text-center space-y-3">
            <div className="h-7 w-7 border-2 border-[#1ED760] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-mono text-white/70">
              Loading {prevYear} archive for @{username}...
            </p>
          </div>
        ) : error || !prevStats ? (
          <div className="atelier-subcard rounded-2xl p-6 text-center text-sm text-white/75">
            {error || `No data available for ${prevYear}.`}
          </div>
        ) : (
          <>
            {/* 5 Delta Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {metrics.map((m) => {
                const badge = formatDeltaBadge(m.prev, m.curr)
                return (
                  <div key={m.label} className="atelier-subcard rounded-2xl p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-white/65">
                        {m.label}
                      </span>
                      <span
                        className={`inline-flex items-center gap-0.5 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full tabular-nums ${
                          badge.positive === true
                            ? "bg-[#1ED760]/20 text-[#1ED760]"
                            : badge.positive === false
                              ? "bg-rose-500/20 text-rose-300"
                              : "bg-white/10 text-white/70"
                        }`}
                      >
                        {badge.positive === true && <TrendingUp className="h-2.5 w-2.5" />}
                        {badge.positive === false && <TrendingDown className="h-2.5 w-2.5" />}
                        {badge.label}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-2 tabular-nums">
                      <span className="text-xl font-extrabold text-white">
                        {m.curr.toLocaleString()}
                        {m.suffix}
                      </span>
                      <span className="text-xs font-mono text-white/60">
                        from {m.prev.toLocaleString()}
                        {m.suffix}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Overlaid 12-Month Side-by-Side Comparison */}
            <div className="atelier-subcard rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="uppercase tracking-wider text-white/65">Monthly Cadence</span>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 text-white/65">
                    <span className="h-2 w-2 rounded-xs bg-white/30" />
                    {prevYear}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#1ED760] font-bold">
                    <span className="h-2 w-2 rounded-xs bg-[#1ED760]" />
                    {currentStats.year}
                  </span>
                </div>
              </div>

              <div className="h-32 flex items-end justify-between gap-2 pt-2">
                {currentStats.monthlyActivity.map((currMonth, i) => {
                  const prevMonth = prevStats.monthlyActivity[i]
                  const prevPct =
                    prevMonth && prevMonth.contributions > 0
                      ? Math.max(6, Math.round((prevMonth.contributions / maxMonthly) * 100))
                      : 3
                  const currPct =
                    currMonth.contributions > 0
                      ? Math.max(6, Math.round((currMonth.contributions / maxMonthly) * 100))
                      : 3

                  return (
                    <div
                      key={currMonth.month}
                      title={`${currMonth.month}: ${prevYear} (${prevMonth?.contributions || 0}) → ${currentStats.year} (${currMonth.contributions})`}
                      className="flex-1 h-full flex flex-col items-center justify-end gap-1.5"
                    >
                      <div className="w-full flex-1 flex items-end gap-[2px]">
                        <div
                          className="flex-1 rounded-t-sm bg-white/25"
                          style={{ height: `${prevPct}%` }}
                        />
                        <div
                          className="flex-1 rounded-t-sm bg-[#1ED760]"
                          style={{ height: `${currPct}%` }}
                        />
                      </div>
                      <span className="text-[9px] font-mono text-white/70">
                        {currMonth.shortMonth.slice(0, 1)}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Qualitative Shift */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                {
                  label: "Best Month",
                  prev: prevStats.bestMonth.name,
                  curr: currentStats.bestMonth.name,
                },
                {
                  label: "Top Tongue",
                  prev: prevStats.topLanguages[0]?.name || "—",
                  curr: currentStats.topLanguages[0]?.name || "—",
                },
                {
                  label: "Commit Grade",
                  prev: prevStats.commitDiscipline.grade,
                  curr: currentStats.commitDiscipline.grade,
                },
                {
                  label: "Rank Tier",
                  prev: prevStats.archetype.rankLabel,
                  curr: currentStats.archetype.rankLabel,
                },
              ].map((item) => (
                <div key={item.label} className="atelier-subcard rounded-xl p-3 space-y-1">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-white/60">
                    {item.label}
                  </p>
                  <p className="text-xs font-semibold text-white truncate">
                    <span className="text-white/60">{item.prev}</span> →{" "}
                    <span className="text-[#1ED760]">{item.curr}</span>
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
