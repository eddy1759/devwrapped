"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Frame,
  GitCommitHorizontal,
  Lock,
  Sparkles,
  Swords,
  Terminal,
} from "lucide-react"
import { Button } from "@/components/ui/button"

interface LoginScreenProps {
  initialYear?: number
  error?: string | null
  onLookup: (username: string, year: number) => void
  onGitHubLogin: () => void
}

const VALID_HANDLE_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/

export function LoginScreen({ initialYear, error, onLookup, onGitHubLogin }: LoginScreenProps) {
  const router = useRouter()
  const currentYear = new Date().getFullYear()
  const years = [currentYear, currentYear - 1, currentYear - 2]

  const [username, setUsername] = useState("")
  const [selectedYear, setSelectedYear] = useState<number>(
    initialYear && years.includes(initialYear) ? initialYear : currentYear,
  )
  const [validationError, setValidationError] = useState<string | null>(null)

  const [vsLeft, setVsLeft] = useState("")
  const [vsRight, setVsRight] = useState("")
  const [vsError, setVsError] = useState<string | null>(null)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const clean = username.trim().replace(/^@/, "")
    if (!clean) {
      setValidationError("Enter a GitHub username to unwrap.")
      return
    }
    if (!VALID_HANDLE_RE.test(clean)) {
      setValidationError("That doesn't look like a valid GitHub handle.")
      return
    }
    setValidationError(null)
    onLookup(clean, selectedYear)
  }

  const handleCompareSubmit = (e: FormEvent) => {
    e.preventDefault()
    const cleanA = vsLeft.trim().replace(/^@/, "")
    const cleanB = vsRight.trim().replace(/^@/, "")
    if (!cleanA || !cleanB || !VALID_HANDLE_RE.test(cleanA) || !VALID_HANDLE_RE.test(cleanB)) {
      setVsError("Enter two valid GitHub usernames to compare.")
      return
    }
    if (cleanA.toLowerCase() === cleanB.toLowerCase()) {
      setVsError("Choose two different GitHub handles.")
      return
    }
    setVsError(null)
    router.push(`/vs/${encodeURIComponent(cleanA)}/${encodeURIComponent(cleanB)}?year=${selectedYear}`)
  }

  const activeError = validationError || error

  return (
    <div className="relative z-10 min-h-screen flex flex-col justify-between px-4 py-8 sm:py-10">
      {/* Top minimal wordmark bar */}
      <header className="max-w-3xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-full bg-[#1ED760]/15 border border-[#1ED760]/40 flex items-center justify-center text-[#1ED760]">
            <Terminal className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold tracking-tight text-white">
            Dev<span className="font-serif italic text-[#1ED760] font-normal text-base">Wrapped</span>
          </span>
        </div>
        <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-white/75 border border-white/15 bg-white/[0.06] px-3 py-1 rounded-full">
          Edition {selectedYear}
        </span>
      </header>

      {/* Main Spotify-Wrapped Hero + Head-to-Head Card */}
      <div className="max-w-xl w-full mx-auto my-auto py-8 space-y-4">
        <div
          className="wrapped-stage-shadow rounded-[28px] p-7 sm:p-9 space-y-7 animate-atelier-in relative overflow-hidden"
          style={{
            background: "linear-gradient(155deg, #092116 0%, #0E1326 55%, #1D0E33 100%)",
            border: "1px solid rgba(255, 255, 255, 0.14)",
          }}
        >
          <div className="text-center space-y-3.5 relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#1ED760]/35 bg-[#1ED760]/12 px-3.5 py-1 text-[11px] font-mono uppercase tracking-[0.18em] text-[#1ED760] font-semibold">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Zero-Signup GitHub Wrapped</span>
            </div>

            <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.0]">
              Your {selectedYear},{" "}
              <span className="font-serif italic font-normal text-[#1ED760]">Wrapped</span>
            </h1>

            <p className="text-sm sm:text-base text-white/75 max-w-md mx-auto leading-relaxed">
              Enter any GitHub handle to unlock a 10-chapter chromatic story, collectible posters,
              and a live README embed.
            </p>
          </div>

          {activeError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-rose-400/35 bg-rose-500/15 px-4 py-3 text-xs sm:text-sm text-rose-200 relative z-10"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{activeError}</span>
            </div>
          )}

          {/* Public Username Lookup Form */}
          <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
            <div className="space-y-2">
              <label
                htmlFor="github-username"
                className="block text-[11px] font-mono uppercase tracking-widest text-white/70"
              >
                GitHub Handle
              </label>
              <div className="flex items-center rounded-2xl border border-white/15 bg-black/35 px-4 focus-within:border-[#1ED760] focus-within:ring-2 focus-within:ring-[#1ED760]/25 transition-all">
                <span className="font-mono text-white/60 select-none mr-1.5">@</span>
                <input
                  id="github-username"
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value)
                    if (validationError) setValidationError(null)
                  }}
                  placeholder="eddy1759"
                  autoComplete="username"
                  spellCheck={false}
                  className="w-full h-12 bg-transparent text-sm sm:text-base text-white placeholder:text-white/35 focus:outline-none font-mono"
                />
              </div>
            </div>

            {/* Year Selector */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-mono uppercase tracking-widest text-white/70">
                Archive Year
              </span>
              <div className="inline-flex rounded-full border border-white/15 bg-black/35 p-1 gap-1">
                {years.map((yr) => {
                  const active = selectedYear === yr
                  return (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setSelectedYear(yr)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer ${
                        active
                          ? "bg-[#1ED760] text-[#05140A] font-bold shadow-sm"
                          : "text-white/70 hover:text-white"
                      }`}
                    >
                      {yr}
                    </button>
                  )
                })}
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full h-12 rounded-full bg-[#1ED760] text-[#05140A] hover:bg-[#1ED760]/90 font-bold text-sm tracking-wide cursor-pointer shadow-lg shadow-[#1ED760]/20"
            >
              <span>Unwrap {selectedYear}</span>
              <ArrowRight className="h-4 w-4" />
            </Button>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-mono">
              <button
                type="button"
                onClick={() => onLookup("eddy1759", selectedYear)}
                className="text-white/75 hover:text-[#1ED760] transition-colors cursor-pointer underline underline-offset-4 decoration-white/20 hover:decoration-[#1ED760]"
              >
                Try @eddy1759
              </button>

              <button
                type="button"
                onClick={onGitHubLogin}
                className="inline-flex items-center gap-1 text-white/70 hover:text-white transition-colors cursor-pointer"
              >
                <Lock className="h-3 w-3 text-[#1ED760]" />
                <span>Include private repos? Connect GitHub →</span>
              </button>
            </div>
          </form>
        </div>

        {/* Compact Head-to-Head Launcher */}
        <form
          onSubmit={handleCompareSubmit}
          className="wrapped-glass rounded-2xl p-4 sm:p-5 space-y-3 animate-atelier-in"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-[#1ED760] font-semibold">
              <Swords className="h-3.5 w-3.5" />
              <span>Head-to-Head Compare</span>
            </div>
            <button
              type="button"
              onClick={() => router.push(`/vs/eddy1759/torvalds?year=${selectedYear}`)}
              className="text-[11px] font-mono text-white/75 hover:text-violet-300 transition-colors cursor-pointer"
            >
              @eddy1759 vs @torvalds →
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2">
            <div className="flex items-center gap-2 w-full flex-1">
              <input
                type="text"
                value={vsLeft}
                onChange={(e) => {
                  setVsLeft(e.target.value)
                  if (vsError) setVsError(null)
                }}
                placeholder="@you"
                aria-label="First GitHub username to compare"
                className="w-full h-10 rounded-full border border-white/15 bg-black/35 px-4 text-xs font-mono text-white placeholder:text-white/40 focus:outline-none focus:border-[#1ED760]"
              />
              <span className="text-[11px] font-mono text-white/60 shrink-0">vs</span>
              <input
                type="text"
                value={vsRight}
                onChange={(e) => {
                  setVsRight(e.target.value)
                  if (vsError) setVsError(null)
                }}
                placeholder="@friend"
                aria-label="Second GitHub username to compare"
                className="w-full h-10 rounded-full border border-white/15 bg-black/35 px-4 text-xs font-mono text-white placeholder:text-white/40 focus:outline-none focus:border-violet-400"
              />
            </div>

            <Button
              type="submit"
              variant="outline"
              className="h-10 px-5 rounded-full border-white/15 bg-white/[0.08] hover:bg-white/[0.15] hover:text-white text-white text-xs font-semibold w-full sm:w-auto cursor-pointer"
            >
              Compare
            </Button>
          </div>

          {vsError && <p className="text-[11px] text-rose-300 font-mono">{vsError}</p>}
        </form>
      </div>

      {/* 4-Pillar Editorial Footer */}
      <footer className="max-w-3xl w-full mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center sm:text-left">
          <div className="atelier-subcard rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5">
            <Activity className="h-4 w-4 text-[#1ED760] shrink-0" />
            <span className="text-xs text-white/75">365-Day Telemetry</span>
          </div>
          <div className="atelier-subcard rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5">
            <GitCommitHorizontal className="h-4 w-4 text-[#FF6B4A] shrink-0" />
            <span className="text-xs text-white/75">Commit Discipline</span>
          </div>
          <div className="atelier-subcard rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 text-violet-400 shrink-0" />
            <span className="text-xs text-white/75">AI Editorial Verdict</span>
          </div>
          <div className="atelier-subcard rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5">
            <Frame className="h-4 w-4 text-pink-400 shrink-0" />
            <span className="text-xs text-white/75">Poster &amp; README SVG</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
