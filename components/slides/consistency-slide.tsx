"use client"

import type { ReactNode } from "react"
import { CalendarRange, Flame, ShieldCheck } from "lucide-react"
import { SlideWrapper } from "@/components/slide-wrapper"
import { AnimatedNumber } from "@/components/animated-number"
import { ContributionHeatmap } from "@/components/contribution-heatmap"
import { SLIDE_THEMES, type SlideTheme } from "@/lib/slide-themes"
import type { GitHubStats } from "@/lib/types"

interface ConsistencySlideProps {
  stats: GitHubStats
  theme?: SlideTheme
  progressHeader?: ReactNode
}

const WEEKDAY_COLORS = [
  "#1ED760", // Mon
  "#38BDF8", // Tue
  "#A855F7", // Wed
  "#FF6B4A", // Thu
  "#FBBF24", // Fri
  "#F43F8E", // Sat
  "#22D3EE", // Sun
]

function formatShortDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })
}

export function ConsistencySlide({
  stats,
  theme = SLIDE_THEMES[2],
  progressHeader,
}: ConsistencySlideProps) {
  const weekdays = stats.weekdayActivity || []

  return (
    <SlideWrapper
      theme={theme}
      progressHeader={progressHeader}
      eyebrow="Streak & Rhythm"
      eyebrowIcon={<CalendarRange className="h-3.5 w-3.5" />}
      chapter="03 · Consistency"
    >
      <div className="space-y-4">
        {/* Hero Longest Streak + Current Streak */}
        <div className="grid grid-cols-5 gap-2.5">
          <div className="col-span-3 rounded-2xl bg-white/[0.1] border border-white/15 p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider font-bold" style={{ color: theme.accent }}>
              <Flame className="h-3.5 w-3.5" />
              <span>Longest Streak</span>
            </div>
            <p className="text-4xl sm:text-5xl font-extrabold text-white tabular-nums leading-none pt-1">
              <AnimatedNumber value={stats.longestStreak} />{" "}
              <span className="text-sm font-semibold text-white/70">days</span>
            </p>
            <p className="text-[11px] font-mono text-white/70 pt-1">
              {stats.longestStreakRange
                ? `${formatShortDate(stats.longestStreakRange.start)} – ${formatShortDate(stats.longestStreakRange.end)}`
                : "No streak recorded"}
            </p>
          </div>

          <div className="col-span-2 rounded-2xl bg-white/[0.07] border border-white/15 p-4 space-y-1 flex flex-col justify-between">
            <div className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-sky-300 font-bold">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Current</span>
            </div>
            <p className="text-3xl font-extrabold text-white tabular-nums leading-none">
              <AnimatedNumber value={stats.currentStreak} />
              <span className="text-xs font-normal text-white/70 ml-1">d</span>
            </p>
            <p className="text-[10px] font-mono text-white/65">
              {stats.weekendPercentage}% weekend
            </p>
          </div>
        </div>

        {/* Full 52-Week Interactive Heatmap */}
        <div className="rounded-2xl bg-black/25 border border-white/15 p-3.5">
          <ContributionHeatmap
            days={stats.contributionCalendar}
            year={stats.year}
            variant="full"
            theme={theme.heatmapTheme}
          />
        </div>

        {/* Weekday Velocity Stacked Ribbon */}
        <div className="rounded-2xl bg-white/[0.08] border border-white/15 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="uppercase tracking-wider text-white/70">Weekday Velocity</span>
            <span className="text-white font-semibold">
              Peak: <span style={{ color: theme.accent }}>{stats.mostActiveDay}</span>
            </span>
          </div>

          <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-black/30">
            {weekdays.map((w, idx) => (
              <div
                key={w.shortDay}
                title={`${w.day}: ${w.percentage}% (${w.contributions})`}
                className="h-full transition-all duration-700"
                style={{
                  width: `${Math.max(w.percentage, w.contributions > 0 ? 2 : 0)}%`,
                  backgroundColor: WEEKDAY_COLORS[idx % WEEKDAY_COLORS.length],
                }}
              />
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 text-center pt-0.5">
            {weekdays.map((w, idx) => (
              <div key={w.shortDay} className="space-y-0.5">
                <div className="flex items-center justify-center gap-1">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: WEEKDAY_COLORS[idx % WEEKDAY_COLORS.length] }}
                  />
                  <span className="text-[10px] font-mono text-white/70">{w.shortDay}</span>
                </div>
                <p className="text-[10px] font-mono text-white font-semibold tabular-nums">
                  {w.percentage}%
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SlideWrapper>
  )
}
