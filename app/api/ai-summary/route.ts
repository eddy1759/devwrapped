import { GoogleGenerativeAI } from "@google/generative-ai"
import { NextResponse } from "next/server"
import type { GitHubStats } from "@/lib/types"

type SummaryTone = "roast" | "hype"

function buildFallbackSummary(stats: GitHubStats, tone: SummaryTone): string {
  const topLang = stats.topLanguages[0]?.name || "code"
  const stack = stats.detectedStack?.name || topLang
  const chronotype = stats.chronotype?.label || "Night Owl"
  const streak = stats.longestStreak || 0
  const total = stats.totalContributions || stats.totalCommits || 0
  const archetype = stats.archetype?.title || "The Intentional Builder"

  if (tone === "hype") {
    if (streak >= 14) {
      return `${archetype}: ${total.toLocaleString()} contributions in ${stats.year} anchored by a ${streak}-day streak in ${stack}. Pure ${chronotype.toLowerCase()} mastery.`
    }
    return `${archetype} in ${stats.year} — ${total.toLocaleString()} contributions across ${topLang} and ${stack}, proving consistency beats noise.`
  }

  if (total < 60) {
    return `${total} contributions in ${stats.year}? Calling "${stack}" your lifestyle while guarding your work-life balance like Fort Knox.`
  }
  if (stats.commitDiscipline?.grade === "C") {
    return `${total.toLocaleString()} contributions in ${topLang}, yet your git log still reads like cryptic sticky notes at ${stats.peakWindowLabel}.`
  }
  return `Peak ${chronotype.toLowerCase()} energy: ${total.toLocaleString()} ${stats.year} contributions in ${topLang}, and your ${streak}-day streak still couldn't refactor your sleep schedule.`
}

async function generateAISummary(stats: GitHubStats, tone: SummaryTone, timeoutMs = 8000): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY not configured")
  }

  const genAI = new GoogleGenerativeAI(apiKey)
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const model = genAI.getGenerativeModel(
      { model: "gemini-2.5-flash" },
      { signal: controller.signal } as Record<string, unknown>,
    )

    const toneDirection =
      tone === "hype"
        ? "Write as a sharp, classy editorial magazine tribute (like Wired or Monocle): celebratory, observant, zero clichés."
        : "Write with dry, razor-sharp Silicon Valley wit (sarcastic roast, affectionate, clever, zero mean-spiritedness)."

    const prompt = `
${toneDirection}
Analyze this developer's ${stats.year} GitHub telemetry and write exactly 2 crisp sentences (max 38 words total). No hashtags, no emojis, no quotes around the output.

Stats:
- Archetype: ${stats.archetype?.title} (${stats.archetype?.percentileLabel})
- Stack & Top Language: ${stats.detectedStack?.name} / ${stats.topLanguages[0]?.name || "Polyglot"} (${stats.topLanguages[0]?.percentage || 0}%)
- Total Contributions: ${stats.totalContributions} across ${stats.activeDays} active days
- Longest Streak: ${stats.longestStreak} days | Best Month: ${stats.bestMonth?.name}
- Chronotype & Peak Window: ${stats.chronotype?.label} (${stats.peakWindowLabel})
- Commit Grade: ${stats.commitDiscipline?.grade} | Top Commit: "${stats.commitDiscipline?.topMessages[0]?.message || "ship"}"
- Stars Earned: ${stats.starsReceived} | PRs Merged: ${stats.pullRequestsMerged}
`.trim()

    const result = await model.generateContent(prompt)
    clearTimeout(timeoutId)

    const text = result.response.text().trim().replace(/^["']|["']$/g, "")
    if (!text) throw new Error("Empty Gemini response")
    return text
  } catch (error) {
    clearTimeout(timeoutId)
    throw error
  }
}

export async function POST(req: Request) {
  let stats: GitHubStats | null = null
  let tone: SummaryTone = "roast"

  try {
    const body = (await req.json()) as { stats?: GitHubStats; tone?: SummaryTone }
    stats = body.stats ?? null
    tone = body.tone === "hype" ? "hype" : "roast"

    if (!stats || typeof stats.year !== "number") {
      return NextResponse.json({ error: "Invalid stats payload" }, { status: 400 })
    }

    if (!process.env.GEMINI_API_KEY?.trim()) {
      return NextResponse.json({ summary: buildFallbackSummary(stats, tone), source: "fallback" })
    }

    const summary = await generateAISummary(stats, tone, 8000)
    return NextResponse.json({ summary, source: "ai" })
  } catch (error) {
    console.warn("AI summary fallback triggered:", error)
    const fallback = stats
      ? buildFallbackSummary(stats, tone)
      : "Clean commits, late hours, and relentless curiosity defined your year in code."
    return NextResponse.json({ summary: fallback, source: "fallback" })
  }
}
