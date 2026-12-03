"use client"

import { useEffect, useState } from "react"
import { Sparkles } from "lucide-react"

interface LoadingStoryCardProps {
  username?: string | null
  year: number
  isInitializing?: boolean
}

const GITHUB_GREEN_LEVELS = ["#161B22", "#0E4429", "#006D32", "#26A641", "#39D353"]
const MATRIX_COUNT = 35 // 7 columns x 5 rows

export function LoadingStoryCard({
  username,
  year,
  isInitializing = false,
}: LoadingStoryCardProps) {
  const [tick, setTick] = useState(0)
  const [progress, setProgress] = useState(14)

  const stages = isInitializing
    ? [
        { title: "Preparing your stage...", sub: "Checking session & archive configuration" },
        { title: "Warming the canvas...", sub: "Setting up your wrapped workspace" },
      ]
    : [
        { title: `Scanning ${year} commits...`, sub: "Mapping your daily contribution matrix" },
        { title: "Measuring streak rhythm...", sub: "Tracing active days & peak velocity" },
        { title: "Analyzing language DNA...", sub: "Weighing source repos & engineering stack" },
        { title: "Composing your story...", sub: "Staging 10 interactive chapters" },
      ]

  useEffect(() => {
    const matrixTimer = setInterval(() => {
      setTick((prev) => prev + 1)
    }, 420)

    const progressTimer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 94) return 94
        const step = prev < 55 ? 7 : prev < 80 ? 3 : 1
        return Math.min(94, prev + step)
      })
    }, 260)

    return () => {
      clearInterval(matrixTimer)
      clearInterval(progressTimer)
    }
  }, [])

  const stageIndex = Math.floor(tick / 3) % stages.length
  const activeStage = stages[stageIndex]
  const highlightIndex = (tick * 5 + 3) % MATRIX_COUNT

  return (
    <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
      <section
        className="w-full max-w-[440px] h-[min(560px,calc(100svh-148px))] min-h-[480px] rounded-[28px] p-5 sm:p-6 wrapped-stage-shadow flex flex-col justify-between relative overflow-hidden animate-atelier-in"
        style={{
          background:
            "radial-gradient(circle at 16% 16%, rgba(16, 185, 129, 0.38) 0%, transparent 52%), radial-gradient(circle at 86% 24%, rgba(6, 182, 212, 0.34) 0%, transparent 48%), radial-gradient(circle at 48% 92%, rgba(124, 58, 237, 0.45) 0%, transparent 56%), linear-gradient(155deg, #070B1E 0%, #0B1224 100%)",
          border: "1px solid rgba(255, 255, 255, 0.18)",
        }}
      >
        <div className="mesh-grain pointer-events-none absolute inset-0" aria-hidden="true" />

        {/* Header Strip */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#39D353]/35 bg-[#39D353]/12 px-3 py-1 text-[11px] font-mono uppercase tracking-[0.14em] text-[#39D353] font-semibold">
            <Sparkles className="h-3 w-3" />
            <span>{isInitializing ? "Initializing" : `Fetching ${year}`}</span>
          </div>
          <span className="text-xs font-mono font-bold text-white/85 tabular-nums">
            {progress}%
          </span>
        </div>

        {/* Animated 7x5 GitHub-Green Contribution Matrix */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center gap-6 py-2">
          <div className="rounded-2xl bg-[#0D1117]/85 border border-white/15 p-4 shadow-2xl">
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: MATRIX_COUNT }).map((_, i) => {
                const isHighlight = i === highlightIndex
                const level = ((i * 3 + tick + (i % 7)) % 5) as 0 | 1 | 2 | 3 | 4
                const bg = isHighlight ? "#39D353" : GITHUB_GREEN_LEVELS[level]

                return (
                  <div
                    key={i}
                    className={`h-6 w-6 sm:h-7 sm:w-7 rounded-[5px] transition-all duration-300 ${
                      isHighlight
                        ? "-rotate-6 scale-115 shadow-[3px_3px_0_rgba(255,255,255,0.88)] z-10"
                        : "animate-matrix-pulse"
                    }`}
                    style={{
                      backgroundColor: bg,
                      boxShadow: isHighlight
                        ? "3px 3px 0 rgba(255,255,255,0.88)"
                        : "inset 0 0 0 1px rgba(255,255,255,0.06)",
                    }}
                  />
                )
              })}
            </div>
          </div>

          <div className="text-center space-y-2 max-w-xs">
            {username && (
              <span className="inline-block text-xs font-mono text-[#39D353] bg-[#39D353]/10 border border-[#39D353]/25 px-2.5 py-0.5 rounded-full">
                @{username}
              </span>
            )}
            <h2
              key={activeStage.title}
              className="font-display text-2xl sm:text-3xl font-black tracking-tight text-white animate-teaser-in"
            >
              {activeStage.title}
            </h2>
            <p className="text-xs font-mono text-white/70">{activeStage.sub}</p>
          </div>
        </div>

        {/* Footer Sweep Bar */}
        <div className="relative z-10 space-y-2">
          <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300 ease-out relative overflow-hidden"
              style={{
                width: `${progress}%`,
                background: "linear-gradient(90deg, #26A641 0%, #39D353 60%, #22D3EE 100%)",
              }}
            >
              <span className="absolute inset-y-0 left-0 w-1/3 bg-white/40 blur-[2px] animate-shimmer-bar" />
            </div>
          </div>
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-white/55">
            <span>DevWrapped · {year}</span>
            <span>Interactive Story</span>
          </div>
        </div>
      </section>
    </div>
  )
}
