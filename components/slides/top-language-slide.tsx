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
      <div className="flex flex-col justify-between space-y-3">
        {/* Dominant Language Hero */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono uppercase tracking-widest text-white/75">
              Primary Tongue
            </span>
            <span
              className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full shadow"
              style={{
                background: "linear-gradient(90deg, #F472B6 0%, #A855F7 100%)",
                color: "#FFFFFF",
              }}
            >
              <Sparkles className="h-3 w-3" />
              {stats.polyglotCount} {stats.polyglotCount === 1 ? "language" : "languages"}
            </span>
          </div>

          <div className="flex items-baseline gap-3 flex-wrap">
            <h2 className="font-display text-4xl sm:text-5xl font-black tracking-tight text-white leading-none">
              {primaryLang?.name || "Polyglot"}
            </h2>
            {primaryLang && (
              <span className="font-serif italic text-3xl sm:text-4xl tabular-nums text-pink-200">
                {formatPct(primaryLang.percentage)}
              </span>
            )}
          </div>
        </div>

        {/* Glowing Segmented Proportion Ribbon */}
        {languages.length > 0 && (
          <div className="h-3 w-full rounded-full overflow-hidden flex gap-1 bg-black/35 p-0.5 border border-white/15">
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

        {/* Liquid Glass Ranked Language Cards */}
        <div className="space-y-2">
          {languages.map((lang, i) => (
            <div key={lang.name} className="liquid-tile rounded-xl p-2.5 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-white/60 w-5 tabular-nums">
                    0{i + 1}
                  </span>
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0 ring-2 ring-white/20"
                    style={{ backgroundColor: lang.color }}
                  />
                  <span className="font-display font-bold text-sm text-white">{lang.name}</span>
                </div>
                <span className="font-mono text-xs font-bold text-white tabular-nums">
                  {formatPct(lang.percentage)}
                </span>
              </div>

              <div className="h-1.5 w-full rounded-full bg-black/35 overflow-hidden">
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
            <div className="liquid-tile rounded-xl p-5 text-center text-xs text-white/75">
              No repository language data available for {stats.year}.
            </div>
          )}
        </div>
      </div>
    </SlideWrapper>
  )
}
