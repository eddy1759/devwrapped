import { cookies } from "next/headers"
import { NextResponse } from "next/server"

export async function POST() {
  const cookieStore = await cookies()

  cookieStore.delete("github_token")
  cookieStore.delete("github_user")
  cookieStore.delete("github_oauth_state")

  return NextResponse.json({ success: true })
}
