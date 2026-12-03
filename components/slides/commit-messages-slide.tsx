"use client"

import type { ReactNode } from "react"
import { AlertTriangle, CheckCircle2, GitCommitHorizontal, Quote } from "lucide-react"
import { SlideWrapper } from "@/components/slide-wrapper"
import { SLIDE_THEMES, type SlideTheme } from "@/lib/slide-themes"
import type { GitHubStats } from "@/lib/types"

interface CommitMessagesSlideProps {
  stats: GitHubStats
  theme?: SlideTheme
  progressHeader?: ReactNode
  nextAccent?: string
}

export function CommitMessagesSlide({
  stats,
  theme = SLIDE_THEMES[7],
  progressHeader,
  nextAccent,
}: CommitMessagesSlideProps) {
  const discipline = stats.commitDiscipline
  const topMessages = discipline.topMessages || []

  return (
    <SlideWrapper
      theme={theme}
      progressHeader={progressHeader}
      eyebrow="Commit Craft"
      eyebrowIcon={<GitCommitHorizontal className="h-3.5 w-3.5" />}
      chapter="08 · Discipline"
      teaser="Inside your commit craft."
      teaserSub={`${discipline.totalAnalyzed} commit messages scored`}
      nextAccent={nextAccent}
    >
      <div className="space-y-3 text-[#0B0C0E]">
        {/* Editorial Cream Grade & Score Header */}
        <div className="pop-tile-light rounded-2xl p-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl flex items-center justify-center shrink-0 shadow-md bg-[#0B0C0E] text-[#B8F527]">
              <span className="font-display text-2xl font-black">{discipline.grade}</span>
            </div>
            <div>
              <p className="text-[10px] font-mono uppercase tracking-widest text-[#0B0C0E]/70 font-semibold">
                Clarity Grade
              </p>
              <p className="font-display text-xl font-black text-[#0B0C0E] tabular-nums">
                {discipline.score}{" "}
                <span className="text-xs font-mono font-medium text-[#0B0C0E]/70">/ 100</span>
              </p>
            </div>
          </div>

          <div className="text-right space-y-0.5">
            <p className="text-xs font-mono font-black text-[#1A4BFF] tabular-nums">
              {discipline.conventionalRatio}% conventional
            </p>
            <p className="text-[10px] font-mono text-[#0B0C0E]/75 tabular-nums">
              avg {discipline.avgLength} chars · {discipline.totalAnalyzed} analyzed
            </p>
          </div>
        </div>

        {/* Notable Commit Quote */}
        {discipline.notableCommit && (
          <div className="rounded-2xl bg-[#0B0C0E] text-white p-3 relative shadow-lg">
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-[#B8F527] mb-1 font-semibold">
              <Quote className="h-3 w-3" />
              <span>Signature Commit</span>
            </div>
            <p className="font-mono text-xs text-white/95 leading-snug line-clamp-2 break-words">
              &ldquo;{discipline.notableCommit}&rdquo;
            </p>
          </div>
        )}

        {/* Top Commit Signatures */}
        <div className="space-y-1.5">
          <p className="text-[10px] font-mono uppercase tracking-widest text-[#0B0C0E]/70 font-semibold px-1">
            Most Repeated Messages
          </p>
          {topMessages.length > 0 ? (
            topMessages.slice(0, 3).map((item, idx) => (
              <div
                key={`${item.message}-${idx}`}
                className="pop-tile-light rounded-xl px-3 py-2 flex items-center justify-between gap-2.5"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {item.isVague ? (
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D] shrink-0" />
                  )}
                  <code className="text-xs font-mono text-[#0B0C0E] truncate font-semibold">
                    {item.message}
                  </code>
                </div>
                <span className="text-[11px] font-mono font-bold text-[#0B0C0E] bg-black/[0.08] px-2 py-0.5 rounded-md shrink-0 tabular-nums">
                  {item.count}×
                </span>
              </div>
            ))
          ) : (
            <div className="pop-tile-light rounded-xl p-3.5 text-center text-xs text-[#0B0C0E]/80 font-medium">
              Not enough public commit history in {stats.year} to rank repeated messages.
            </div>
          )}
        </div>
      </div>
    </SlideWrapper>
  )
}
