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
  nextAccent?: string
}

export function TopLanguageSlide({
  stats,
  theme = SLIDE_THEMES[3],
  progressHeader,
  nextAccent,
}: TopLanguageSlideProps) {
  const languages = stats.topLanguages || []
  const primaryLang = languages[0]
  const formatPct = (pct: number) => (pct < 1 ? "<1%" : `${pct}%`)

  return (
    <SlideWrapper
      theme={theme}
      progressHeader={progressHeader}
      eyebrow="Language Mastery"
      eyebrowIcon={<Code2 className="h-3.5 w-3.5" />}
      chapter="04 · Craft"
      teaser="Your signature languages."
      teaserSub={`${stats.polyglotCount} detected across source repos`}
      nextAccent={nextAccent}
    >
      <div className="flex flex-col justify-between space-y-3 text-[#0B0C0E]">
        {/* Dominant Language Hero */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono uppercase tracking-widest text-[#0B0C0E]/75 font-semibold">
              Primary Tongue
            </span>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full shadow bg-[#0B0C0E] text-[#B8F527]">
              <Sparkles className="h-3 w-3" />
              {stats.polyglotCount} {stats.polyglotCount === 1 ? "language" : "languages"}
            </span>
          </div>

          <div className="flex items-baseline gap-3 flex-wrap">
            <h2 className="font-display text-4xl sm:text-5xl font-black tracking-tight text-[#0B0C0E] leading-none">
              {primaryLang?.name || "Polyglot"}
            </h2>
            {primaryLang && (
              <span className="font-serif italic text-3xl sm:text-4xl tabular-nums text-[#1A4BFF] font-bold">
                {formatPct(primaryLang.percentage)}
              </span>
            )}
          </div>
        </div>

        {/* Segmented Proportion Ribbon */}
        {languages.length > 0 && (
          <div className="h-3 w-full rounded-full overflow-hidden flex gap-1 bg-[#0B0C0E]/15 p-0.5 border border-black/15">
            {languages.map((lang) => (
              <div
                key={lang.name}
                title={`${lang.name}: ${formatPct(lang.percentage)}`}
                className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-700"
                style={{
                  width: `${Math.max(lang.percentage, 3)}%`,
                  backgroundColor: lang.color,
                }}
              />
            ))}
          </div>
        )}

        {/* Pop Light Ranked Language Cards */}
        <div className="space-y-2">
          {languages.map((lang, i) => (
            <div key={lang.name} className="pop-tile-light rounded-xl p-2.5 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-[#0B0C0E]/60 w-5 tabular-nums font-bold">
                    0{i + 1}
                  </span>
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0 ring-2 ring-black/15"
                    style={{ backgroundColor: lang.color }}
                  />
                  <span className="font-display font-bold text-sm text-[#0B0C0E]">{lang.name}</span>
                </div>
                <span className="font-mono text-xs font-black text-[#0B0C0E] tabular-nums">
                  {formatPct(lang.percentage)}
                </span>
              </div>

              <div className="h-1.5 w-full rounded-full bg-[#0B0C0E]/12 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${Math.max(lang.percentage, 2)}%`,
                    backgroundColor: lang.color,
                  }}
                />
              </div>
            </div>
          ))}

          {languages.length === 0 && (
            <div className="pop-tile-light rounded-xl p-5 text-center text-xs text-[#0B0C0E]/80 font-medium">
              No repository language data available for {stats.year}.
            </div>
          )}
        </div>
      </div>
    </SlideWrapper>
  )
}
