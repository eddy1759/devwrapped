"use client"

import type { ReactNode } from "react"
import { Quote, RefreshCw, Sparkles } from "lucide-react"
import { SlideWrapper } from "@/components/slide-wrapper"
import { SLIDE_THEMES, type SlideTheme } from "@/lib/slide-themes"
import type { GitHubStats } from "@/lib/types"

export type SummaryTone = "roast" | "hype"

interface AiSummarySlideProps {
  stats: GitHubStats
  aiSummary: string
  tone: SummaryTone
  isLoading: boolean
  theme?: SlideTheme
  progressHeader?: ReactNode
  onToneChange: (tone: SummaryTone) => void
  onRegenerate: () => void
}

export function AiSummarySlide({
  stats,
  aiSummary,
  tone,
  isLoading,
  theme = SLIDE_THEMES[8],
  progressHeader,
  onToneChange,
  onRegenerate,
}: AiSummarySlideProps) {
  return (
    <SlideWrapper
      theme={theme}
      progressHeader={progressHeader}
      eyebrow="The Verdict"
      eyebrowIcon={<Sparkles className="h-3.5 w-3.5" />}
      chapter="09 · Archetype"
    >
      <div className="space-y-6 text-center">
        {/* Archetype Title */}
        <div className="space-y-2">
          <span
            className="inline-block text-[11px] font-mono uppercase tracking-[0.2em] font-bold"
            style={{ color: theme.accent }}
          >
            {stats.archetype.percentileLabel} · {stats.archetype.rankLabel}
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            {stats.archetype.title}
          </h2>
          <p className="text-xs sm:text-sm text-white/75 max-w-sm mx-auto leading-relaxed">
            {stats.archetype.subtitle}
          </p>
        </div>

        {/* Tone Toggle */}
        <div className="flex items-center justify-center gap-2">
          <div className="inline-flex rounded-full border border-white/15 bg-black/35 p-1">
            <button
              type="button"
              onClick={() => onToneChange("roast")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-colors cursor-pointer ${
                tone === "roast"
                  ? "bg-[#1ED760] text-[#05140A] font-bold"
                  : "text-white/70 hover:text-white"
              }`}
            >
              Witty Roast
            </button>
            <button
              type="button"
              onClick={() => onToneChange("hype")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-colors cursor-pointer ${
                tone === "hype"
                  ? "bg-pink-500 text-white font-bold"
                  : "text-white/70 hover:text-white"
              }`}
            >
              Executive Hype
            </button>
          </div>

          <button
            type="button"
            onClick={onRegenerate}
            disabled={isLoading}
            aria-label="Regenerate AI verdict"
            title="Regenerate verdict"
            className="h-8 w-8 rounded-full border border-white/15 bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin text-[#1ED760]" : ""}`} />
          </button>
        </div>

        {/* Editorial Quote Card */}
        <div className="rounded-2xl bg-white/[0.08] border border-white/15 p-6 sm:p-7 min-h-[160px] flex items-center justify-center relative backdrop-blur-sm">
          <Quote className="absolute top-4 left-4 h-5 w-5 text-[#1ED760]/40 rotate-180" />
          <Quote className="absolute bottom-4 right-4 h-5 w-5 text-pink-400/40" />

          {isLoading || !aiSummary ? (
            <div className="w-full max-w-xs space-y-2.5">
              <div className="h-2.5 bg-white/15 rounded-full w-full animate-pulse" />
              <div className="h-2.5 bg-white/15 rounded-full w-4/5 mx-auto animate-pulse" />
              <p className="text-[11px] font-mono text-white/65 pt-2">
                Composing your Spotify-style verdict...
              </p>
            </div>
          ) : (
            <p className="text-xl sm:text-2xl font-serif italic text-white leading-snug px-2">
              &ldquo;{aiSummary}&rdquo;
            </p>
          )}
        </div>
      </div>
    </SlideWrapper>
  )
}
