"use client"

import Image from "next/image"
import {
  Activity,
  ArrowUpRight,
  Award,
  Clock,
  Code2,
  Flame,
  GitCommitHorizontal,
  GitFork,
  GitMerge,
  GitPullRequest,
  Layers,
  Quote,
  RefreshCw,
  Sparkles,
  Star,
  Trophy,
} from "lucide-react"
import { ContributionHeatmap } from "@/components/contribution-heatmap"
import { PosterStudio } from "@/components/poster-studio"
import { StackIcon } from "@/components/stack-icon"
import { getLanguageColor } from "@/lib/github-analytics"
import { SLIDE_THEMES } from "@/lib/slide-themes"
import type { SummaryTone } from "@/components/slides/ai-summary-slide"
import type { GitHubStats, GitHubUser } from "@/lib/types"

interface OverviewDashboardProps {
  user: GitHubUser
  stats: GitHubStats
  aiSummary: string
  tone: SummaryTone
  isAiLoading: boolean
  onToneChange: (tone: SummaryTone) => void
  onRegenerateAi: () => void
  onOpenYoy?: () => void
}

const WEEKDAY_COLORS = [
  "#FFD400",
  "#FF9500",
  "#FFFFFF",
  "#B8F527",
  "#00D2FF",
  "#A855F7",
  "#39D353",
]

export function OverviewDashboard({
  user,
  stats,
  aiSummary,
  tone,
  isAiLoading,
  onToneChange,
  onRegenerateAi,
  onOpenYoy,
}: OverviewDashboardProps) {
  const maxMonth = Math.max(...stats.monthlyActivity.map((m) => m.contributions), 1)
  const maxHour = Math.max(...stats.hourlyActivity.map((h) => h.commits), 1)

  return (
    <div className="w-full max-w-6xl mx-auto px-4 pb-16 pt-4 space-y-5 animate-atelier-in">
      {/* Row 1: Cobalt Primary Hero + Signal Orange Verdict */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div
          className="lg:col-span-7 wrapped-stage-shadow rounded-[28px] p-6 sm:p-7 flex flex-col justify-between gap-6 relative overflow-hidden text-white"
          style={{
            background: SLIDE_THEMES[0].meshBackground,
            border: "1px solid rgba(255, 255, 255, 0.22)",
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 relative z-10">
            <div
              className="h-20 w-20 rounded-full p-[3px] shrink-0 shadow-lg"
              style={{ background: "linear-gradient(135deg, #FFD400 0%, #00D2FF 100%)" }}
            >
              <Image
                src={user.avatar_url}
                alt={user.login}
                width={80}
                height={80}
                className="h-full w-full rounded-full object-cover bg-[#0E1A4A]"
              />
            </div>
            <div className="space-y-1.5 min-w-0">
              <div className="inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] font-mono font-bold bg-[#FFD400] text-[#0B0C0E]">
                <Award className="h-3 w-3" />
                <span>
                  {stats.archetype.percentileLabel} · {stats.archetype.rankLabel}
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-white truncate">
                {user.name || user.login}
              </h1>
              <p className="text-xs font-mono text-[#FFD400] font-semibold">
                @{user.login} · {stats.year} Wrapped
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 relative z-10">
            <div className="pop-tile-dark rounded-2xl p-3.5">
              <p className="text-[10px] font-mono uppercase tracking-wider text-white/75">
                Contributions
              </p>
              <p className="font-display text-2xl font-black text-white tabular-nums mt-1">
                {stats.totalContributions.toLocaleString()}
              </p>
            </div>
            <div className="pop-tile-dark rounded-2xl p-3.5">
              <p className="text-[10px] font-mono uppercase tracking-wider text-white/75">
                Active Days
              </p>
              <p className="font-display text-2xl font-black text-white tabular-nums mt-1">
                {stats.activeDays}
              </p>
            </div>
            <div className="pop-tile-dark rounded-2xl p-3.5">
              <p className="text-[10px] font-mono uppercase tracking-wider text-white/75">
                Longest Streak
              </p>
              <p className="font-display text-2xl font-black text-[#FFD400] tabular-nums mt-1">
                {stats.longestStreak}d
              </p>
            </div>
            <div className="pop-tile-dark rounded-2xl p-3.5">
              <p className="text-[10px] font-mono uppercase tracking-wider text-white/75">
                Daily Pace
              </p>
              <p className="font-display text-2xl font-black text-[#B8F527] tabular-nums mt-1">
                {stats.dailyAverage}
              </p>
            </div>
          </div>
        </div>

        {/* Signal Orange AI Verdict Card */}
        <div
          className="lg:col-span-5 wrapped-stage-shadow rounded-[28px] p-6 sm:p-7 flex flex-col justify-between gap-4 text-white"
          style={{
            background: SLIDE_THEMES[8].meshBackground,
            border: "1px solid rgba(255, 255, 255, 0.22)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-[#FFD400] font-bold">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{stats.archetype.title}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="inline-flex rounded-full border border-white/25 bg-black/30 p-0.5">
                <button
                  type="button"
                  onClick={() => onToneChange("roast")}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-mono cursor-pointer ${
                    tone === "roast"
                      ? "bg-[#FFD400] text-[#0B0C0E] font-bold"
                      : "text-white/80 hover:text-white"
                  }`}
                >
                  Roast
                </button>
                <button
                  type="button"
                  onClick={() => onToneChange("hype")}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-mono cursor-pointer ${
                    tone === "hype"
                      ? "bg-white text-[#0B0C0E] font-bold"
                      : "text-white/80 hover:text-white"
                  }`}
                >
                  Hype
                </button>
              </div>
              <button
                type="button"
                onClick={onRegenerateAi}
                disabled={isAiLoading}
                aria-label="Regenerate verdict"
                className="h-7 w-7 rounded-full border border-white/25 bg-black/25 hover:bg-black/40 flex items-center justify-center text-white cursor-pointer"
              >
                <RefreshCw className={`h-3 w-3 ${isAiLoading ? "animate-spin text-[#FFD400]" : ""}`} />
              </button>
            </div>
          </div>

          <div className="pop-tile-dark rounded-2xl p-5 flex-1 flex items-center relative">
            <Quote className="absolute top-3 left-3 h-4 w-4 text-[#FFD400]/55 rotate-180" />
            {isAiLoading || !aiSummary ? (
              <div className="w-full space-y-2">
                <div className="h-2.5 bg-white/20 rounded-full w-full animate-pulse" />
                <div className="h-2.5 bg-white/20 rounded-full w-3/4 animate-pulse" />
              </div>
            ) : (
              <p className="text-lg sm:text-xl font-serif italic text-white leading-snug px-2">
                &ldquo;{aiSummary}&rdquo;
              </p>
            )}
          </div>

          <p className="text-xs text-white/85 leading-relaxed">{stats.archetype.subtitle}</p>
        </div>
      </div>

      {/* Row 2: Signal Vermilion Heatmap + Royal Violet Monthly/Circadian */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div
          className="lg:col-span-7 wrapped-stage-shadow rounded-[28px] p-6 space-y-5 text-white"
          style={{
            background: SLIDE_THEMES[2].meshBackground,
            border: "1px solid rgba(255, 255, 255, 0.22)",
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#FFD400] font-bold">
              <Flame className="h-4 w-4" />
              <span>Contribution Matrix &amp; Weekday Velocity</span>
            </div>
            <span className="text-xs font-mono text-white/85">
              Peak: <span className="text-[#FFD400] font-bold">{stats.mostActiveDay}</span>
            </span>
          </div>

          <div className="rounded-2xl p-4 bg-[#0D1117]/95 border border-white/25">
            <ContributionHeatmap
              days={stats.contributionCalendar}
              year={stats.year}
              variant="full"
              theme="solaris"
            />
          </div>

          <div className="space-y-2">
            <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-black/40">
              {stats.weekdayActivity.map((w, idx) => (
                <div
                  key={w.shortDay}
                  title={`${w.day}: ${w.percentage}%`}
                  className="h-full"
                  style={{
                    width: `${Math.max(w.percentage, w.contributions > 0 ? 2 : 0)}%`,
                    backgroundColor: WEEKDAY_COLORS[idx % WEEKDAY_COLORS.length],
                  }}
                />
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-mono">
              {stats.weekdayActivity.map((w, idx) => (
                <div key={w.shortDay}>
                  <span style={{ color: WEEKDAY_COLORS[idx % WEEKDAY_COLORS.length] }}>●</span>{" "}
                  <span className="text-white/85">{w.shortDay}</span>{" "}
                  <span className="text-white font-bold tabular-nums">{w.percentage}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          className="lg:col-span-5 wrapped-stage-shadow rounded-[28px] p-6 space-y-5 flex flex-col justify-between text-white"
          style={{
            background: SLIDE_THEMES[6].meshBackground,
            border: "1px solid rgba(255, 255, 255, 0.22)",
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#B8F527] font-bold">
              <Activity className="h-4 w-4" />
              <span>Monthly Output</span>
            </div>
            <span className="text-xs font-mono text-[#B8F527] font-bold">
              {stats.bestMonth.name} ({stats.bestMonth.contributions.toLocaleString()})
            </span>
          </div>

          <div className="h-28 flex items-end justify-between gap-1.5 pt-2">
            {stats.monthlyActivity.map((m) => {
              const isBest = m.month === stats.bestMonth.name && m.contributions > 0
              const pct =
                m.contributions > 0 ? Math.max(8, Math.round((m.contributions / maxMonth) * 100)) : 4
              return (
                <div
                  key={m.month}
                  title={`${m.month}: ${m.contributions.toLocaleString()}`}
                  className="flex-1 h-full flex flex-col items-center justify-end gap-1"
                >
                  <div className="w-full flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-md ${isBest ? "" : "bg-white/25"}`}
                      style={{
                        height: `${pct}%`,
                        background: isBest
                          ? "linear-gradient(180deg, #B8F527 0%, #39D353 100%)"
                          : undefined,
                      }}
                    />
                  </div>
                  <span className="text-[9px] font-mono text-white/80">
                    {m.shortMonth.slice(0, 1)}
                  </span>
                </div>
              )
            })}
          </div>

          <div className="pop-tile-dark rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-serif italic text-lg text-[#B8F527]">
                {stats.chronotype.label}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-white/85">
                <Clock className="h-3 w-3" />
                {stats.peakWindowLabel}
              </span>
            </div>
            <div className="h-14 flex items-end gap-1.5">
              {stats.hourlyActivity.map((h) => {
                const isPeak = h.commits > 0 && h.commits === maxHour
                const pct = h.commits > 0 ? Math.max(12, Math.round((h.commits / maxHour) * 100)) : 6
                return (
                  <div
                    key={h.hour}
                    title={`${h.hour}: ${h.commits} commits`}
                    className="flex-1 h-full flex flex-col items-center justify-end gap-1"
                  >
                    <div className="w-full flex-1 flex items-end">
                      <div
                        className={`w-full rounded-t-sm ${
                          isPeak ? "bg-[#B8F527]" : "bg-white/25"
                        }`}
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[9px] font-mono text-white/80">{h.hour}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Acid Lime Languages (Dark Ink) + Hyper Pink Stack + Electric Cyan Repos (Dark Ink) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
        <div
          className="lg:col-span-4 wrapped-stage-shadow rounded-[28px] p-6 space-y-4 text-[#0B0C0E]"
          style={{
            background: SLIDE_THEMES[3].meshBackground,
            border: "1.5px solid rgba(11, 12, 14, 0.16)",
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#0B0C0E] font-bold">
              <Code2 className="h-4 w-4 text-[#1A4BFF]" />
              <span>Languages</span>
            </div>
            <span className="text-[11px] font-mono font-bold bg-[#0B0C0E] text-[#B8F527] px-2 py-0.5 rounded-full">
              {stats.polyglotCount} total
            </span>
          </div>

          {stats.topLanguages.length > 0 && (
            <div className="h-3 w-full rounded-full overflow-hidden flex gap-0.5 bg-[#0B0C0E]/15 p-0.5">
              {stats.topLanguages.map((l) => (
                <div
                  key={l.name}
                  className="h-full"
                  style={{ width: `${Math.max(l.percentage, 3)}%`, backgroundColor: l.color }}
                />
              ))}
            </div>
          )}

          <div className="space-y-2.5">
            {stats.topLanguages.map((lang) => (
              <div
                key={lang.name}
                className="pop-tile-light rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs"
              >
                <span className="flex items-center gap-2 font-display text-[#0B0C0E] font-bold">
                  <span
                    className="h-2.5 w-2.5 rounded-full ring-1 ring-black/15"
                    style={{ backgroundColor: lang.color }}
                  />
                  {lang.name}
                </span>
                <span className="font-mono font-black text-[#0B0C0E] tabular-nums">
                  {lang.percentage < 1 ? "<1%" : `${lang.percentage}%`}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div
          className="lg:col-span-4 wrapped-stage-shadow rounded-[28px] p-6 space-y-4 text-white"
          style={{
            background: SLIDE_THEMES[4].meshBackground,
            border: "1px solid rgba(255, 255, 255, 0.22)",
          }}
        >
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#FFD400] font-bold">
            <Layers className="h-4 w-4" />
            <span>Ecosystem &amp; Impact</span>
          </div>

          <div className="pop-tile-dark rounded-2xl p-4 flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-xl bg-[#FFD400] text-[#0B0C0E] flex items-center justify-center shrink-0 shadow-md">
              <StackIcon iconKey={stats.detectedStack.iconKey} className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#FFD400] font-bold">
                {stats.detectedStack.category}
              </p>
              <p className="font-display text-base font-extrabold text-white truncate">
                {stats.detectedStack.name}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="pop-tile-dark rounded-xl p-3">
              <span className="text-[10px] font-mono text-white/80 flex items-center gap-1">
                <GitPullRequest className="h-3 w-3 text-[#FFD400]" /> PRs Opened
              </span>
              <p className="font-display text-lg font-black tabular-nums mt-0.5 text-white">
                {stats.pullRequestsOpened}
              </p>
            </div>
            <div className="pop-tile-dark rounded-xl p-3">
              <span className="text-[10px] font-mono text-white/80 flex items-center gap-1">
                <GitMerge className="h-3 w-3 text-[#B8F527]" /> PRs Merged
              </span>
              <p className="font-display text-lg font-black tabular-nums mt-0.5 text-white">
                {stats.pullRequestsMerged}
              </p>
            </div>
            <div className="pop-tile-dark rounded-xl p-3">
              <span className="text-[10px] font-mono text-white/80 flex items-center gap-1">
                <Star className="h-3 w-3 text-[#FFD400]" /> Stars
              </span>
              <p className="font-display text-lg font-black tabular-nums mt-0.5 text-white">
                {stats.starsReceived}
              </p>
            </div>
            <div className="pop-tile-dark rounded-xl p-3">
              <span className="text-[10px] font-mono text-white/80 flex items-center gap-1">
                <GitFork className="h-3 w-3 text-white/85" /> Forks
              </span>
              <p className="font-display text-lg font-black tabular-nums mt-0.5 text-white">
                {stats.forksReceived}
              </p>
            </div>
          </div>
        </div>

        <div
          className="md:col-span-2 lg:col-span-4 wrapped-stage-shadow rounded-[28px] p-6 space-y-4 text-[#0B0C0E]"
          style={{
            background: SLIDE_THEMES[5].meshBackground,
            border: "1.5px solid rgba(11, 12, 14, 0.16)",
          }}
        >
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#0B0C0E] font-bold">
            <Trophy className="h-4 w-4 text-[#1A4BFF]" />
            <span>Top Repositories</span>
          </div>

          <div className="space-y-2.5">
            {stats.topRepos.slice(0, 4).map((repo) => (
              <a
                key={repo.fullName}
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 pop-tile-light rounded-xl px-3.5 py-2.5 hover:border-[#1A4BFF] transition-colors group cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="font-display text-xs sm:text-sm font-bold text-[#0B0C0E] truncate group-hover:text-[#1A4BFF] transition-colors flex items-center gap-1">
                    {repo.name}
                    <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </p>
                  <p className="text-[10px] font-mono text-[#0B0C0E]/75 flex items-center gap-1.5">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: getLanguageColor(repo.language) }}
                    />
                    {repo.language}
                  </p>
                </div>
                <span className="text-xs font-mono font-black text-[#1A4BFF] inline-flex items-center gap-1 shrink-0 tabular-nums">
                  <Star className="h-3 w-3" />
                  {repo.stars}
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Row 4: Editorial Cream Commit Craft + Matte Ink Summary Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div
          className="lg:col-span-6 wrapped-stage-shadow rounded-[28px] p-6 space-y-4 text-[#0B0C0E]"
          style={{
            background: SLIDE_THEMES[7].meshBackground,
            border: "1.5px solid rgba(11, 12, 14, 0.14)",
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#1A4BFF] font-bold">
              <GitCommitHorizontal className="h-4 w-4" />
              <span>Commit Discipline</span>
            </div>
            <span className="text-xs font-mono font-bold bg-[#0B0C0E] text-[#B8F527] px-3 py-1 rounded-full">
              Grade {stats.commitDiscipline.grade} · {stats.commitDiscipline.score}/100
            </span>
          </div>

          {stats.commitDiscipline.notableCommit && (
            <div className="rounded-2xl bg-[#0B0C0E] text-white p-4 space-y-1 shadow-md">
              <p className="text-[10px] font-mono uppercase tracking-widest text-[#B8F527] font-semibold">
                Signature Commit
              </p>
              <p className="font-mono text-xs text-white/95 leading-relaxed break-words">
                &ldquo;{stats.commitDiscipline.notableCommit}&rdquo;
              </p>
            </div>
          )}

          <div className="space-y-2">
            {stats.commitDiscipline.topMessages.slice(0, 4).map((m, idx) => (
              <div
                key={`${m.message}-${idx}`}
                className="pop-tile-light rounded-xl px-3.5 py-2 flex items-center justify-between gap-2 text-xs font-mono"
              >
                <span className="truncate text-[#0B0C0E] font-semibold">{m.message}</span>
                <span className="text-[#0B0C0E] font-bold shrink-0">{m.count}×</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 liquid-glass rounded-[28px] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-widest text-[#B8F527] font-bold">
              Summary Card Studio
            </span>
            <span className="text-[11px] font-mono text-white/75">3× Retina PNG</span>
          </div>
          <PosterStudio user={user} stats={stats} onOpenYoy={onOpenYoy} />
        </div>
      </div>
    </div>
  )
}
