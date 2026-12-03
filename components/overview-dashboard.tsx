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
  "#FBBF24",
  "#FB923C",
  "#F43F5E",
  "#EC4899",
  "#A855F7",
  "#6366F1",
  "#38BDF8",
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
      {/* Row 1: Electric Aurora Hero + Liquid Hologram AI Verdict */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div
          className="lg:col-span-7 wrapped-stage-shadow rounded-[28px] p-6 sm:p-7 flex flex-col justify-between gap-6 relative overflow-hidden"
          style={{
            background: SLIDE_THEMES[0].meshBackground,
            border: "1px solid rgba(255, 255, 255, 0.18)",
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 relative z-10">
            <div
              className="h-20 w-20 rounded-full p-[3px] shrink-0"
              style={{ background: "linear-gradient(135deg, #34D399 0%, #22D3EE 50%, #A855F7 100%)" }}
            >
              <Image
                src={user.avatar_url}
                alt={user.login}
                width={80}
                height={80}
                className="h-full w-full rounded-full object-cover bg-[#070B1E]"
              />
            </div>
            <div className="space-y-1.5 min-w-0">
              <div
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] font-mono font-bold"
                style={{
                  background: "linear-gradient(90deg, #34D399 0%, #22D3EE 100%)",
                  color: "#041610",
                }}
              >
                <Award className="h-3 w-3" />
                <span>
                  {stats.archetype.percentileLabel} · {stats.archetype.rankLabel}
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-white truncate">
                {user.name || user.login}
              </h1>
              <p className="text-xs font-mono text-emerald-300">
                @{user.login} · {stats.year} Wrapped
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 relative z-10">
            <div className="liquid-tile rounded-2xl p-3.5">
              <p className="text-[10px] font-mono uppercase tracking-wider text-white/70">
                Contributions
              </p>
              <p className="font-display text-2xl font-black text-white tabular-nums mt-1">
                {stats.totalContributions.toLocaleString()}
              </p>
            </div>
            <div className="liquid-tile rounded-2xl p-3.5">
              <p className="text-[10px] font-mono uppercase tracking-wider text-white/70">
                Active Days
              </p>
              <p className="font-display text-2xl font-black text-white tabular-nums mt-1">
                {stats.activeDays}
              </p>
            </div>
            <div className="liquid-tile rounded-2xl p-3.5">
              <p className="text-[10px] font-mono uppercase tracking-wider text-white/70">
                Longest Streak
              </p>
              <p className="font-display text-2xl font-black text-orange-300 tabular-nums mt-1">
                {stats.longestStreak}d
              </p>
            </div>
            <div className="liquid-tile rounded-2xl p-3.5">
              <p className="text-[10px] font-mono uppercase tracking-wider text-white/70">
                Daily Pace
              </p>
              <p className="font-display text-2xl font-black text-emerald-300 tabular-nums mt-1">
                {stats.dailyAverage}
              </p>
            </div>
          </div>
        </div>

        {/* Liquid Hologram AI Verdict Card */}
        <div
          className="lg:col-span-5 wrapped-stage-shadow rounded-[28px] p-6 sm:p-7 flex flex-col justify-between gap-4"
          style={{
            background: SLIDE_THEMES[8].meshBackground,
            border: "1px solid rgba(255, 255, 255, 0.18)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-emerald-300 font-semibold">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{stats.archetype.title}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="inline-flex rounded-full border border-white/20 bg-black/30 p-0.5">
                <button
                  type="button"
                  onClick={() => onToneChange("roast")}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-mono cursor-pointer ${
                    tone === "roast"
                      ? "bg-emerald-400 text-[#041610] font-bold"
                      : "text-white/75 hover:text-white"
                  }`}
                >
                  Roast
                </button>
                <button
                  type="button"
                  onClick={() => onToneChange("hype")}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-mono cursor-pointer ${
                    tone === "hype"
                      ? "bg-pink-500 text-white font-bold"
                      : "text-white/75 hover:text-white"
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
                className="h-7 w-7 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/85 hover:text-white cursor-pointer"
              >
                <RefreshCw className={`h-3 w-3 ${isAiLoading ? "animate-spin text-emerald-300" : ""}`} />
              </button>
            </div>
          </div>

          <div className="liquid-tile rounded-2xl p-5 flex-1 flex items-center relative">
            <Quote className="absolute top-3 left-3 h-4 w-4 text-emerald-300/40 rotate-180" />
            {isAiLoading || !aiSummary ? (
              <div className="w-full space-y-2">
                <div className="h-2.5 bg-white/15 rounded-full w-full animate-pulse" />
                <div className="h-2.5 bg-white/15 rounded-full w-3/4 animate-pulse" />
              </div>
            ) : (
              <p className="text-lg sm:text-xl font-serif italic text-white leading-snug px-2">
                &ldquo;{aiSummary}&rdquo;
              </p>
            )}
          </div>

          <p className="text-xs text-white/80 leading-relaxed">{stats.archetype.subtitle}</p>
        </div>
      </div>

      {/* Row 2: Solar Horizon Heatmap + Northern Lights Monthly/Circadian */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div
          className="lg:col-span-7 wrapped-stage-shadow rounded-[28px] p-6 space-y-5"
          style={{
            background: SLIDE_THEMES[2].meshBackground,
            border: "1px solid rgba(255, 255, 255, 0.18)",
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-orange-300 font-semibold">
              <Flame className="h-4 w-4" />
              <span>Contribution Matrix &amp; Weekday Velocity</span>
            </div>
            <span className="text-xs font-mono text-white/80">
              Peak: <span className="text-white font-bold">{stats.mostActiveDay}</span>
            </span>
          </div>

          <div className="rounded-2xl p-4 bg-[#0D1117]/80 border border-white/15 backdrop-blur-md">
            <ContributionHeatmap
              days={stats.contributionCalendar}
              year={stats.year}
              variant="full"
              theme="solaris"
            />
          </div>

          <div className="space-y-2">
            <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-black/35">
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
                <div key={w.shortDay} className="text-white/80">
                  <span
                    className="inline-block h-1.5 w-1.5 rounded-full mr-1"
                    style={{ backgroundColor: WEEKDAY_COLORS[idx % WEEKDAY_COLORS.length] }}
                  />
                  {w.shortDay} {w.percentage}%
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          className="lg:col-span-5 wrapped-stage-shadow rounded-[28px] p-6 flex flex-col justify-between gap-4"
          style={{
            background: SLIDE_THEMES[6].meshBackground,
            border: "1px solid rgba(255, 255, 255, 0.18)",
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-teal-300 font-semibold">
              <Activity className="h-4 w-4" />
              <span>Monthly Output</span>
            </div>
            <span className="text-xs font-mono text-white">
              Best: <span className="text-teal-300 font-bold">{stats.bestMonth.name}</span>
            </span>
          </div>

          <div className="liquid-tile rounded-2xl p-4 h-44 flex items-end justify-between gap-1.5">
            {stats.monthlyActivity.map((m) => {
              const isBest = m.month === stats.bestMonth.name && m.contributions > 0
              const pct =
                m.contributions > 0 ? Math.max(8, Math.round((m.contributions / maxMonth) * 100)) : 4
              return (
                <div
                  key={m.month}
                  title={`${m.month}: ${m.contributions.toLocaleString()} contributions`}
                  className="flex-1 h-full flex flex-col items-center justify-end gap-1.5"
                >
                  <div className="w-full flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-md ${
                        isBest ? "" : "bg-white/25 hover:bg-teal-300 transition-colors"
                      }`}
                      style={{
                        height: `${pct}%`,
                        background: isBest
                          ? "linear-gradient(180deg, #2DD4BF 0%, #3B82F6 100%)"
                          : undefined,
                      }}
                    />
                  </div>
                  <span className="text-[9px] font-mono text-white/75">
                    {m.shortMonth.slice(0, 1)}
                  </span>
                </div>
              )
            })}
          </div>

          <div className="liquid-tile rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-serif italic text-lg text-teal-200">
                {stats.chronotype.label}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-white/80">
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
                          isPeak ? "bg-teal-300" : "bg-white/20"
                        }`}
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[9px] font-mono text-white/75">{h.hour}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Prism Magenta Languages + Cyber Iris Stack + Sunset Gold Top Repos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
        <div
          className="lg:col-span-4 wrapped-stage-shadow rounded-[28px] p-6 space-y-4"
          style={{
            background: SLIDE_THEMES[3].meshBackground,
            border: "1px solid rgba(255, 255, 255, 0.18)",
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-pink-200 font-semibold">
              <Code2 className="h-4 w-4" />
              <span>Languages</span>
            </div>
            <span className="text-[11px] font-mono text-white/75">{stats.polyglotCount} total</span>
          </div>

          {stats.topLanguages.length > 0 && (
            <div className="h-3 w-full rounded-full overflow-hidden flex gap-0.5 bg-black/35 p-0.5">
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
              <div key={lang.name} className="liquid-tile rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-display text-white font-bold">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: lang.color }}
                  />
                  {lang.name}
                </span>
                <span className="font-mono font-bold text-white tabular-nums">
                  {lang.percentage < 1 ? "<1%" : `${lang.percentage}%`}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div
          className="lg:col-span-4 wrapped-stage-shadow rounded-[28px] p-6 space-y-4"
          style={{
            background: SLIDE_THEMES[4].meshBackground,
            border: "1px solid rgba(255, 255, 255, 0.18)",
          }}
        >
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-cyan-300 font-semibold">
            <Layers className="h-4 w-4" />
            <span>Ecosystem &amp; Impact</span>
          </div>

          <div className="liquid-tile rounded-2xl p-4 flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-xl bg-cyan-400/15 border border-cyan-300/35 flex items-center justify-center text-cyan-300 shrink-0">
              <StackIcon iconKey={stats.detectedStack.iconKey} className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-mono uppercase tracking-wider text-cyan-300 font-semibold">
                {stats.detectedStack.category}
              </p>
              <p className="font-display text-base font-extrabold text-white truncate">
                {stats.detectedStack.name}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="liquid-tile rounded-xl p-3">
              <span className="text-[10px] font-mono text-white/70 flex items-center gap-1">
                <GitPullRequest className="h-3 w-3 text-cyan-300" /> PRs Opened
              </span>
              <p className="font-display text-lg font-black tabular-nums mt-0.5 text-white">
                {stats.pullRequestsOpened}
              </p>
            </div>
            <div className="liquid-tile rounded-xl p-3">
              <span className="text-[10px] font-mono text-white/70 flex items-center gap-1">
                <GitMerge className="h-3 w-3 text-emerald-300" /> PRs Merged
              </span>
              <p className="font-display text-lg font-black tabular-nums mt-0.5 text-white">
                {stats.pullRequestsMerged}
              </p>
            </div>
            <div className="liquid-tile rounded-xl p-3">
              <span className="text-[10px] font-mono text-white/70 flex items-center gap-1">
                <Star className="h-3 w-3 text-amber-300" /> Stars
              </span>
              <p className="font-display text-lg font-black tabular-nums mt-0.5 text-white">
                {stats.starsReceived}
              </p>
            </div>
            <div className="liquid-tile rounded-xl p-3">
              <span className="text-[10px] font-mono text-white/70 flex items-center gap-1">
                <GitFork className="h-3 w-3 text-white/75" /> Forks
              </span>
              <p className="font-display text-lg font-black tabular-nums mt-0.5 text-white">
                {stats.forksReceived}
              </p>
            </div>
          </div>
        </div>

        <div
          className="md:col-span-2 lg:col-span-4 wrapped-stage-shadow rounded-[28px] p-6 space-y-4"
          style={{
            background: SLIDE_THEMES[5].meshBackground,
            border: "1px solid rgba(255, 255, 255, 0.18)",
          }}
        >
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-amber-300 font-semibold">
            <Trophy className="h-4 w-4" />
            <span>Top Repositories</span>
          </div>

          <div className="space-y-2.5">
            {stats.topRepos.slice(0, 4).map((repo) => (
              <a
                key={repo.fullName}
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 liquid-tile rounded-xl px-3.5 py-2.5 hover:border-amber-200/50 transition-colors group cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="font-display text-xs sm:text-sm font-bold text-white truncate group-hover:text-amber-200 transition-colors flex items-center gap-1">
                    {repo.name}
                    <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </p>
                  <p className="text-[10px] font-mono text-white/70 flex items-center gap-1.5">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: getLanguageColor(repo.language) }}
                    />
                    {repo.language}
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-amber-300 inline-flex items-center gap-1 shrink-0 tabular-nums">
                  <Star className="h-3 w-3" />
                  {repo.stars}
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Row 4: Gallery Light Commit Craft + OLED Atelier Summary Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div
          className="lg:col-span-6 wrapped-stage-shadow rounded-[28px] p-6 space-y-4 text-[#09090B]"
          style={{
            background: SLIDE_THEMES[7].meshBackground,
            border: "1px solid rgba(9, 9, 11, 0.12)",
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#15803D] font-bold">
              <GitCommitHorizontal className="h-4 w-4" />
              <span>Commit Discipline</span>
            </div>
            <span className="text-xs font-mono font-bold bg-[#09090B] text-[#34D399] px-3 py-1 rounded-full">
              Grade {stats.commitDiscipline.grade} · {stats.commitDiscipline.score}/100
            </span>
          </div>

          {stats.commitDiscipline.notableCommit && (
            <div className="rounded-2xl bg-[#09090B] text-white p-4 space-y-1 shadow-md">
              <p className="text-[10px] font-mono uppercase tracking-widest text-[#34D399] font-semibold">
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
                className="rounded-xl bg-white/65 border border-black/10 px-3.5 py-2 flex items-center justify-between gap-2 text-xs font-mono"
              >
                <span className="truncate text-[#09090B] font-semibold">{m.message}</span>
                <span className="text-zinc-700 font-bold shrink-0">{m.count}×</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 liquid-glass rounded-[28px] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-300 font-semibold">
              Summary Card Studio
            </span>
            <span className="text-[11px] font-mono text-white/70">3× Retina PNG</span>
          </div>
          <PosterStudio user={user} stats={stats} onOpenYoy={onOpenYoy} />
        </div>
      </div>
    </div>
  )
}
