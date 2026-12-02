import { NextResponse } from "next/server"
import { fetchWrappedForUser, GitHubApiError, USERNAME_RE } from "@/lib/github-service"
import type { CompareMetric, CompareResponse } from "@/lib/types"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userA = searchParams.get("a")?.trim() || ""
    const userB = searchParams.get("b")?.trim() || ""
    const rawYear = Number(searchParams.get("year"))
    const tzOffset = Number(searchParams.get("tz"))

    if (!userA || !userB || !USERNAME_RE.test(userA) || !USERNAME_RE.test(userB)) {
      return NextResponse.json(
        { error: "Provide two valid GitHub usernames to compare." },
        { status: 400 },
      )
    }

    if (userA.toLowerCase() === userB.toLowerCase()) {
      return NextResponse.json(
        { error: "Choose two different GitHub handles for head-to-head comparison." },
        { status: 400 },
      )
    }

    const currentYear = new Date().getFullYear()
    const year =
      Number.isFinite(rawYear) && rawYear >= 2020 && rawYear <= currentYear
        ? Math.floor(rawYear)
        : currentYear

    const [left, right] = await Promise.all([
      fetchWrappedForUser({ username: userA, year, tzOffset }),
      fetchWrappedForUser({ username: userB, year, tzOffset }),
    ])

    const makeRow = (
      key: string,
      label: string,
      leftValue: number,
      rightValue: number,
      suffix = "",
    ): CompareMetric => ({
      key,
      label,
      leftValue,
      rightValue,
      suffix,
      winner: leftValue > rightValue ? "left" : rightValue > leftValue ? "right" : "tie",
    })

    const scoreboard: CompareMetric[] = [
      makeRow("contributions", "Contributions", left.stats.totalContributions, right.stats.totalContributions),
      makeRow("streak", "Longest Streak", left.stats.longestStreak, right.stats.longestStreak, "d"),
      makeRow("activeDays", "Active Days", left.stats.activeDays, right.stats.activeDays),
      makeRow("stars", "Stars Earned", left.stats.starsReceived, right.stats.starsReceived),
      makeRow(
        "discipline",
        "Commit Craft",
        left.stats.commitDiscipline.score,
        right.stats.commitDiscipline.score,
        "/100",
      ),
    ]

    let leftScore = 0
    let rightScore = 0
    for (const row of scoreboard) {
      if (row.winner === "left") leftScore += 1
      else if (row.winner === "right") rightScore += 1
    }

    const winner: CompareResponse["winner"] =
      leftScore > rightScore ? "left" : rightScore > leftScore ? "right" : "tie"

    const response: CompareResponse = {
      year,
      left,
      right,
      scoreboard,
      score: { left: leftScore, right: rightScore },
      winner,
    }

    return NextResponse.json(response)
  } catch (error) {
    if (error instanceof GitHubApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error("Error comparing GitHub profiles:", error)
    return NextResponse.json({ error: "Failed to compare profiles." }, { status: 500 })
  }
}
