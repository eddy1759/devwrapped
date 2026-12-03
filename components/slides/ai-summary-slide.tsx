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
  nextAccent?: string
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
  nextAccent,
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
      teaser="The verdict is in."
      teaserSub={`${stats.archetype.percentileLabel} · ${stats.archetype.rankLabel}`}
      nextAccent={nextAccent}
    >
      <div className="space-y-3.5 text-center">
        {/* Archetype Title */}
        <div className="space-y-1">
          <span className="inline-block text-[10px] font-mono uppercase tracking-[0.2em] font-bold text-emerald-300">
            {stats.archetype.percentileLabel} · {stats.archetype.rankLabel}
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-white">
            {stats.archetype.title}
          </h2>
          <p className="text-xs text-white/80 max-w-sm mx-auto leading-snug line-clamp-2">
            {stats.archetype.subtitle}
          </p>
        </div>

        {/* Tone Toggle */}
        <div className="flex items-center justify-center gap-2">
          <div className="inline-flex rounded-full border border-white/20 bg-black/30 p-0.5 backdrop-blur-md">
            <button
              type="button"
              onClick={() => onToneChange("roast")}
              className={`px-3 py-1 rounded-full text-[11px] font-mono transition-colors cursor-pointer ${
                tone === "roast"
                  ? "bg-emerald-400 text-[#041610] font-bold"
                  : "text-white/75 hover:text-white"
              }`}
            >
              Witty Roast
            </button>
            <button
              type="button"
              onClick={() => onToneChange("hype")}
              className={`px-3 py-1 rounded-full text-[11px] font-mono transition-colors cursor-pointer ${
                tone === "hype"
                  ? "bg-pink-500 text-white font-bold"
                  : "text-white/75 hover:text-white"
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
            className="h-7 w-7 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/85 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-3 w-3 ${isLoading ? "animate-spin text-emerald-300" : ""}`} />
          </button>
        </div>

        {/* Elevated Liquid Glass Quote Card */}
        <div className="liquid-tile rounded-2xl p-5 min-h-[128px] flex items-center justify-center relative">
          <Quote className="absolute top-3 left-3 h-4 w-4 text-emerald-300/45 rotate-180" />
          <Quote className="absolute bottom-3 right-3 h-4 w-4 text-pink-400/45" />

          {isLoading || !aiSummary ? (
            <div className="w-full max-w-xs space-y-2">
              <div className="h-2.5 bg-white/15 rounded-full w-full animate-pulse" />
              <div className="h-2.5 bg-white/15 rounded-full w-4/5 mx-auto animate-pulse" />
              <p className="text-[11px] font-mono text-white/70 pt-1">
                Composing your wrapped verdict...
              </p>
            </div>
          ) : (
            <p className="text-lg sm:text-xl font-serif italic text-white leading-snug px-2">
              &ldquo;{aiSummary}&rdquo;
            </p>
          )}
        </div>
      </div>
    </SlideWrapper>
  )
}
