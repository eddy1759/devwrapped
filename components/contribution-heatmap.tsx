"use client"

import { useMemo, useState } from "react"
import type { ContributionDay } from "@/lib/types"

export type PosterTheme =
  | "pulse"
  | "sunset"
  | "berry"
  | "cream"
  | "coral"
  | "obsidian"
  | "emerald"
  | "alabaster"

interface ContributionHeatmapProps {
  days: ContributionDay[]
  year: number
  variant?: "full" | "compact"
  theme?: PosterTheme
  isLight?: boolean
}

const PALETTES: Record<string, [string, string, string, string, string]> = {
  pulse: [
    "rgba(255, 255, 255, 0.07)",
    "rgba(30, 215, 96, 0.25)",
    "rgba(30, 215, 96, 0.5)",
    "rgba(30, 215, 96, 0.78)",
    "#1ED760",
  ],
  sunset: [
    "rgba(255, 255, 255, 0.07)",
    "rgba(255, 107, 74, 0.28)",
    "rgba(255, 107, 74, 0.52)",
    "rgba(251, 191, 36, 0.8)",
    "#FBBF24",
  ],
  coral: [
    "rgba(255, 255, 255, 0.08)",
    "rgba(255, 107, 74, 0.28)",
    "rgba(255, 107, 74, 0.54)",
    "rgba(255, 107, 74, 0.8)",
    "#FF6B4A",
  ],
  berry: [
    "rgba(255, 255, 255, 0.07)",
    "rgba(244, 63, 142, 0.26)",
    "rgba(244, 63, 142, 0.52)",
    "rgba(249, 168, 212, 0.82)",
    "#F43F8E",
  ],
  cream: ["#E2DCCB", "#A7E3B9", "#4ADE80", "#16A34A", "#14532D"],
}

function resolvePalette(theme: PosterTheme): [string, string, string, string, string] {
  if (theme === "obsidian" || theme === "emerald") return PALETTES.pulse
  if (theme === "alabaster") return PALETTES.cream
  return PALETTES[theme] || PALETTES.pulse
}

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

function formatFriendlyDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number)
  const date = new Date(Date.UTC(y, m - 1, d))
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  })
}

export function ContributionHeatmap({
  days,
  year,
  variant = "full",
  theme = "pulse",
  isLight = false,
}: ContributionHeatmapProps) {
  const [hovered, setHovered] = useState<ContributionDay | null>(null)
  const palette = resolvePalette(theme)

  const { weeks, monthLabels } = useMemo(() => {
    const normalized: ContributionDay[] =
      days.length > 0
        ? days
        : Array.from({ length: 364 }, (_, i) => {
            const d = new Date(Date.UTC(year, 0, 1 + i))
            return { date: d.toISOString().slice(0, 10), count: 0, level: 0 as const }
          })

    const firstDay = new Date(`${normalized[0].date}T00:00:00Z`)
    const leadingEmpty = firstDay.getUTCDay()

    const padded: Array<ContributionDay | null> = [
      ...Array.from({ length: leadingEmpty }, () => null),
      ...normalized,
    ]

    const cols: Array<Array<ContributionDay | null>> = []
    for (let i = 0; i < padded.length; i += 7) {
      const col = padded.slice(i, i + 7)
      while (col.length < 7) col.push(null)
      cols.push(col)
    }

    const labels: Array<{ colIndex: number; label: string }> = []
    let lastMonth = -1
    cols.forEach((col, colIndex) => {
      const firstReal = col.find((c) => c !== null)
      if (!firstReal) return
      const m = Number(firstReal.date.slice(5, 7)) - 1
      if (m !== lastMonth && (colIndex === 0 || colIndex - (labels[labels.length - 1]?.colIndex ?? -5) >= 3)) {
        labels.push({ colIndex, label: MONTH_SHORT[m] })
        lastMonth = m
      }
    })

    return { weeks: cols, monthLabels: labels }
  }, [days, year])

  if (variant === "compact") {
    return (
      <div className="w-full">
        <div
          className="grid gap-[2px]"
          style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
          aria-label={`${year} contribution heatmap`}
        >
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="grid grid-rows-7 gap-[2px]">
              {week.map((day, dIdx) => (
                <div
                  key={dIdx}
                  className="aspect-square w-full rounded-[1.5px]"
                  style={{
                    backgroundColor: day ? palette[day.level] : "transparent",
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    )
  }

  const labelTone = isLight ? "text-zinc-600" : "text-white/65"

  return (
    <div className="w-full space-y-2">
      <div className={`flex items-center justify-between text-[11px] font-mono min-h-[18px] ${labelTone}`}>
        <span className="uppercase tracking-wider truncate">
          {hovered
            ? `${formatFriendlyDate(hovered.date)} · ${hovered.count} ${hovered.count === 1 ? "contribution" : "contributions"}`
            : `${year} Contribution Matrix`}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          <span className="text-[10px]">Less</span>
          {palette.map((color, idx) => (
            <span
              key={idx}
              className="h-2.5 w-2.5 rounded-[2px]"
              style={{ backgroundColor: color }}
            />
          ))}
          <span className="text-[10px]">More</span>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="min-w-[400px] space-y-1">
          {/* Month markers */}
          <div
            className={`grid text-[10px] font-mono ${labelTone}`}
            style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
          >
            {weeks.map((_, idx) => {
              const found = monthLabels.find((m) => m.colIndex === idx)
              return (
                <div key={idx} className="overflow-visible whitespace-nowrap">
                  {found ? found.label : ""}
                </div>
              )
            })}
          </div>

          {/* 53-week grid */}
          <div
            className="grid gap-[2.5px]"
            style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
            onMouseLeave={() => setHovered(null)}
          >
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="grid grid-rows-7 gap-[2.5px]">
                {week.map((day, dIdx) => (
                  <button
                    key={dIdx}
                    type="button"
                    disabled={!day}
                    onMouseEnter={() => day && setHovered(day)}
                    onFocus={() => day && setHovered(day)}
                    aria-label={
                      day
                        ? `${formatFriendlyDate(day.date)}: ${day.count} contributions`
                        : undefined
                    }
                    className={`aspect-square w-full rounded-[2px] transition-transform duration-150 ${
                      day
                        ? "cursor-pointer hover:scale-125 focus:outline-none focus:ring-1 focus:ring-primary"
                        : "cursor-default"
                    }`}
                    style={{
                      backgroundColor: day ? palette[day.level] : "transparent",
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
