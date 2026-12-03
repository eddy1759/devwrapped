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
  nextAccent?: string
}

const WEEKDAY_COLORS = [
  "#FFD400",
  "#FF9500",
  "#FFFFFF",
  "#B8F527",
  "#00D2FF",
  "#A855F7",
  "#39D353",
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
  nextAccent,
}: ConsistencySlideProps) {
  const weekdays = stats.weekdayActivity || []

  return (
    <SlideWrapper
      theme={theme}
      progressHeader={progressHeader}
      eyebrow="Streak & Rhythm"
      eyebrowIcon={<CalendarRange className="h-3.5 w-3.5" />}
      chapter="03 · Consistency"
      teaser="Consistency built your year."
      teaserSub={`${stats.longestStreak}-day streak & daily rhythm`}
      nextAccent={nextAccent}
    >
      <div className="space-y-3 text-white">
        {/* Monumental Streak Hero + Current Streak */}
        <div className="grid grid-cols-5 gap-2">
          <div className="col-span-3 pop-tile-dark rounded-xl p-3 space-y-0.5">
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider font-bold text-[#FFD400]">
              <Flame className="h-3 w-3" />
              <span>Longest Streak</span>
            </div>
            <p className="font-display text-4xl sm:text-5xl font-black text-white tabular-nums leading-none pt-0.5">
              <AnimatedNumber value={stats.longestStreak} />{" "}
              <span className="text-xs font-sans font-semibold text-white/80">days</span>
            </p>
            <p className="text-[10px] font-mono text-white/80 pt-0.5 truncate">
              {stats.longestStreakRange
                ? `${formatShortDate(stats.longestStreakRange.start)} – ${formatShortDate(stats.longestStreakRange.end)}`
                : "No streak recorded"}
            </p>
          </div>

          <div className="col-span-2 pop-tile-dark rounded-xl p-3 space-y-0.5 flex flex-col justify-between">
            <div className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-[#39D353] font-bold">
              <ShieldCheck className="h-3 w-3" />
              <span>Current</span>
            </div>
            <p className="font-display text-3xl font-black text-white tabular-nums leading-none">
              <AnimatedNumber value={stats.currentStreak} />
              <span className="text-xs font-sans font-normal text-white/75 ml-1">d</span>
            </p>
            <p className="text-[10px] font-mono text-white/75">
              {stats.weekendPercentage}% weekend
            </p>
          </div>
        </div>

        {/* Solid #0D1117 Backing Plate keeps GitHub Green Matrix razor sharp on Vermilion */}
        <div className="rounded-xl p-2.5 bg-[#0D1117]/95 border border-white/25 shadow-md">
          <ContributionHeatmap
            days={stats.contributionCalendar}
            year={stats.year}
            variant="full"
            theme={theme.heatmapTheme}
          />
        </div>

        {/* Weekday Velocity Stacked Ribbon */}
        <div className="pop-tile-dark rounded-xl p-2.5 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="uppercase tracking-wider text-white/75">Weekday Velocity</span>
            <span className="text-white font-semibold">
              Peak: <span className="text-[#FFD400] font-bold">{stats.mostActiveDay}</span>
            </span>
          </div>

          <div className="h-2 w-full rounded-full overflow-hidden flex bg-black/40">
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

          <div className="grid grid-cols-7 gap-1 text-center">
            {weekdays.map((w, idx) => (
              <div key={w.shortDay} className="space-y-0.5">
                <div className="flex items-center justify-center gap-1">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: WEEKDAY_COLORS[idx % WEEKDAY_COLORS.length] }}
                  />
                  <span className="text-[9px] font-mono text-white/80">{w.shortDay}</span>
                </div>
                <p className="text-[9px] font-mono text-white font-bold tabular-nums">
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
