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
  nextAccent?: string
}

export function PeakHoursSlide({
  stats,
  theme = SLIDE_THEMES[6],
  progressHeader,
  nextAccent,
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
      teaser="When you hit flow state."
      teaserSub={`Clocking commits around ${stats.peakWindowLabel}`}
      nextAccent={nextAccent}
    >
      <div className="space-y-3.5 text-white">
        <div className="space-y-1">
          <p className="text-[11px] font-mono uppercase tracking-widest text-white/80 font-semibold">
            Your Coding Chronotype
          </p>
          <h2 className="text-3xl sm:text-4xl font-serif italic text-[#B8F527] leading-tight">
            {stats.chronotype.label}
          </h2>
          <p className="text-xs sm:text-sm text-white/85 leading-snug line-clamp-2">
            {stats.chronotype.description}
          </p>
        </div>

        {/* 8-block Circadian Chart */}
        <div className="pop-tile-dark rounded-2xl p-3 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="uppercase tracking-wider text-white/75">
              Hourly Pulse (Local Time)
            </span>
            <span className="font-bold tabular-nums text-[#B8F527]">
              {activeBlock
                ? `${activeBlock.hour}: ${activeBlock.commits} commits`
                : `Peak: ${stats.peakWindowLabel}`}
            </span>
          </div>

          <div className="h-24 flex items-end justify-between gap-2 pt-2">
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
                  className="flex-1 h-full flex flex-col items-center justify-end gap-1.5 group cursor-pointer focus:outline-none"
                >
                  <div className="w-full flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-md transition-all duration-500 ${
                        isPeak
                          ? "shadow-[0_0_16px_rgba(184,245,39,0.45)]"
                          : "bg-white/25 group-hover:bg-[#00D2FF]"
                      }`}
                      style={{
                        height: `${pct}%`,
                        background: isPeak
                          ? "linear-gradient(180deg, #B8F527 0%, #39D353 100%)"
                          : undefined,
                      }}
                    />
                  </div>
                  <span
                    className={`text-[9px] font-mono ${
                      isPeak ? "font-bold text-[#B8F527]" : "text-white/75"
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
        <div className="grid grid-cols-2 gap-2.5">
          <div className="pop-tile-dark rounded-xl p-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-[9px] font-mono uppercase tracking-wider text-white/75">
                Peak Window
              </p>
              <p className="font-display text-sm sm:text-base font-extrabold text-white mt-0.5 tabular-nums">
                {stats.peakWindowLabel}
              </p>
            </div>
            <Clock className="h-4 w-4 text-[#B8F527] shrink-0" />
          </div>

          <div className="pop-tile-dark rounded-xl p-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-[9px] font-mono uppercase tracking-wider text-white/75">
                Strongest Day
              </p>
              <p className="font-display text-sm sm:text-base font-extrabold text-white mt-0.5">
                {stats.mostActiveDay}
              </p>
            </div>
            <Calendar className="h-4 w-4 text-[#00D2FF] shrink-0" />
          </div>
        </div>
      </div>
    </SlideWrapper>
  )
}
