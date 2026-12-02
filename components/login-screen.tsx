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
          <div
            className="h-8 w-8 rounded-full flex items-center justify-center text-white shadow"
            style={{ background: "linear-gradient(135deg, #10B981 0%, #06B6D4 50%, #7C3AED 100%)" }}
          >
            <Terminal className="h-4 w-4" />
          </div>
          <span className="font-display text-base font-extrabold tracking-tight text-white">
            Dev<span className="font-serif italic text-emerald-300 font-normal text-lg">Wrapped</span>
          </span>
        </div>
        <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-white/80 liquid-glass px-3 py-1 rounded-full">
          Edition {selectedYear}
        </span>
      </header>

      {/* Main Aurora Hero + Head-to-Head Card */}
      <div className="max-w-xl w-full mx-auto my-auto py-8 space-y-4">
        <div
          className="wrapped-stage-shadow rounded-[30px] p-7 sm:p-9 space-y-7 animate-atelier-in relative overflow-hidden"
          style={{
            background:
              "radial-gradient(circle at 14% 16%, rgba(124, 58, 237, 0.72) 0%, transparent 52%), radial-gradient(circle at 86% 20%, rgba(6, 182, 212, 0.56) 0%, transparent 48%), radial-gradient(circle at 52% 94%, rgba(16, 185, 129, 0.54) 0%, transparent 56%), linear-gradient(155deg, #070B1E 0%, #0D1633 100%)",
            border: "1px solid rgba(255, 255, 255, 0.18)",
          }}
        >
          <div className="mesh-grain pointer-events-none absolute inset-0" aria-hidden="true" />

          <div className="text-center space-y-3.5 relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[11px] font-mono uppercase tracking-[0.18em] text-emerald-300 font-semibold backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Zero-Signup GitHub Wrapped</span>
            </div>

            <h1 className="font-display text-5xl sm:text-6xl font-black tracking-tight text-white leading-[0.98]">
              Your {selectedYear},{" "}
              <span className="font-serif italic font-normal text-emerald-300">Wrapped</span>
            </h1>

            <p className="text-sm sm:text-base text-white/80 max-w-md mx-auto leading-relaxed">
              Enter any GitHub handle to unlock a 10-chapter aurora story, collectible cards, and a
              live README embed.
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
                className="block text-[11px] font-mono uppercase tracking-widest text-white/75"
              >
                GitHub Handle
              </label>
              <div className="flex items-center rounded-2xl border border-white/20 bg-black/30 px-4 focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400/25 transition-all backdrop-blur-md">
                <span className="font-mono text-white/60 select-none mr-1.5">@</span>
                <input
                  id="github-username"
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value)
                    if (validationError) setValidationError(null)
                  }}
                  placeholder="username"
                  autoComplete="username"
                  spellCheck={false}
                  className="w-full h-12 bg-transparent text-sm sm:text-base text-white placeholder:text-white/35 focus:outline-none font-mono"
                />
              </div>
            </div>

            {/* Year Selector */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-mono uppercase tracking-widest text-white/75">
                Archive Year
              </span>
              <div className="inline-flex rounded-full border border-white/20 bg-black/30 p-1 gap-1 backdrop-blur-md">
                {years.map((yr) => {
                  const active = selectedYear === yr
                  return (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setSelectedYear(yr)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer ${
                        active
                          ? "bg-white text-[#070B1E] font-bold shadow-sm"
                          : "text-white/75 hover:text-white"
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
              className="w-full h-12 rounded-full font-display font-bold text-sm tracking-wide cursor-pointer shadow-lg border-0 text-white hover:opacity-95"
              style={{
                background: "linear-gradient(90deg, #10B981 0%, #06B6D4 52%, #6366F1 100%)",
              }}
            >
              <span>Unwrap {selectedYear}</span>
              <ArrowRight className="h-4 w-4" />
            </Button>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-[11px] font-mono">
              <button
                type="button"
                onClick={onGitHubLogin}
                className="inline-flex items-center gap-1 text-white/75 hover:text-white transition-colors cursor-pointer"
              >
                <Lock className="h-3 w-3 text-emerald-300" />
                <span>Include private repos? Connect GitHub →</span>
              </button>
            </div>
          </form>
        </div>

        {/* Compact Head-to-Head Launcher */}
        <form
          onSubmit={handleCompareSubmit}
          className="liquid-glass rounded-2xl p-4 sm:p-5 space-y-3 animate-atelier-in"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-emerald-300 font-semibold">
              <Swords className="h-3.5 w-3.5" />
              <span>Head-to-Head Compare</span>
            </div>
            <button
              type="button"
              onClick={() => router.push(`/vs/torvalds/gaearon?year=${selectedYear}`)}
              className="text-[11px] font-mono text-white/80 hover:text-cyan-300 transition-colors cursor-pointer"
            >
              @torvalds vs @gaearon →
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
                className="w-full h-10 rounded-full border border-white/15 bg-black/35 px-4 text-xs font-mono text-white placeholder:text-white/40 focus:outline-none focus:border-emerald-400"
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
              className="h-10 px-5 rounded-full border-white/20 bg-white/[0.08] hover:bg-white/[0.16] hover:text-white text-white text-xs font-semibold w-full sm:w-auto cursor-pointer"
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
          <div className="liquid-tile rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5">
            <Activity className="h-4 w-4 text-emerald-300 shrink-0" />
            <span className="text-xs text-white/80">365-Day Telemetry</span>
          </div>
          <div className="liquid-tile rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5">
            <GitCommitHorizontal className="h-4 w-4 text-orange-300 shrink-0" />
            <span className="text-xs text-white/80">Commit Discipline</span>
          </div>
          <div className="liquid-tile rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 text-violet-300 shrink-0" />
            <span className="text-xs text-white/80">AI Editorial Verdict</span>
          </div>
          <div className="liquid-tile rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5">
            <Frame className="h-4 w-4 text-pink-300 shrink-0" />
            <span className="text-xs text-white/80">Collectible Cards</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
