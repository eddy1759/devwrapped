"use client"

import type { ReactNode } from "react"
import { Code2, Sparkles } from "lucide-react"
import { SlideWrapper } from "@/components/slide-wrapper"
import { SLIDE_THEMES, type SlideTheme } from "@/lib/slide-themes"
import type { GitHubStats } from "@/lib/types"

interface TopLanguageSlideProps {
  stats: GitHubStats
  theme?: SlideTheme
  progressHeader?: ReactNode
}

export function TopLanguageSlide({
  stats,
  theme = SLIDE_THEMES[3],
  progressHeader,
}: TopLanguageSlideProps) {
  const languages = stats.topLanguages || []
  const primaryLang = languages[0]

  return (
    <SlideWrapper
      theme={theme}
      progressHeader={progressHeader}
      eyebrow="Language Mastery"
      eyebrowIcon={<Code2 className="h-3.5 w-3.5" />}
      chapter="04 · Craft"
    >
      <div className="space-y-5">
        {/* Dominant Language Hero */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono uppercase tracking-widest text-white/70">
              Primary Tongue
            </span>
            <span
              className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full"
              style={{ backgroundColor: theme.accent, color: theme.accentText }}
            >
              <Sparkles className="h-3 w-3" />
              {stats.polyglotCount} {stats.polyglotCount === 1 ? "language" : "languages"}
            </span>
          </div>

          <div className="flex items-baseline gap-3">
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
              {primaryLang?.name || "Polyglot"}
            </h2>
            {primaryLang && (
              <span
                className="font-serif italic text-3xl sm:text-4xl tabular-nums"
                style={{ color: "#F9A8D4" }}
              >
                {primaryLang.percentage}%
              </span>
            )}
          </div>
        </div>

        {/* Segmented Proportion Ribbon */}
        {languages.length > 0 && (
          <div className="h-4 w-full rounded-full overflow-hidden flex gap-0.5 bg-black/30 p-0.5">
            {languages.map((lang) => (
              <div
                key={lang.name}
                title={`${lang.name}: ${lang.percentage}%`}
                className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-700"
                style={{
                  width: `${Math.max(lang.percentage, 3)}%`,
                  backgroundColor: lang.color,
                }}
              />
            ))}
          </div>
        )}

        {/* Ranked Language List */}
        <div className="space-y-2.5">
          {languages.map((lang, i) => (
            <div
              key={lang.name}
              className="rounded-2xl bg-white/[0.08] border border-white/15 p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-mono text-white/60 w-5 tabular-nums">
                    0{i + 1}
                  </span>
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: lang.color }}
                  />
                  <span className="font-semibold text-white">{lang.name}</span>
                </div>
                <span className="font-mono text-xs font-bold text-white tabular-nums">
                  {lang.percentage}%
                </span>
              </div>

              <div className="h-1.5 w-full rounded-full bg-black/30 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${lang.percentage}%`,
                    backgroundColor: lang.color,
                  }}
                />
              </div>
            </div>
          ))}

          {languages.length === 0 && (
            <div className="rounded-2xl bg-white/[0.08] border border-white/15 p-6 text-center text-sm text-white/75">
              No repository language data available for {stats.year}.
            </div>
          )}
        </div>
      </div>
    </SlideWrapper>
  )
}
