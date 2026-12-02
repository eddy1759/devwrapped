"use client"

import { useState, type ReactNode } from "react"
import { Activity, CalendarCheck2, Flame, Zap } from "lucide-react"
import { SlideWrapper } from "@/components/slide-wrapper"
import { AnimatedNumber } from "@/components/animated-number"
import { SLIDE_THEMES, type SlideTheme } from "@/lib/slide-themes"
import type { GitHubStats } from "@/lib/types"

interface VelocitySlideProps {
  stats: GitHubStats
  theme?: SlideTheme
  progressHeader?: ReactNode
}

function formatShortDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })
}

export function VelocitySlide({
  stats,
  theme = SLIDE_THEMES[1],
  progressHeader,
}: VelocitySlideProps) {
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null)
  const monthly = stats.monthlyActivity || []
  const maxMonth = Math.max(...monthly.map((m) => m.contributions), 1)
  const activeMonth = monthly.find((m) => m.month === hoveredMonth)

  return (
    <SlideWrapper
      theme={theme}
      progressHeader={progressHeader}
      eyebrow="Output & Cadence"
      eyebrowIcon={<Activity className="h-3.5 w-3.5" />}
      chapter="02 · Velocity"
    >
      <div className="space-y-6">
        {/* Giant Spotify-Scale Stat */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-mono uppercase tracking-widest text-white/70">
              Contributions in {stats.year}
            </p>
            <span
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-mono font-bold"
              style={{ backgroundColor: theme.accent, color: theme.accentText }}
            >
              <Zap className="h-3 w-3" />
              {stats.archetype.percentileLabel}
            </span>
          </div>

          <h2 className="text-6xl sm:text-7xl font-extrabold tracking-tighter text-white leading-none">
            <AnimatedNumber value={stats.totalContributions} />
          </h2>

          <p className="text-sm text-white/75">
            Shipped at <span className="font-bold text-white">{stats.dailyAverage}</span> contributions
            per active day — peaking in{" "}
            <span className="font-bold" style={{ color: theme.accent }}>
              {stats.bestMonth.name}
            </span>
            .
          </p>
        </div>

        {/* 12-Month Pillar Chart */}
        <div className="rounded-2xl bg-black/25 border border-white/15 p-4 space-y-3 backdrop-blur-sm">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="uppercase tracking-wider text-white/65">Monthly Pulse</span>
            <span className="font-semibold tabular-nums" style={{ color: theme.accent }}>
              {activeMonth
                ? `${activeMonth.month}: ${activeMonth.contributions.toLocaleString()}`
                : `${stats.bestMonth.name}: ${stats.bestMonth.contributions.toLocaleString()}`}
            </span>
          </div>

          <div className="h-32 flex items-end justify-between gap-1.5 pt-2">
            {monthly.map((m) => {
              const isBest = m.month === stats.bestMonth.name && m.contributions > 0
              const pct =
                m.contributions > 0 ? Math.max(8, Math.round((m.contributions / maxMonth) * 100)) : 4
              return (
                <button
                  key={m.month}
                  type="button"
                  onMouseEnter={() => setHoveredMonth(m.month)}
                  onMouseLeave={() => setHoveredMonth(null)}
                  onFocus={() => setHoveredMonth(m.month)}
                  aria-label={`${m.month}: ${m.contributions} contributions`}
                  className="flex-1 h-full flex flex-col items-center justify-end gap-1.5 group cursor-pointer focus:outline-none"
                >
                  <div className="w-full flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-md transition-all duration-500 ${
                        isBest
                          ? "shadow-[0_0_16px_rgba(30,215,96,0.45)]"
                          : "bg-white/25 group-hover:bg-lime-300"
                      }`}
                      style={{
                        height: `${pct}%`,
                        backgroundColor: isBest ? theme.accent : undefined,
                      }}
                    />
                  </div>
                  <span
                    className={`text-[10px] font-mono uppercase ${
                      isBest ? "font-bold text-white" : "text-white/60"
                    }`}
                  >
                    {m.shortMonth.slice(0, 1)}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* 3 Translucent Telemetry Cards */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-white/[0.08] border border-white/15 p-3.5 space-y-1">
            <div className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-white/70">
              <CalendarCheck2 className="h-3.5 w-3.5" style={{ color: theme.accent }} />
              <span>Active Rate</span>
            </div>
            <p className="text-lg sm:text-xl font-extrabold text-white tabular-nums">
              {stats.activeRate}%
            </p>
            <p className="text-[11px] text-white/65 tabular-nums">{stats.activeDays} days</p>
          </div>

          <div className="rounded-2xl bg-white/[0.08] border border-white/15 p-3.5 space-y-1">
            <div className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-white/70">
              <Activity className="h-3.5 w-3.5 text-lime-300" />
              <span>Daily Pace</span>
            </div>
            <p className="text-lg sm:text-xl font-extrabold text-white tabular-nums">
              {stats.dailyAverage}
            </p>
            <p className="text-[11px] text-white/65">per active day</p>
          </div>

          <div className="rounded-2xl bg-white/[0.08] border border-white/15 p-3.5 space-y-1">
            <div className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-white/70">
              <Flame className="h-3.5 w-3.5" style={{ color: theme.accent }} />
              <span>Peak Day</span>
            </div>
            <p className="text-lg sm:text-xl font-extrabold text-white tabular-nums">
              {stats.bestDay ? stats.bestDay.count : 0}
            </p>
            <p className="text-[11px] text-white/65 truncate">
              {stats.bestDay ? formatShortDate(stats.bestDay.date) : "—"}
            </p>
          </div>
        </div>
      </div>
    </SlideWrapper>
  )
}
