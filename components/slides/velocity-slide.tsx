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
  nextAccent?: string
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
  nextAccent,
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
      teaser="You shipped nonstop."
      teaserSub={`Measuring your ${stats.year} cadence`}
      nextAccent={nextAccent}
    >
      <div className="space-y-3.5">
        {/* Monumental Display Stat */}
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-mono uppercase tracking-widest text-white/75">
              Contributions in {stats.year}
            </p>
            <span
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold shadow"
              style={{
                background: "linear-gradient(90deg, #4ADE80 0%, #22D3EE 100%)",
                color: "#04180B",
              }}
            >
              <Zap className="h-3 w-3" />
              {stats.archetype.percentileLabel}
            </span>
          </div>

          <h2 className="font-display text-5xl sm:text-6xl font-black tracking-tighter text-white leading-[0.95]">
            <AnimatedNumber value={stats.totalContributions} />
          </h2>

          <p className="text-xs sm:text-sm text-white/80 pt-0.5">
            Averaging <span className="font-bold text-white">{stats.dailyAverage}</span> per active
            day — peaking in{" "}
            <span className="font-bold text-emerald-300">{stats.bestMonth.name}</span>.
          </p>
        </div>

        {/* Liquid Glass 12-Month Pillar Chart */}
        <div className="liquid-tile rounded-2xl p-3 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="uppercase tracking-wider text-white/70">Monthly Pulse</span>
            <span className="font-bold tabular-nums text-emerald-300">
              {activeMonth
                ? `${activeMonth.month}: ${activeMonth.contributions.toLocaleString()}`
                : `${stats.bestMonth.name}: ${stats.bestMonth.contributions.toLocaleString()}`}
            </span>
          </div>

          <div className="h-24 flex items-end justify-between gap-1.5 pt-1">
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
                  className="flex-1 h-full flex flex-col items-center justify-end gap-1 group cursor-pointer focus:outline-none"
                >
                  <div className="w-full flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-md transition-all duration-500 ${
                        isBest
                          ? "shadow-[0_0_16px_rgba(74,222,128,0.45)]"
                          : "bg-white/25 group-hover:bg-cyan-300"
                      }`}
                      style={{
                        height: `${pct}%`,
                        background: isBest
                          ? "linear-gradient(180deg, #4ADE80 0%, #14B8A6 100%)"
                          : undefined,
                      }}
                    />
                  </div>
                  <span
                    className={`text-[9px] font-mono uppercase ${
                      isBest ? "font-bold text-emerald-300" : "text-white/65"
                    }`}
                  >
                    {m.shortMonth.slice(0, 1)}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* 3 Liquid Glass Telemetry Cards */}
        <div className="grid grid-cols-3 gap-2">
          <div className="liquid-tile rounded-xl p-2.5 space-y-0.5">
            <div className="flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-white/70">
              <CalendarCheck2 className="h-3 w-3 text-emerald-300" />
              <span>Active Rate</span>
            </div>
            <p className="font-display text-lg sm:text-xl font-black text-white tabular-nums">
              {stats.activeRate}%
            </p>
            <p className="text-[10px] text-white/70 tabular-nums">{stats.activeDays} days</p>
          </div>

          <div className="liquid-tile rounded-xl p-2.5 space-y-0.5">
            <div className="flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-white/70">
              <Activity className="h-3 w-3 text-cyan-300" />
              <span>Daily Pace</span>
            </div>
            <p className="font-display text-lg sm:text-xl font-black text-white tabular-nums">
              {stats.dailyAverage}
            </p>
            <p className="text-[10px] text-white/70">per active day</p>
          </div>

          <div className="liquid-tile rounded-xl p-2.5 space-y-0.5">
            <div className="flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-white/70">
              <Flame className="h-3 w-3 text-lime-300" />
              <span>Peak Day</span>
            </div>
            <p className="font-display text-lg sm:text-xl font-black text-white tabular-nums">
              {stats.bestDay ? stats.bestDay.count : 0}
            </p>
            <p className="text-[10px] text-white/70 truncate">
              {stats.bestDay ? formatShortDate(stats.bestDay.date) : "—"}
            </p>
          </div>
        </div>
      </div>
    </SlideWrapper>
  )
}
