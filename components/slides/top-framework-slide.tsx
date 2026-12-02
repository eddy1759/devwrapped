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
}

export function TopFrameworkSlide({
  stats,
  theme = SLIDE_THEMES[4],
  progressHeader,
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
    >
      <div className="space-y-6">
        {/* Stack Hero */}
        <div className="rounded-2xl bg-white/[0.09] border border-white/15 p-5 flex items-center gap-4 backdrop-blur-sm">
          <div
            className="h-16 w-16 rounded-2xl flex items-center justify-center shrink-0 shadow-lg"
            style={{
              backgroundColor: "rgba(34, 211, 238, 0.16)",
              border: "1px solid rgba(34, 211, 238, 0.45)",
              color: theme.accent,
            }}
          >
            <StackIcon iconKey={stack.iconKey} className="h-8 w-8" />
          </div>
          <div className="space-y-1 min-w-0">
            <p className="text-[11px] font-mono uppercase tracking-[0.18em] font-semibold" style={{ color: theme.accent }}>
              {stack.category}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white truncate">
              {stack.name}
            </h2>
            <p className="text-xs text-white/70">
              Across {stats.activeReposCount || stats.totalRepos} repositories
            </p>
          </div>
        </div>

        {/* 2x2 Impact Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/[0.08] border border-white/15 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-white/70 text-[11px] font-mono uppercase tracking-wider">
              <GitPullRequest className="h-3.5 w-3.5" style={{ color: theme.accent }} />
              <span>PRs Opened</span>
            </div>
            <p className="text-3xl font-extrabold text-white tabular-nums">
              <AnimatedNumber value={stats.pullRequestsOpened} />
            </p>
          </div>

          <div className="rounded-2xl bg-white/[0.08] border border-white/15 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-white/70 text-[11px] font-mono uppercase tracking-wider">
              <GitMerge className="h-3.5 w-3.5 text-emerald-300" />
              <span>PRs Merged</span>
            </div>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-extrabold text-white tabular-nums">
                <AnimatedNumber value={stats.pullRequestsMerged} />
              </p>
              {stats.pullRequestsOpened > 0 && (
                <span className="text-xs font-mono font-bold text-emerald-300">{mergeRate}%</span>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-white/[0.08] border border-white/15 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-white/70 text-[11px] font-mono uppercase tracking-wider">
              <MessageSquareCode className="h-3.5 w-3.5 text-purple-300" />
              <span>Reviews &amp; Issues</span>
            </div>
            <p className="text-3xl font-extrabold text-white tabular-nums">
              <AnimatedNumber value={stats.pullRequestReviews + stats.issuesCount} />
            </p>
          </div>

          <div className="rounded-2xl bg-white/[0.08] border border-white/15 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-white/70 text-[11px] font-mono uppercase tracking-wider">
              <Star className="h-3.5 w-3.5 text-amber-300" />
              <span>Stars Earned</span>
            </div>
            <p className="text-3xl font-extrabold text-white tabular-nums">
              <AnimatedNumber value={stats.starsReceived} />
            </p>
          </div>
        </div>
      </div>
    </SlideWrapper>
  )
}
