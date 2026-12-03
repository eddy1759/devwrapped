import { NextResponse } from "next/server"
import { fetchWrappedForUser, GitHubApiError, USERNAME_RE } from "@/lib/github-service"
import type { ContributionDay } from "@/lib/types"

type CardTheme = "cobalt" | "chrome" | "vermilion" | "lime" | "pink" | "gallery"

interface SvgThemePalette {
  gradStart: string
  gradMid: string
  gradEnd: string
  border: string
  surface: string
  surfaceBorder: string
  heatBg: string
  text: string
  muted: string
  accent: string
  pillBg: string
  pillText: string
  heat: [string, string, string, string, string]
}

const GITHUB_DARK_HEAT: [string, string, string, string, string] = [
  "#161B22",
  "#0E4429",
  "#006D32",
  "#26A641",
  "#39D353",
]

const GITHUB_LIGHT_HEAT: [string, string, string, string, string] = [
  "#EBEDF0",
  "#9BE9A8",
  "#40C463",
  "#30A14E",
  "#216E39",
]

const SVG_THEMES: Record<CardTheme, SvgThemePalette> = {
  cobalt: {
    gradStart: "#1A4BFF",
    gradMid: "#143FE8",
    gradEnd: "#0E34D6",
    border: "rgba(255,255,255,0.24)",
    surface: "rgba(8,10,18,0.28)",
    surfaceBorder: "rgba(255,255,255,0.22)",
    heatBg: "rgba(13,17,23,0.92)",
    text: "#FFFFFF",
    muted: "rgba(255,255,255,0.82)",
    accent: "#FFD400",
    pillBg: "#FFD400",
    pillText: "#0B0C0E",
    heat: GITHUB_DARK_HEAT,
  },
  chrome: {
    gradStart: "#FFE033",
    gradMid: "#FFD400",
    gradEnd: "#FFC300",
    border: "rgba(11,12,14,0.16)",
    surface: "rgba(255,255,255,0.62)",
    surfaceBorder: "rgba(11,12,14,0.14)",
    heatBg: "rgba(255,255,255,0.88)",
    text: "#0B0C0E",
    muted: "rgba(11,12,14,0.74)",
    accent: "#1A4BFF",
    pillBg: "#0B0C0E",
    pillText: "#FFD400",
    heat: GITHUB_LIGHT_HEAT,
  },
  vermilion: {
    gradStart: "#FF5247",
    gradMid: "#FF3B30",
    gradEnd: "#D91E2A",
    border: "rgba(255,255,255,0.24)",
    surface: "rgba(8,10,18,0.28)",
    surfaceBorder: "rgba(255,255,255,0.22)",
    heatBg: "rgba(13,17,23,0.94)",
    text: "#FFFFFF",
    muted: "rgba(255,255,255,0.84)",
    accent: "#FFD400",
    pillBg: "#0D1117",
    pillText: "#39D353",
    heat: GITHUB_DARK_HEAT,
  },
  lime: {
    gradStart: "#C7F94D",
    gradMid: "#B8F527",
    gradEnd: "#9EE617",
    border: "rgba(11,12,14,0.16)",
    surface: "rgba(255,255,255,0.60)",
    surfaceBorder: "rgba(11,12,14,0.14)",
    heatBg: "rgba(255,255,255,0.88)",
    text: "#0B0C0E",
    muted: "rgba(11,12,14,0.74)",
    accent: "#1A4BFF",
    pillBg: "#0B0C0E",
    pillText: "#B8F527",
    heat: GITHUB_LIGHT_HEAT,
  },
  pink: {
    gradStart: "#FF4D9A",
    gradMid: "#FF2E88",
    gradEnd: "#D81B6B",
    border: "rgba(255,255,255,0.24)",
    surface: "rgba(8,10,18,0.28)",
    surfaceBorder: "rgba(255,255,255,0.22)",
    heatBg: "rgba(13,17,23,0.92)",
    text: "#FFFFFF",
    muted: "rgba(255,255,255,0.82)",
    accent: "#FFD400",
    pillBg: "#FFD400",
    pillText: "#0B0C0E",
    heat: GITHUB_DARK_HEAT,
  },
  gallery: {
    gradStart: "#FAF6EE",
    gradMid: "#F6F0E4",
    gradEnd: "#EFE8D8",
    border: "#D6CFC0",
    surface: "rgba(255,255,255,0.78)",
    surfaceBorder: "#DDD6C7",
    heatBg: "rgba(255,255,255,0.90)",
    text: "#0B0C0E",
    muted: "#52525B",
    accent: "#1A4BFF",
    pillBg: "#0B0C0E",
    pillText: "#B8F527",
    heat: GITHUB_LIGHT_HEAT,
  },
}

function resolveCardTheme(raw: string): CardTheme {
  const lower = raw.toLowerCase()
  if (lower in SVG_THEMES) return lower as CardTheme
  if (lower === "solaris" || lower === "sunset") return "vermilion"
  if (lower === "hyperion" || lower === "berry") return "pink"
  if (lower === "botanical") return "lime"
  if (lower === "cream" || lower === "alabaster") return "gallery"
  return "cobalt"
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

function buildHeatmapRects(
  days: ContributionDay[],
  year: number,
  heat: [string, string, string, string, string],
): string {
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

  const weeks: Array<Array<ContributionDay | null>> = []
  for (let i = 0; i < padded.length; i += 7) {
    const col = padded.slice(i, i + 7)
    while (col.length < 7) col.push(null)
    weeks.push(col)
  }

  const startX = 36
  const startY = 204
  const stepX = 13.7
  const stepY = 12.5
  const size = 9.5

  const rects: string[] = []
  weeks.slice(0, 53).forEach((week, wIdx) => {
    week.forEach((day, dIdx) => {
      if (!day) return
      const x = (startX + wIdx * stepX).toFixed(1)
      const y = (startY + dIdx * stepY).toFixed(1)
      const fill = heat[day.level] || heat[0]
      rects.push(`<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="2" fill="${fill}" />`)
    })
  })

  return rects.join("")
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const username = searchParams.get("username")?.trim() || ""
    const rawYear = Number(searchParams.get("year"))
    const theme = resolveCardTheme(searchParams.get("theme") || "iridescent")

    if (!username || !USERNAME_RE.test(username)) {
      return NextResponse.json({ error: "Invalid GitHub username." }, { status: 400 })
    }

    const currentYear = new Date().getFullYear()
    const year =
      Number.isFinite(rawYear) && rawYear >= 2020 && rawYear <= currentYear
        ? Math.floor(rawYear)
        : currentYear

    const { user, stats } = await fetchWrappedForUser({ username, year })
    const p = SVG_THEMES[theme]

    const topLang = stats.topLanguages[0]
    const handleText = escapeXml(`@${user.login}`)
    const archetypeText = escapeXml(stats.archetype.title)
    const pillText = escapeXml(`${stats.archetype.percentileLabel} · ${stats.archetype.rankLabel}`)
    const stackText = escapeXml(stats.detectedStack.name)

    let ribbonX = 28
    const ribbonTotalW = 744
    const langSegments = stats.topLanguages
      .map((l) => {
        const w = Math.max(12, Math.round((l.percentage / 100) * ribbonTotalW))
        const segW = Math.max(0, Math.min(w, 772 - ribbonX))
        if (segW <= 0) return ""
        const seg = `<rect x="${ribbonX}" y="176" width="${segW}" height="6" rx="3" fill="${escapeXml(l.color)}" />`
        ribbonX += w + 3
        return seg
      })
      .join("")

    const heatmapSvg = buildHeatmapRects(stats.contributionCalendar, stats.year, p.heat)

    const svg = `
<svg width="800" height="332" viewBox="0 0 800 332" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="DevWrapped ${stats.year} card for ${handleText}">
  <defs>
    <linearGradient id="meshBg" x1="0" y1="0" x2="800" y2="332" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${p.gradStart}" />
      <stop offset="50%" stop-color="${p.gradMid}" />
      <stop offset="100%" stop-color="${p.gradEnd}" />
    </linearGradient>
  </defs>

  <rect x="0.5" y="0.5" width="799" height="331" rx="22" fill="url(#meshBg)" stroke="${p.border}" />

  <!-- Header -->
  <text x="28" y="34" fill="${p.muted}" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="11" letter-spacing="2.2">DEVWRAPPED ${stats.year}</text>
  <text x="28" y="60" fill="${p.text}" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="24" font-weight="800">${handleText}</text>
  <text x="28" y="80" fill="${p.accent}" font-family="Georgia, serif" font-style="italic" font-size="15">${archetypeText}</text>

  <!-- Percentile Pill -->
  <rect x="576" y="24" width="196" height="28" rx="14" fill="${p.pillBg}" />
  <text x="674" y="42" text-anchor="middle" fill="${p.pillText}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11" font-weight="700">${pillText}</text>
  <text x="772" y="72" text-anchor="end" fill="${p.muted}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11">${stackText}</text>

  <!-- 4 Stat Tiles -->
  <rect x="28" y="96" width="177" height="66" rx="12" fill="${p.surface}" stroke="${p.surfaceBorder}" />
  <text x="42" y="116" fill="${p.muted}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10" letter-spacing="1.2">CONTRIBUTIONS</text>
  <text x="42" y="146" fill="${p.text}" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="24" font-weight="800">${stats.totalContributions.toLocaleString("en-US")}</text>

  <rect x="217" y="96" width="177" height="66" rx="12" fill="${p.surface}" stroke="${p.surfaceBorder}" />
  <text x="231" y="116" fill="${p.muted}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10" letter-spacing="1.2">LONGEST STREAK</text>
  <text x="231" y="146" fill="${p.accent}" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="24" font-weight="800">${stats.longestStreak} days</text>

  <rect x="406" y="96" width="177" height="66" rx="12" fill="${p.surface}" stroke="${p.surfaceBorder}" />
  <text x="420" y="116" fill="${p.muted}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10" letter-spacing="1.2">ACTIVE DAYS</text>
  <text x="420" y="146" fill="${p.text}" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="24" font-weight="800">${stats.activeDays} <tspan fill="${p.muted}" font-size="13" font-weight="400">(${stats.activeRate}%)</tspan></text>

  <rect x="595" y="96" width="177" height="66" rx="12" fill="${p.surface}" stroke="${p.surfaceBorder}" />
  <text x="609" y="116" fill="${p.muted}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10" letter-spacing="1.2">TOP LANGUAGE</text>
  <text x="609" y="146" fill="${p.text}" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="20" font-weight="800">${escapeXml(topLang ? `${topLang.name} ${topLang.percentage < 1 ? "<1%" : `${topLang.percentage}%`}` : "Polyglot")}</text>

  <!-- Language Ribbon -->
  <rect x="28" y="176" width="744" height="6" rx="3" fill="${p.surface}" />
  ${langSegments}

  <!-- Heatmap Container -->
  <rect x="28" y="194" width="744" height="106" rx="12" fill="${p.heatBg}" stroke="${p.surfaceBorder}" />
  ${heatmapSvg}

  <!-- Footer -->
  <text x="28" y="318" fill="${p.muted}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10">Peak: ${escapeXml(stats.bestMonth.name)} · ${escapeXml(stats.mostActiveDay)} · ${stats.dailyAverage}/day</text>
  <text x="772" y="318" text-anchor="end" fill="${p.accent}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10" font-weight="700">devwrapped</text>
</svg>`.trim()

    return new NextResponse(svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    })
  } catch (error) {
    if (error instanceof GitHubApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error("Error rendering SVG embed card:", error)
    return NextResponse.json({ error: "Failed to render SVG card." }, { status: 500 })
  }
}
