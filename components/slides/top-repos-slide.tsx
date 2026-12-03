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
  nextAccent?: string
}

export function TopReposSlide({
  stats,
  theme = SLIDE_THEMES[5],
  progressHeader,
  nextAccent,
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
      teaser="Your flagship builds."
      teaserSub={flagship ? `Spotlighting ${flagship.name}` : `Your ${stats.year} source lineup`}
      nextAccent={nextAccent}
    >
      <div className="space-y-2.5">
        {flagship ? (
          <a
            href={flagship.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block liquid-tile rounded-2xl p-3.5 border border-amber-300/35 hover:border-amber-200/70 transition-all group cursor-pointer"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest font-bold text-amber-300">
                <Trophy className="h-3 w-3" />
                <span>#1 Heavy Hitter</span>
              </div>
              <ArrowUpRight className="h-4 w-4 text-white/65 group-hover:text-amber-200 transition-colors" />
            </div>

            <h2 className="font-display text-xl sm:text-2xl font-black text-white mt-1 truncate group-hover:text-amber-200 transition-colors">
              {flagship.name}
            </h2>

            {flagship.description && (
              <p className="text-xs text-white/80 mt-1 line-clamp-2 leading-snug">
                {flagship.description}
              </p>
            )}

            <div className="flex items-center gap-4 mt-2.5 text-[11px] font-mono text-white/80">
              <span className="inline-flex items-center gap-1.5 text-white">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: getLanguageColor(flagship.language) }}
                />
                {flagship.language}
              </span>
              <span className="inline-flex items-center gap-1 font-bold text-amber-300 tabular-nums">
                <Star className="h-3 w-3" />
                {flagship.stars}
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <GitFork className="h-3 w-3" />
                {flagship.forks}
              </span>
            </div>
          </a>
        ) : (
          <div className="liquid-tile rounded-2xl p-5 text-center text-sm text-white/75">
            <FolderGit2 className="h-5 w-5 mx-auto mb-2 text-white/60" />
            No public repositories found for {stats.year}.
          </div>
        )}

        {runnersUp.length > 0 && (
          <div className="space-y-2">
            {runnersUp.map((repo, idx) => (
              <a
                key={repo.fullName}
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 liquid-tile rounded-xl px-3 py-2 hover:border-amber-200/45 transition-colors group cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-[11px] font-mono text-white/60 w-5 tabular-nums">
                    0{idx + 2}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-white truncate group-hover:text-amber-200 transition-colors">
                      {repo.name}
                    </p>
                    <p className="text-[10px] font-mono text-white/70 flex items-center gap-1.5">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: getLanguageColor(repo.language) }}
                      />
                      {repo.language}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 text-[11px] font-mono text-white/80 shrink-0 tabular-nums">
                  <span className="inline-flex items-center gap-1 font-bold text-amber-300">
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
