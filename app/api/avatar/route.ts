import { type NextRequest, NextResponse } from "next/server"

const ALLOWED_HOSTS = new Set(["avatars.githubusercontent.com", "github.com"])

export async function GET(request: NextRequest) {
  const rawUrl = request.nextUrl.searchParams.get("url")
  if (!rawUrl) {
    return NextResponse.json({ error: "Missing url parameter" }, { status: 400 })
  }

  let parsed: URL
  try {
    parsed = new URL(rawUrl)
  } catch {
    return NextResponse.json({ error: "Invalid URL" }, { status: 400 })
  }

  if (parsed.protocol !== "https:" || !ALLOWED_HOSTS.has(parsed.hostname)) {
    return NextResponse.json({ error: "Disallowed avatar host" }, { status: 403 })
  }

  try {
    const upstream = await fetch(parsed.toString(), {
      headers: { "User-Agent": "DevWrapped/1.0" },
    })

    if (!upstream.ok) {
      return NextResponse.json({ error: "Upstream avatar fetch failed" }, { status: upstream.status })
    }

    const contentType = upstream.headers.get("content-type") || "image/png"
    const buffer = await upstream.arrayBuffer()

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400",
      },
    })
  } catch (err) {
    console.error("Avatar proxy error:", err)
    return NextResponse.json({ error: "Failed to proxy avatar" }, { status: 500 })
  }
}
