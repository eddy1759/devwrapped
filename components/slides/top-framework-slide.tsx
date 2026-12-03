"use client"

import type { ReactNode } from "react"
import { GitMerge, GitPullRequest, Layers, MessageSquareCode, Star } from "lucide-react"
import { SlideWrapper } from "@/components/slide-wrapper"
import { StackIcon } from "@/components/stack-icon"
import { AnimatedNumber } from "@/components/animated-number"
import { SLIDE_THEMES, type SlideTheme } from "@/lib/slide-themes"
import type { GitHubStats } from "@/lib/types"

interface TopFrameworkSlideProps {
  stats: GitHubStats
  theme?: SlideTheme
  progressHeader?: ReactNode
  nextAccent?: string
}

export function TopFrameworkSlide({
  stats,
  theme = SLIDE_THEMES[4],
  progressHeader,
  nextAccent,
}: TopFrameworkSlideProps) {
  const stack = stats.detectedStack
  const mergeRate =
    stats.pullRequestsOpened > 0
      ? Math.min(100, Math.round((stats.pullRequestsMerged / stats.pullRequestsOpened) * 100))
      : 0

  return (
    <SlideWrapper
      theme={theme}
      progressHeader={progressHeader}
      eyebrow="Stack & Collaboration"
      eyebrowIcon={<Layers className="h-3.5 w-3.5" />}
      chapter="05 · Ecosystem"
      teaser="Your core engineering stack."
      teaserSub={`${stack.category} · PR & collaboration pulse`}
      nextAccent={nextAccent}
    >
      <div className="space-y-3.5 text-white">
        {/* Stack Hero */}
        <div className="pop-tile-dark rounded-2xl p-3.5 flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-xl flex items-center justify-center shrink-0 shadow-lg bg-[#FFD400] text-[#0B0C0E]">
            <StackIcon iconKey={stack.iconKey} className="h-6 w-6" />
          </div>
          <div className="space-y-0.5 min-w-0">
            <p className="text-[10px] font-mono uppercase tracking-[0.18em] font-bold text-[#FFD400]">
              {stack.category}
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-black tracking-tight text-white truncate">
              {stack.name}
            </h2>
            <p className="text-xs text-white/80">
              Across {stats.activeReposCount || stats.totalRepos} active repositories
            </p>
          </div>
        </div>

        {/* 2x2 Impact Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="pop-tile-dark rounded-xl p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-white/80 text-[10px] font-mono uppercase tracking-wider">
              <GitPullRequest className="h-3 w-3 text-[#FFD400]" />
              <span>PRs Opened</span>
            </div>
            <p className="font-display text-3xl font-black text-white tabular-nums">
              <AnimatedNumber value={stats.pullRequestsOpened} />
            </p>
          </div>

          <div className="pop-tile-dark rounded-xl p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-white/80 text-[10px] font-mono uppercase tracking-wider">
              <GitMerge className="h-3 w-3 text-[#B8F527]" />
              <span>PRs Merged</span>
            </div>
            <div className="flex items-baseline gap-2">
              <p className="font-display text-3xl font-black text-white tabular-nums">
                <AnimatedNumber value={stats.pullRequestsMerged} />
              </p>
              {stats.pullRequestsOpened > 0 && (
                <span className="text-xs font-mono font-bold text-[#B8F527]">{mergeRate}%</span>
              )}
            </div>
          </div>

          <div className="pop-tile-dark rounded-xl p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-white/80 text-[10px] font-mono uppercase tracking-wider">
              <MessageSquareCode className="h-3 w-3 text-[#00D2FF]" />
              <span>Reviews &amp; Issues</span>
            </div>
            <p className="font-display text-3xl font-black text-white tabular-nums">
              <AnimatedNumber value={stats.pullRequestReviews + stats.issuesCount} />
            </p>
          </div>

          <div className="pop-tile-dark rounded-xl p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-white/80 text-[10px] font-mono uppercase tracking-wider">
              <Star className="h-3 w-3 text-[#FFD400]" />
              <span>Stars Earned</span>
            </div>
            <p className="font-display text-3xl font-black text-white tabular-nums">
              <AnimatedNumber value={stats.starsReceived} />
            </p>
          </div>
        </div>
      </div>
    </SlideWrapper>
  )
}
