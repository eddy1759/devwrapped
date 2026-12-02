"use client"

import { useState, type ReactNode } from "react"
import { Calendar, Clock, Moon, Sun } from "lucide-react"
import { SlideWrapper } from "@/components/slide-wrapper"
import { SLIDE_THEMES, type SlideTheme } from "@/lib/slide-themes"
import type { GitHubStats } from "@/lib/types"

interface PeakHoursSlideProps {
  stats: GitHubStats
  theme?: SlideTheme
  progressHeader?: ReactNode
}

export function PeakHoursSlide({
  stats,
  theme = SLIDE_THEMES[6],
  progressHeader,
}: PeakHoursSlideProps) {
  const [hoveredHour, setHoveredHour] = useState<string | null>(null)
  const hourly = stats.hourlyActivity || []
  const maxCommits = Math.max(...hourly.map((h) => h.commits), 1)
  const activeBlock = hourly.find((h) => h.hour === hoveredHour)

  return (
    <SlideWrapper
      theme={theme}
      progressHeader={progressHeader}
      eyebrow="Circadian Rhythm"
      eyebrowIcon={stats.isNightOwl ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
      chapter="07 · Chronotype"
    >
      <div className="space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-mono uppercase tracking-widest text-white/70">
            Your Coding Chronotype
          </p>
          <h2 className="text-4xl sm:text-5xl font-serif italic" style={{ color: theme.accent }}>
            {stats.chronotype.label}
          </h2>
          <p className="text-sm text-white/80 leading-relaxed">{stats.chronotype.description}</p>
        </div>

        {/* 8-block Circadian Chart */}
        <div className="rounded-2xl bg-black/25 border border-white/15 p-4 space-y-3 backdrop-blur-sm">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="uppercase tracking-wider text-white/65">
              Hourly Pulse (Local Time)
            </span>
            <span className="font-semibold tabular-nums" style={{ color: theme.accent }}>
              {activeBlock
                ? `${activeBlock.hour}: ${activeBlock.commits} commits`
                : `Peak: ${stats.peakWindowLabel}`}
            </span>
          </div>

          <div className="h-36 flex items-end justify-between gap-2 pt-3">
            {hourly.map((item) => {
              const isPeak = item.commits > 0 && item.commits === maxCommits
              const pct =
                item.commits > 0 ? Math.max(10, Math.round((item.commits / maxCommits) * 100)) : 5
              return (
                <button
                  key={item.hour}
                  type="button"
                  onMouseEnter={() => setHoveredHour(item.hour)}
                  onMouseLeave={() => setHoveredHour(null)}
                  onFocus={() => setHoveredHour(item.hour)}
                  aria-label={`${item.hour}: ${item.commits} commits`}
                  className="flex-1 h-full flex flex-col items-center justify-end gap-2 group cursor-pointer focus:outline-none"
                >
                  <div className="w-full flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-lg transition-all duration-500 ${
                        isPeak
                          ? "shadow-[0_0_16px_rgba(34,211,238,0.45)]"
                          : "bg-white/25 group-hover:bg-purple-400"
                      }`}
                      style={{
                        height: `${pct}%`,
                        backgroundColor: isPeak ? theme.accent : undefined,
                      }}
                    />
                  </div>
                  <span
                    className={`text-[10px] font-mono ${
                      isPeak ? "font-bold text-white" : "text-white/65"
                    }`}
                  >
                    {item.hour}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Window & Most Active Day */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/[0.08] border border-white/15 p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-wider text-white/70">
                Peak Window
              </p>
              <p className="text-base sm:text-lg font-extrabold text-white mt-0.5 tabular-nums">
                {stats.peakWindowLabel}
              </p>
            </div>
            <Clock className="h-5 w-5 shrink-0" style={{ color: theme.accent }} />
          </div>

          <div className="rounded-2xl bg-white/[0.08] border border-white/15 p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-wider text-white/70">
                Strongest Day
              </p>
              <p className="text-base sm:text-lg font-extrabold text-white mt-0.5">
                {stats.mostActiveDay}
              </p>
            </div>
            <Calendar className="h-5 w-5 text-purple-300 shrink-0" />
          </div>
        </div>
      </div>
    </SlideWrapper>
  )
}
