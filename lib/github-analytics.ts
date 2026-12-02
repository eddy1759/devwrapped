import type {
  CommitDiscipline,
  ContributionDay,
  DetectedStack,
  DeveloperArchetype,
  LanguageStat,
  MonthlyStat,
  WeekdayStat,
} from "./types"

export const LANGUAGE_HEX_COLORS: Record<string, string> = {
  TypeScript: "#60A5FA",
  JavaScript: "#FBBF24",
  Python: "#34D399",
  Rust: "#FB923C",
  Go: "#22D3EE",
  Java: "#F97316",
  "C#": "#A78BFA",
  "C++": "#818CF8",
  C: "#94A3B8",
  PHP: "#8B5CF6",
  Ruby: "#F43F5E",
  Swift: "#F59E0B",
  Kotlin: "#C084FC",
  HTML: "#F87171",
  CSS: "#38BDF8",
  SCSS: "#F472B6",
  Shell: "#4ADE80",
  SQL: "#6366F1",
  TSQL: "#6366F1",
  PLpgSQL: "#6366F1",
  Dart: "#2DD4BF",
  Vue: "#34D399",
  Svelte: "#FB7185",
  Lua: "#60A5FA",
  "Jupyter Notebook": "#FB923C",
  default: "#E6C280",
}

export function getLanguageColor(name: string): string {
  return LANGUAGE_HEX_COLORS[name] || LANGUAGE_HEX_COLORS.default
}

const MONTH_NAMES = [
  { month: "January", shortMonth: "Jan" },
  { month: "February", shortMonth: "Feb" },
  { month: "March", shortMonth: "Mar" },
  { month: "April", shortMonth: "Apr" },
  { month: "May", shortMonth: "May" },
  { month: "June", shortMonth: "Jun" },
  { month: "July", shortMonth: "Jul" },
  { month: "August", shortMonth: "Aug" },
  { month: "September", shortMonth: "Sep" },
  { month: "October", shortMonth: "Oct" },
  { month: "November", shortMonth: "Nov" },
  { month: "December", shortMonth: "Dec" },
]

// Mon-Sun order for cleaner editorial rhythm
const WEEKDAY_ORDER = [
  { jsDay: 1, day: "Monday", shortDay: "Mon" },
  { jsDay: 2, day: "Tuesday", shortDay: "Tue" },
  { jsDay: 3, day: "Wednesday", shortDay: "Wed" },
  { jsDay: 4, day: "Thursday", shortDay: "Thu" },
  { jsDay: 5, day: "Friday", shortDay: "Fri" },
  { jsDay: 6, day: "Saturday", shortDay: "Sat" },
  { jsDay: 0, day: "Sunday", shortDay: "Sun" },
]

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

export function analyzeContributionCalendar(days: ContributionDay[], year: number) {
  const yearPrefix = `${year}-`
  const sortedDays = [...days]
    .filter((d) => d.date.startsWith(yearPrefix))
    .sort((a, b) => a.date.localeCompare(b.date))

  const monthlyTotals = new Array<number>(12).fill(0)
  const weekdayTotals = new Array<number>(7).fill(0)

  let totalContributions = 0
  let activeDays = 0
  let bestDay: { date: string; count: number } | null = null

  let longestStreak = 0
  let longestStreakRange: { start: string; end: string } | null = null
  let runStreak = 0
  let runStart = ""

  for (const d of sortedDays) {
    const count = Math.max(0, d.count || 0)
    totalContributions += count

    const [yStr, mStr, dayStr] = d.date.split("-")
    const monthIndex = Number(mStr) - 1
    if (monthIndex >= 0 && monthIndex < 12) {
      monthlyTotals[monthIndex] += count
    }

    const utcDate = new Date(Date.UTC(Number(yStr), monthIndex, Number(dayStr)))
    const jsDay = utcDate.getUTCDay()
    weekdayTotals[jsDay] += count

    if (count > 0) {
      activeDays += 1
      if (!bestDay || count > bestDay.count) {
        bestDay = { date: d.date, count }
      }
      if (runStreak === 0) {
        runStart = d.date
      }
      runStreak += 1
      if (runStreak > longestStreak) {
        longestStreak = runStreak
        longestStreakRange = { start: runStart, end: d.date }
      }
    } else {
      runStreak = 0
      runStart = ""
    }
  }

  // Current streak: walk backwards from the last non-future day (ignoring today if 0 so active streaks aren't prematurely broken)
  const todayIso = new Date().toISOString().slice(0, 10)
  const nonFutureDays = sortedDays.filter((d) => d.date <= todayIso)
  let currentStreak = 0
  if (nonFutureDays.length > 0) {
    let idx = nonFutureDays.length - 1
    if (nonFutureDays[idx].date === todayIso && nonFutureDays[idx].count === 0) {
      idx -= 1
    }
    while (idx >= 0 && nonFutureDays[idx].count > 0) {
      currentStreak += 1
      idx -= 1
    }
  }

  const now = new Date()
  const currentYear = now.getUTCFullYear()
  let elapsedDays = isLeapYear(year) ? 366 : 365
  if (year === currentYear) {
    const startOfYear = Date.UTC(year, 0, 1)
    const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    elapsedDays = Math.max(1, Math.floor((todayUtc - startOfYear) / 86400000) + 1)
  }

  const activeRate = Math.min(100, Math.round((activeDays / elapsedDays) * 100))
  const dailyAverage = activeDays > 0 ? Number((totalContributions / activeDays).toFixed(1)) : 0

  const monthlyActivity: MonthlyStat[] = MONTH_NAMES.map((m, idx) => ({
    month: m.month,
    shortMonth: m.shortMonth,
    contributions: monthlyTotals[idx],
  }))

  let bestMonthIdx = 0
  for (let i = 1; i < monthlyTotals.length; i++) {
    if (monthlyTotals[i] > monthlyTotals[bestMonthIdx]) {
      bestMonthIdx = i
    }
  }
  const bestMonth = {
    name: MONTH_NAMES[bestMonthIdx].month,
    contributions: monthlyTotals[bestMonthIdx],
  }

  const weekdayTotalSum = weekdayTotals.reduce((acc, v) => acc + v, 0)
  const weekdayActivity: WeekdayStat[] = WEEKDAY_ORDER.map((w) => {
    const contributions = weekdayTotals[w.jsDay]
    const percentage = weekdayTotalSum > 0 ? Math.round((contributions / weekdayTotalSum) * 100) : 0
    return {
      day: w.day,
      shortDay: w.shortDay,
      contributions,
      percentage,
    }
  })

  const weekendSum = weekdayTotals[0] + weekdayTotals[6]
  const weekendPercentage = weekdayTotalSum > 0 ? Math.round((weekendSum / weekdayTotalSum) * 100) : 0

  const mostActiveWeekday = weekdayActivity.reduce(
    (best, cur) => (cur.contributions > best.contributions ? cur : best),
    weekdayActivity[0],
  )

  return {
    totalContributions,
    activeDays,
    activeRate,
    dailyAverage,
    longestStreak,
    longestStreakRange,
    currentStreak,
    bestMonth,
    bestDay,
    monthlyActivity,
    weekdayActivity,
    weekendPercentage,
    mostActiveDay: mostActiveWeekday?.day || "Wednesday",
  }
}

interface FrameworkDef {
  name: string
  category: string
  iconKey: string
  keywords: string[]
}

const FRAMEWORK_CATALOG: Record<string, FrameworkDef> = {
  nextjs: { name: "Next.js", category: "Full-Stack Web", iconKey: "layers", keywords: ["nextjs", "next.js", "next-app"] },
  react: { name: "React", category: "Frontend UI", iconKey: "atom", keywords: ["react", "reactjs", "react-dom"] },
  vue: { name: "Vue / Nuxt", category: "Frontend UI", iconKey: "compass", keywords: ["vue", "vuejs", "nuxt", "nuxtjs"] },
  angular: { name: "Angular", category: "Frontend Platform", iconKey: "shield", keywords: ["angular", "ngrx"] },
  svelte: { name: "SvelteKit", category: "Frontend UI", iconKey: "flame", keywords: ["svelte", "sveltekit"] },
  tailwind: { name: "Tailwind UI", category: "Design Engineering", iconKey: "palette", keywords: ["tailwind", "tailwindcss", "shadcn"] },
  nestjs: { name: "NestJS", category: "Backend Architecture", iconKey: "server", keywords: ["nestjs", "nest-js"] },
  express: { name: "Node & Express", category: "Backend API", iconKey: "server", keywords: ["express", "expressjs", "fastify", "hono"] },
  fastapi: { name: "FastAPI", category: "Python API", iconKey: "zap", keywords: ["fastapi"] },
  django: { name: "Django", category: "Python Web", iconKey: "database", keywords: ["django", "drf"] },
  flask: { name: "Flask", category: "Python Microservices", iconKey: "flask", keywords: ["flask"] },
  spring: { name: "Spring Boot", category: "Enterprise JVM", iconKey: "cpu", keywords: ["spring", "springboot", "maven", "gradle"] },
  dotnet: { name: ".NET Core", category: "Enterprise Systems", iconKey: "boxes", keywords: ["dotnet", "asp.net", "csharp", "c#"] },
  laravel: { name: "Laravel", category: "PHP Web", iconKey: "globe", keywords: ["laravel", "composer", "symfony"] },
  ruby: { name: "Ruby on Rails", category: "Product Engineering", iconKey: "gem", keywords: ["rails", "ruby"] },
  rust: { name: "Rust Systems", category: "Systems & Tooling", iconKey: "cog", keywords: ["rust", "cargo", "tokio", "tauri"] },
  go: { name: "Go Services", category: "Cloud & Distributed", iconKey: "workflow", keywords: ["golang", "gin", "fiber", "grpc"] },
  cpp: { name: "C / C++ Engine", category: "Low-Level Systems", iconKey: "cpu", keywords: ["cpp", "c++", "cmake", "unreal", "arduino"] },
  ios: { name: "Swift & iOS", category: "Apple Platforms", iconKey: "smartphone", keywords: ["swift", "swiftui", "ios", "xcode"] },
  android: { name: "Kotlin & Android", category: "Mobile Platforms", iconKey: "smartphone", keywords: ["kotlin", "android", "jetpack"] },
  flutter: { name: "Flutter", category: "Cross-Platform Mobile", iconKey: "smartphone", keywords: ["flutter", "dart"] },
  react_native: { name: "React Native", category: "Cross-Platform Mobile", iconKey: "smartphone", keywords: ["react-native", "expo"] },
  ai_engineer: {
    name: "AI & LLM Systems",
    category: "Applied Intelligence",
    iconKey: "brain",
    keywords: ["langchain", "openai", "anthropic", "gemini", "huggingface", "llm", "rag", "pytorch", "tensorflow", "agents"],
  },
  data_scientist: {
    name: "Data Science",
    category: "Research & Modeling",
    iconKey: "bar-chart",
    keywords: ["jupyter", "pandas", "numpy", "scikit-learn", "matplotlib"],
  },
  data_eng: {
    name: "Data Engineering",
    category: "Pipelines & Storage",
    iconKey: "database",
    keywords: ["postgres", "postgresql", "mysql", "dbt", "spark", "airflow", "snowflake", "bigquery", "duckdb"],
  },
  devops: {
    name: "Cloud & DevOps",
    category: "Infrastructure",
    iconKey: "cloud",
    keywords: ["docker", "kubernetes", "k8s", "terraform", "ansible", "github-actions", "helm", "aws"],
  },
}

function tokenizeText(text: string): Set<string> {
  const tokens = text
    .toLowerCase()
    .split(/[^a-z0-9.#+-]+/)
    .filter(Boolean)
  return new Set(tokens)
}

function hasKeywordMatch(tokens: Set<string>, topics: Set<string>, keyword: string): boolean {
  const kw = keyword.toLowerCase()
  if (topics.has(kw) || tokens.has(kw)) return true
  if (kw.includes("-") || kw.includes(".")) {
    for (const t of tokens) {
      if (t === kw) return true
    }
  }
  return false
}

export interface RepoForStack {
  name?: string | null
  description?: string | null
  language?: string | null
  topics?: string[]
}

export function detectDeveloperStack(
  activeRepos: RepoForStack[],
  topLanguages: LanguageStat[],
  isJupyterSignificant: boolean,
): DetectedStack {
  const scores: Record<string, number> = {}

  for (const repo of activeRepos) {
    const topicsSet = new Set((repo.topics || []).map((t) => t.toLowerCase()))
    const textTokens = tokenizeText(`${repo.name || ""} ${repo.description || ""} ${repo.language || ""}`)

    for (const [key, def] of Object.entries(FRAMEWORK_CATALOG)) {
      let matched = false
      let fromTopic = false
      for (const kw of def.keywords) {
        if (topicsSet.has(kw.toLowerCase())) {
          matched = true
          fromTopic = true
          break
        }
        if (hasKeywordMatch(textTokens, topicsSet, kw)) {
          matched = true
        }
      }
      if (matched) {
        scores[key] = (scores[key] || 0) + (fromTopic ? 3 : 1)
      }
    }
  }

  const ranked = Object.entries(scores).sort(([, a], [, b]) => b - a)
  const topKey = ranked[0]?.[0]
  const topScore = ranked[0]?.[1] || 0
  const matchedDef = topKey ? FRAMEWORK_CATALOG[topKey] : null

  const frontendShare = topLanguages
    .filter((l) => ["TypeScript", "JavaScript", "HTML", "CSS", "SCSS", "Vue", "Svelte"].includes(l.name))
    .reduce((sum, l) => sum + l.percentage, 0)
  const backendShare = topLanguages
    .filter((l) => ["Go", "Rust", "Java", "C#", "PHP", "Ruby", "Python", "SQL", "TSQL", "PLpgSQL"].includes(l.name))
    .reduce((sum, l) => sum + l.percentage, 0)
  const hasAppCode = topLanguages.some((l) => (l.name === "TypeScript" || l.name === "JavaScript") && l.percentage >= 12)

  if (topKey === "ai_engineer" && topScore >= 2) {
    return { name: matchedDef!.name, category: matchedDef!.category, iconKey: matchedDef!.iconKey }
  }
  if (isJupyterSignificant && hasAppCode) {
    return { name: "AI & Applied ML", category: "Intelligent Apps", iconKey: "brain" }
  }
  if (matchedDef && topScore >= 3) {
    return { name: matchedDef.name, category: matchedDef.category, iconKey: matchedDef.iconKey }
  }
  if (frontendShare >= 15 && backendShare >= 15 && matchedDef?.category !== "Cross-Platform Mobile") {
    return { name: "Full-Stack Systems", category: "End-to-End Architecture", iconKey: "layers" }
  }
  if (matchedDef) {
    return { name: matchedDef.name, category: matchedDef.category, iconKey: matchedDef.iconKey }
  }

  const topLang = topLanguages[0]?.name
  if (topLang) {
    const langMap: Record<string, DetectedStack> = {
      TypeScript: { name: "TypeScript Craft", category: "Typed Web Systems", iconKey: "code" },
      JavaScript: { name: "JavaScript Runtime", category: "Web Engineering", iconKey: "code" },
      Python: { name: "Python Ecosystem", category: "Automation & AI", iconKey: "terminal" },
      Rust: { name: "Rust Systems", category: "Memory-Safe Systems", iconKey: "cog" },
      Go: { name: "Go Services", category: "Cloud Infrastructure", iconKey: "workflow" },
      "C++": { name: "C++ Engineering", category: "Native Performance", iconKey: "cpu" },
      "C#": { name: ".NET Engineering", category: "Enterprise Systems", iconKey: "boxes" },
      Swift: { name: "Swift & Apple", category: "Native Apps", iconKey: "smartphone" },
      Kotlin: { name: "Kotlin & JVM", category: "Mobile & Backend", iconKey: "smartphone" },
      Shell: { name: "Shell & Automation", category: "Systems Tooling", iconKey: "terminal" },
    }
    if (langMap[topLang]) return langMap[topLang]
    return { name: topLang, category: "Core Craft", iconKey: "code" }
  }

  return { name: "Code Explorer", category: "Polyglot Builder", iconKey: "compass" }
}

const VAGUE_COMMIT_PATTERNS = new Set([
  "wip",
  "fix",
  "update",
  "updates",
  "test",
  "testing",
  "asdf",
  "stuff",
  "changes",
  "misc",
  "temp",
  "final",
  "cleanup",
  "bump",
  "commit",
  "init",
  "initial commit",
  "first commit",
  "update readme",
  "update readme.md",
])

const CONVENTIONAL_RE = /^(feat|fix|chore|docs|refactor|test|perf|ci|build|style|revert)(\([a-z0-9._/-]+\))?!?:\s+.+/i

export function analyzeCommitMessages(rawMessages: string[]): CommitDiscipline {
  const cleaned = rawMessages
    .map((m) => m.split("\n")[0]?.trim() || "")
    .filter((m) => m.length > 0 && !m.startsWith("Merge "))

  const totalAnalyzed = cleaned.length
  if (totalAnalyzed === 0) {
    return {
      score: 72,
      grade: "B",
      conventionalRatio: 0,
      avgLength: 0,
      totalAnalyzed: 0,
      topMessages: [],
      notableCommit: null,
    }
  }

  const counts = new Map<string, number>()
  let conventionalCount = 0
  let vagueCount = 0
  let lengthSum = 0
  let notableCommit: string | null = null

  for (const raw of cleaned) {
    const msg = raw.replace(/[.,!]+$/, "").trim()
    if (!msg) continue
    lengthSum += msg.length

    const lower = msg.toLowerCase()
    const isConventional = CONVENTIONAL_RE.test(msg)
    if (isConventional) conventionalCount += 1

    const isVague =
      msg.length < 8 ||
      VAGUE_COMMIT_PATTERNS.has(lower) ||
      lower.startsWith("update readme")

    if (isVague) vagueCount += 1

    counts.set(msg, (counts.get(msg) || 0) + 1)

    if (
      !isVague &&
      msg.length >= 18 &&
      msg.length <= 72 &&
      (!notableCommit || (isConventional && !CONVENTIONAL_RE.test(notableCommit)) || msg.length > notableCommit.length)
    ) {
      notableCommit = msg
    }
  }

  const conventionalRatio = Math.round((conventionalCount / totalAnalyzed) * 100)
  const avgLength = Math.round(lengthSum / totalAnalyzed)
  const vagueRatio = vagueCount / totalAnalyzed

  // Clarity score balances non-vagueness, descriptive length (20-55 chars), and conventional format
  const lengthScore = avgLength >= 20 && avgLength <= 65 ? 25 : avgLength >= 12 ? 16 : 8
  const clarityBase = Math.round((1 - vagueRatio) * 55)
  const conventionBonus = Math.round((conventionalRatio / 100) * 20)
  const score = Math.max(25, Math.min(100, clarityBase + lengthScore + conventionBonus))

  const grade: CommitDiscipline["grade"] =
    score >= 88 ? "S" : score >= 74 ? "A" : score >= 58 ? "B" : "C"

  const topMessages = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([message, count]) => ({
      message,
      count,
      isVague:
        message.length < 8 ||
        VAGUE_COMMIT_PATTERNS.has(message.toLowerCase()) ||
        message.toLowerCase().startsWith("update readme"),
    }))

  return {
    score,
    grade,
    conventionalRatio,
    avgLength,
    totalAnalyzed,
    topMessages,
    notableCommit: notableCommit || topMessages[0]?.message || null,
  }
}

export function formatHourWindow(hour: number): string {
  const normalize = ((hour % 24) + 24) % 24
  const next = (normalize + 1) % 24
  const fmt = (h: number) => {
    if (h === 0) return "12 AM"
    if (h === 12) return "12 PM"
    return h > 12 ? `${h - 12} PM` : `${h} AM`
  }
  return `${fmt(normalize)} – ${fmt(next)}`
}

export function getChronotype(peakHour: number): { label: string; description: string } {
  const h = ((peakHour % 24) + 24) % 24
  if (h >= 0 && h < 5) {
    return {
      label: "Midnight Architect",
      description: "Your cleanest abstractions arrive when the rest of the world is asleep.",
    }
  }
  if (h >= 5 && h < 9) {
    return {
      label: "Dawn Sprinter",
      description: "First coffee, fresh terminal, and shipping features before standup.",
    }
  }
  if (h >= 9 && h < 12) {
    return {
      label: "Morning Strategist",
      description: "Sharp focus in daylight hours — structured, steady, and deliberate.",
    }
  }
  if (h >= 12 && h < 17) {
    return {
      label: "Afternoon Flow",
      description: "Deep-work momentum through the heart of the day.",
    }
  }
  if (h >= 17 && h < 21) {
    return {
      label: "Golden-Hour Shipper",
      description: "Wrapping PRs and landing late-day deploys as dusk settles.",
    }
  }
  return {
    label: "Late-Night Alchemist",
    description: "Turning quiet evening hours into shipped releases.",
  }
}

export function computeArchetype(input: {
  totalContributions: number
  activeDays: number
  longestStreak: number
  polyglotCount: number
  weekendPercentage: number
  isNightOwl: boolean
  pullRequestsMerged: number
}): DeveloperArchetype {
  const {
    totalContributions,
    activeDays,
    longestStreak,
    polyglotCount,
    weekendPercentage,
    isNightOwl,
    pullRequestsMerged,
  } = input

  let rankLabel = "Rising Craftsperson"
  let percentileLabel = "Top 40%"

  if (totalContributions >= 2000 || (totalContributions >= 1500 && longestStreak >= 20)) {
    rankLabel = "Principal"
    percentileLabel = "Top 1%"
  } else if (totalContributions >= 1000 || activeDays >= 180) {
    rankLabel = "Staff"
    percentileLabel = "Top 5%"
  } else if (totalContributions >= 500 || activeDays >= 110) {
    rankLabel = "Senior"
    percentileLabel = "Top 15%"
  } else if (totalContributions >= 180 || activeDays >= 45) {
    rankLabel = "Builder"
    percentileLabel = "Top 30%"
  }

  if (longestStreak >= 30) {
    return {
      title: "The Unbroken Sentinel",
      subtitle: `${longestStreak} consecutive days in the forge — discipline turned into muscle memory.`,
      rankLabel,
      percentileLabel,
    }
  }
  if (pullRequestsMerged >= 40) {
    return {
      title: "The Release Conductor",
      subtitle: `${pullRequestsMerged} merged PRs keeping teams, pipelines, and releases moving.`,
      rankLabel,
      percentileLabel,
    }
  }
  if (polyglotCount >= 4 && totalContributions >= 300) {
    return {
      title: "The Polyglot Synthesizer",
      subtitle: `Fluent across ${polyglotCount} languages, bridging stacks without friction.`,
      rankLabel,
      percentileLabel,
    }
  }
  if (isNightOwl && totalContributions >= 200) {
    return {
      title: "The Nocturnal Craftsman",
      subtitle: "Shipping high-signal code long after the Slack indicators go dark.",
      rankLabel,
      percentileLabel,
    }
  }
  if (weekendPercentage >= 32 && totalContributions >= 150) {
    return {
      title: "The Weekend Founder",
      subtitle: `${weekendPercentage}% of your output lands on weekends — building because you love it.`,
      rankLabel,
      percentileLabel,
    }
  }
  if (totalContributions >= 800) {
    return {
      title: "The Velocity Engine",
      subtitle: "High cadence, compounding commits, and relentless forward motion.",
      rankLabel,
      percentileLabel,
    }
  }

  return {
    title: "The Intentional Builder",
    subtitle: "Deliberate commits, clean momentum, and steady craft across the year.",
    rankLabel,
    percentileLabel,
  }
}

export function parseGitHubContributionsHtml(html: string, year: number): ContributionDay[] {
  const tooltipCounts = new Map<string, number>()

  // Parse tooltips like: <tool-tip ... for="contribution-day-component-0-0" ...>3 contributions on January 1.</tool-tip>
  const tooltipRe = /<tool-tip[^>]*for="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/gi
  let ttMatch: RegExpExecArray | null
  while ((ttMatch = tooltipRe.exec(html)) !== null) {
    const id = ttMatch[1]
    const text = ttMatch[2].replace(/<[^>]+>/g, " ").trim()
    const numMatch = text.match(/(\d[\d,]*)\s+contribution/i)
    if (numMatch) {
      tooltipCounts.set(id, Number(numMatch[1].replace(/,/g, "")))
    } else if (/no\s+contributions/i.test(text)) {
      tooltipCounts.set(id, 0)
    }
  }

  const daysByDate = new Map<string, ContributionDay>()
  const tdRe = /<td\b[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*>/gi
  let tdMatch: RegExpExecArray | null

  while ((tdMatch = tdRe.exec(html)) !== null) {
    const tag = tdMatch[0]
    const date = tdMatch[1]
    if (!date.startsWith(`${year}-`)) continue

    const idMatch = tag.match(/id="([^"]+)"/i)
    const levelMatch = tag.match(/data-level="([0-4])"/i)
    const level = (levelMatch ? Number(levelMatch[1]) : 0) as 0 | 1 | 2 | 3 | 4

    let count = idMatch ? tooltipCounts.get(idMatch[1]) : undefined
    if (count === undefined) {
      const ariaMatch = tag.match(/aria-label="([^"]+)"/i)
      if (ariaMatch) {
        const numMatch = ariaMatch[1].match(/(\d[\d,]*)\s+contribution/i)
        count = numMatch ? Number(numMatch[1].replace(/,/g, "")) : 0
      } else {
        // Fallback estimate from contribution level if tooltip wasn't present
        count = level === 0 ? 0 : level * 2
      }
    }

    daysByDate.set(date, {
      date,
      count,
      level,
    })
  }

  return Array.from(daysByDate.values()).sort((a, b) => a.date.localeCompare(b.date))
}
