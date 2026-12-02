"use client"

import type { ReactNode } from "react"
import { ArrowUpRight, FolderGit2, GitFork, Star, Trophy } from "lucide-react"
import { SlideWrapper } from "@/components/slide-wrapper"
import { getLanguageColor } from "@/lib/github-analytics"
import { SLIDE_THEMES, type SlideTheme } from "@/lib/slide-themes"
import type { GitHubStats } from "@/lib/types"

interface TopReposSlideProps {
  stats: GitHubStats
  theme?: SlideTheme
  progressHeader?: ReactNode
}

export function TopReposSlide({
  stats,
  theme = SLIDE_THEMES[5],
  progressHeader,
}: TopReposSlideProps) {
  const repos = stats.topRepos || []
  const flagship = repos[0]
  const runnersUp = repos.slice(1, 4)

  return (
    <SlideWrapper
      theme={theme}
      progressHeader={progressHeader}
      eyebrow="Flagship Repositories"
      eyebrowIcon={<Trophy className="h-3.5 w-3.5" />}
      chapter="06 · Repositories"
    >
      <div className="space-y-4">
        {flagship ? (
          <a
            href={flagship.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-2xl bg-white/[0.1] border border-amber-300/35 hover:border-amber-300/70 p-5 transition-all group cursor-pointer backdrop-blur-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div
                className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest font-bold"
                style={{ color: theme.accent }}
              >
                <Trophy className="h-3.5 w-3.5" />
                <span>#1 Heavy Hitter</span>
              </div>
              <ArrowUpRight className="h-4 w-4 text-white/60 group-hover:text-amber-300 transition-colors" />
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-2 truncate group-hover:text-amber-200 transition-colors">
              {flagship.name}
            </h2>

            {flagship.description && (
              <p className="text-xs sm:text-sm text-white/75 mt-1.5 line-clamp-2 leading-relaxed">
                {flagship.description}
              </p>
            )}

            <div className="flex items-center gap-4 mt-4 text-xs font-mono text-white/75">
              <span className="inline-flex items-center gap-1.5 text-white">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: getLanguageColor(flagship.language) }}
                />
                {flagship.language}
              </span>
              <span className="inline-flex items-center gap-1 font-bold tabular-nums" style={{ color: theme.accent }}>
                <Star className="h-3.5 w-3.5" />
                {flagship.stars}
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <GitFork className="h-3.5 w-3.5" />
                {flagship.forks}
              </span>
            </div>
          </a>
        ) : (
          <div className="rounded-2xl bg-white/[0.08] border border-white/15 p-6 text-center text-sm text-white/75">
            <FolderGit2 className="h-6 w-6 mx-auto mb-2 text-white/60" />
            No public repositories found for {stats.year}.
          </div>
        )}

        {runnersUp.length > 0 && (
          <div className="space-y-2.5">
            {runnersUp.map((repo, idx) => (
              <a
                key={repo.fullName}
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 rounded-2xl bg-white/[0.07] border border-white/12 px-4 py-3 hover:border-amber-200/40 transition-colors group cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xs font-mono text-white/60 w-5 tabular-nums">
                    0{idx + 2}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate group-hover:text-amber-200 transition-colors">
                      {repo.name}
                    </p>
                    <p className="text-[11px] font-mono text-white/65 flex items-center gap-1.5">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: getLanguageColor(repo.language) }}
                      />
                      {repo.language}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono text-white/75 shrink-0 tabular-nums">
                  <span className="inline-flex items-center gap-1 font-bold" style={{ color: theme.accent }}>
                    <Star className="h-3 w-3" />
                    {repo.stars}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <GitFork className="h-3 w-3" />
                    {repo.forks}
                  </span>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </SlideWrapper>
  )
}
