import { randomBytes } from "crypto"
import { cookies } from "next/headers"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const clientId = process.env.GITHUB_CLIENT_ID

  if (!clientId) {
    return NextResponse.json({ error: "GitHub OAuth not configured" }, { status: 500 })
  }

  const fallbackOrigin =
    process.env.NEXTAUTH_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : request.nextUrl.origin)

  const redirectUri =
    process.env.GITHUB_REDIRECT_URI || `${fallbackOrigin.replace(/\/$/, "")}/api/auth/callback/github`

  const isHttps =
    request.nextUrl.protocol === "https:" || request.headers.get("x-forwarded-proto") === "https"
  const state = randomBytes(16).toString("hex")
  const cookieStore = await cookies()
  cookieStore.set("github_oauth_state", state, {
    httpOnly: true,
    secure: isHttps,
    sameSite: "lax",
    maxAge: 60 * 10,
    path: "/",
  })

  const githubAuthUrl = new URL("https://github.com/login/oauth/authorize")
  githubAuthUrl.searchParams.set("client_id", clientId)
  githubAuthUrl.searchParams.set("redirect_uri", redirectUri)
  githubAuthUrl.searchParams.set("scope", "read:user repo")
  githubAuthUrl.searchParams.set("state", state)

  return NextResponse.redirect(githubAuthUrl.toString())
}
