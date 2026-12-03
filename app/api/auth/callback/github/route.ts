import { cookies } from "next/headers"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const code = searchParams.get("code")
  const state = searchParams.get("state")
  const error = searchParams.get("error")

  const cookieStore = await cookies()
  const storedState = cookieStore.get("github_oauth_state")?.value
  cookieStore.delete("github_oauth_state")

  if (!state || !storedState || state !== storedState) {
    return NextResponse.redirect(new URL("/?error=invalid_state", request.url))
  }

  if (error || !code) {
    return NextResponse.redirect(new URL("/?error=auth_failed", request.url))
  }

  try {
    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      }),
    })

    const tokenData = await tokenResponse.json()

    if (!tokenResponse.ok || tokenData.error || !tokenData.access_token) {
      console.error("Token exchange failed:", tokenData)
      return NextResponse.redirect(new URL("/?error=token_failed", request.url))
    }

    const userResponse = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        Accept: "application/vnd.github.v3+json",
      },
    })

    if (!userResponse.ok) {
      console.error("GitHub user fetch failed:", userResponse.status)
      return NextResponse.redirect(new URL("/?error=user_fetch_failed", request.url))
    }

    const userData = await userResponse.json()

    const isHttps =
      request.nextUrl.protocol === "https:" || request.headers.get("x-forwarded-proto") === "https"

    cookieStore.set("github_token", tokenData.access_token, {
      httpOnly: true,
      secure: isHttps,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    })

    cookieStore.set(
      "github_user",
      JSON.stringify({
        id: userData.id,
        login: userData.login,
        name: userData.name ?? null,
        bio: userData.bio ?? null,
        avatar_url: userData.avatar_url,
        html_url: userData.html_url,
        location: userData.location ?? null,
        company: userData.company ?? null,
        public_repos: userData.public_repos ?? 0,
        followers: userData.followers ?? 0,
        following: userData.following ?? 0,
        created_at: userData.created_at,
      }),
      {
        httpOnly: true,
        secure: isHttps,
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7,
        path: "/",
      },
    )

    return NextResponse.redirect(new URL("/", request.url))
  } catch (err) {
    console.error("OAuth callback error:", err)
    return NextResponse.redirect(new URL("/?error=server_error", request.url))
  }
}
