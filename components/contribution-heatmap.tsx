"use client"

import { useMemo, useState } from "react"
import type { ContributionDay } from "@/lib/types"

export type PosterTheme =
  | "iridescent"
  | "solaris"
  | "hyperion"
  | "botanical"
  | "noir"
  | "gallery"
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

const GITHUB_DARK_PALETTE: [string, string, string, string, string] = [
  "#161B22",
  "#0E4429",
  "#006D32",
  "#26A641",
  "#39D353",
]

const GITHUB_LIGHT_PALETTE: [string, string, string, string, string] = [
  "#EBEDF0",
  "#9BE9A8",
  "#40C463",
  "#30A14E",
  "#216E39",
]

function isLightPaletteTheme(theme: PosterTheme, isLight: boolean): boolean {
  return isLight || theme === "gallery" || theme === "cream" || theme === "alabaster"
}

function resolvePalette(
  theme: PosterTheme,
  isLight: boolean,
): [string, string, string, string, string] {
  return isLightPaletteTheme(theme, isLight) ? GITHUB_LIGHT_PALETTE : GITHUB_DARK_PALETTE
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
  theme = "iridescent",
  isLight = false,
}: ContributionHeatmapProps) {
  const [hovered, setHovered] = useState<ContributionDay | null>(null)
  const useLightPalette = isLightPaletteTheme(theme, isLight)
  const palette = resolvePalette(theme, isLight)
  const cellOutline = useLightPalette
    ? "inset 0 0 0 1px rgba(27, 31, 35, 0.06)"
    : "inset 0 0 0 1px rgba(255, 255, 255, 0.05)"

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
                    boxShadow: day ? cellOutline : undefined,
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    )
  }

  const labelTone = isLight ? "text-zinc-600" : "text-white/70"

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
              style={{ backgroundColor: color, boxShadow: cellOutline }}
            />
          ))}
          <span className="text-[10px]">More</span>
        </div>
      </div>

      <div className="w-full space-y-1">
        <div
          className={`grid text-[9px] font-mono ${labelTone}`}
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

        <div
          className="grid gap-[1.5px]"
          style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
          onMouseLeave={() => setHovered(null)}
        >
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="grid grid-rows-7 gap-[1.5px]">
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
                      ? "cursor-pointer hover:scale-125 focus:outline-none focus:ring-1 focus:ring-white"
                      : "cursor-default"
                  }`}
                  style={{
                    backgroundColor: day ? palette[day.level] : "transparent",
                    boxShadow: day ? cellOutline : undefined,
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
