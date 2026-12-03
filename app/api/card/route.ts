import { NextResponse } from "next/server"
import { fetchWrappedForUser, GitHubApiError, USERNAME_RE } from "@/lib/github-service"
import type { ContributionDay } from "@/lib/types"

type CardTheme = "iridescent" | "solaris" | "hyperion" | "botanical" | "noir" | "gallery"

interface SvgThemePalette {
  gradStart: string
  gradMid: string
  gradEnd: string
  border: string
  surface: string
  surfaceBorder: string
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
  iridescent: {
    gradStart: "#18123B",
    gradMid: "#0B1633",
    gradEnd: "#062B24",
    border: "rgba(255,255,255,0.18)",
    surface: "rgba(6,8,16,0.38)",
    surfaceBorder: "rgba(255,255,255,0.14)",
    text: "#FFFFFF",
    muted: "#B4C2D9",
    accent: "#34D399",
    pillBg: "#34D399",
    pillText: "#041610",
    heat: GITHUB_DARK_HEAT,
  },
  solaris: {
    gradStart: "#241452",
    gradMid: "#2A123E",
    gradEnd: "#3E1520",
    border: "rgba(255,255,255,0.18)",
    surface: "rgba(10,6,20,0.38)",
    surfaceBorder: "rgba(255,255,255,0.14)",
    text: "#FFFFFF",
    muted: "#D4BDE3",
    accent: "#FB923C",
    pillBg: "#FB923C",
    pillText: "#1C0802",
    heat: GITHUB_DARK_HEAT,
  },
  hyperion: {
    gradStart: "#151D4A",
    gradMid: "#241345",
    gradEnd: "#3D1036",
    border: "rgba(255,255,255,0.18)",
    surface: "rgba(8,6,20,0.38)",
    surfaceBorder: "rgba(255,255,255,0.14)",
    text: "#FFFFFF",
    muted: "#C8BEE3",
    accent: "#F472B6",
    pillBg: "#F472B6",
    pillText: "#1C0512",
    heat: GITHUB_DARK_HEAT,
  },
  botanical: {
    gradStart: "#08243E",
    gradMid: "#082C38",
    gradEnd: "#073626",
    border: "rgba(255,255,255,0.18)",
    surface: "rgba(4,12,20,0.38)",
    surfaceBorder: "rgba(255,255,255,0.14)",
    text: "#FFFFFF",
    muted: "#A7CED6",
    accent: "#4ADE80",
    pillBg: "#4ADE80",
    pillText: "#04180B",
    heat: GITHUB_DARK_HEAT,
  },
  noir: {
    gradStart: "#240E2B",
    gradMid: "#1B112B",
    gradEnd: "#2F1616",
    border: "rgba(255,255,255,0.18)",
    surface: "rgba(8,6,14,0.42)",
    surfaceBorder: "rgba(255,255,255,0.14)",
    text: "#FFFFFF",
    muted: "#D4BDC7",
    accent: "#FCD34D",
    pillBg: "#FCD34D",
    pillText: "#1E1102",
    heat: GITHUB_DARK_HEAT,
  },
  gallery: {
    gradStart: "#F3EFE6",
    gradMid: "#FAF8F4",
    gradEnd: "#EFE9FC",
    border: "#D6CFC0",
    surface: "rgba(255,255,255,0.78)",
    surfaceBorder: "#DDD6C7",
    text: "#09090B",
    muted: "#52525B",
    accent: "#059669",
    pillBg: "#09090B",
    pillText: "#34D399",
    heat: GITHUB_LIGHT_HEAT,
  },
}

function resolveCardTheme(raw: string): CardTheme {
  const lower = raw.toLowerCase()
  if (lower in SVG_THEMES) return lower as CardTheme
  if (lower === "sunset") return "solaris"
  if (lower === "berry") return "hyperion"
  if (lower === "cream" || lower === "alabaster") return "gallery"
  return "iridescent"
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
  <text x="609" y="146" fill="${p.text}" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="20" font-weight="800">${escapeXml(topLang ? `${topLang.name} ${topLang.percentage}%` : "Polyglot")}</text>

  <!-- Language Ribbon -->
  <rect x="28" y="176" width="744" height="6" rx="3" fill="${p.surface}" />
  ${langSegments}

  <!-- Heatmap Container -->
  <rect x="28" y="194" width="744" height="106" rx="12" fill="${p.surface}" stroke="${p.surfaceBorder}" />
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
