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
      <div className="space-y-3.5 text-[#0B0C0E]">
        {/* Monumental Display Stat */}
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-mono uppercase tracking-widest text-[#0B0C0E]/75 font-semibold">
              Contributions in {stats.year}
            </p>
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold shadow bg-[#0B0C0E] text-[#FFD400]">
              <Zap className="h-3 w-3" />
              {stats.archetype.percentileLabel}
            </span>
          </div>

          <h2 className="font-display text-5xl sm:text-6xl font-black tracking-tighter text-[#0B0C0E] leading-[0.95]">
            <AnimatedNumber value={stats.totalContributions} />
          </h2>

          <p className="text-xs sm:text-sm text-[#0B0C0E]/85 pt-0.5 font-medium">
            Averaging <span className="font-black text-[#0B0C0E]">{stats.dailyAverage}</span> per
            active day — peaking in{" "}
            <span className="font-black text-[#1A4BFF]">{stats.bestMonth.name}</span>.
          </p>
        </div>

        {/* Crisp 12-Month Pillar Chart */}
        <div className="pop-tile-light rounded-2xl p-3 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="uppercase tracking-wider text-[#0B0C0E]/70 font-semibold">
              Monthly Pulse
            </span>
            <span className="font-bold tabular-nums text-[#1A4BFF]">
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
                          ? "shadow-[0_0_12px_rgba(26,75,255,0.35)]"
                          : "bg-[#0B0C0E]/20 group-hover:bg-[#1A4BFF]/70"
                      }`}
                      style={{
                        height: `${pct}%`,
                        background: isBest
                          ? "linear-gradient(180deg, #1A4BFF 0%, #0E34D6 100%)"
                          : undefined,
                      }}
                    />
                  </div>
                  <span
                    className={`text-[9px] font-mono uppercase ${
                      isBest ? "font-black text-[#1A4BFF]" : "text-[#0B0C0E]/70 font-semibold"
                    }`}
                  >
                    {m.shortMonth.slice(0, 1)}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* 3 Pop Telemetry Cards */}
        <div className="grid grid-cols-3 gap-2">
          <div className="pop-tile-light rounded-xl p-2.5 space-y-0.5">
            <div className="flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-[#0B0C0E]/70 font-semibold">
              <CalendarCheck2 className="h-3 w-3 text-[#1A4BFF]" />
              <span>Active Rate</span>
            </div>
            <p className="font-display text-lg sm:text-xl font-black text-[#0B0C0E] tabular-nums">
              {stats.activeRate}%
            </p>
            <p className="text-[10px] text-[#0B0C0E]/70 tabular-nums font-medium">
              {stats.activeDays} days
            </p>
          </div>

          <div className="pop-tile-light rounded-xl p-2.5 space-y-0.5">
            <div className="flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-[#0B0C0E]/70 font-semibold">
              <Activity className="h-3 w-3 text-[#1A4BFF]" />
              <span>Daily Pace</span>
            </div>
            <p className="font-display text-lg sm:text-xl font-black text-[#0B0C0E] tabular-nums">
              {stats.dailyAverage}
            </p>
            <p className="text-[10px] text-[#0B0C0E]/70 font-medium">per active day</p>
          </div>

          <div className="pop-tile-light rounded-xl p-2.5 space-y-0.5">
            <div className="flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-[#0B0C0E]/70 font-semibold">
              <Flame className="h-3 w-3 text-[#D91E2A]" />
              <span>Peak Day</span>
            </div>
            <p className="font-display text-lg sm:text-xl font-black text-[#0B0C0E] tabular-nums">
              {stats.bestDay ? stats.bestDay.count : 0}
            </p>
            <p className="text-[10px] text-[#0B0C0E]/70 truncate font-medium">
              {stats.bestDay ? formatShortDate(stats.bestDay.date) : "—"}
            </p>
          </div>
        </div>
      </div>
    </SlideWrapper>
  )
}
