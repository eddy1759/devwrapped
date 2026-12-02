import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { fetchWrappedForUser, GitHubApiError } from "@/lib/github-service"
import type { GitHubUser } from "@/lib/types"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const requestedUsername = searchParams.get("username")?.trim() || ""
    const forceRefresh = searchParams.get("refresh") === "true"
    const year = Number(searchParams.get("year"))
    const tzOffset = Number(searchParams.get("tz"))

    const cookieStore = await cookies()
    const oauthToken = cookieStore.get("github_token")?.value
    const userCookie = cookieStore.get("github_user")?.value

    let sessionUser: GitHubUser | null = null
    if (userCookie) {
      try {
        sessionUser = JSON.parse(userCookie) as GitHubUser
      } catch {
        sessionUser = null
      }
    }

    const payload = await fetchWrappedForUser({
      username: requestedUsername,
      year,
      tzOffset,
      oauthToken,
      sessionUser,
      forceRefresh,
    })

    return NextResponse.json(payload)
  } catch (error) {
    if (error instanceof GitHubApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error("Error fetching GitHub stats:", error)
    return NextResponse.json({ error: "Failed to fetch GitHub telemetry." }, { status: 500 })
  }
}
