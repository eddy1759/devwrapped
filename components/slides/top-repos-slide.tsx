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
      <div className="space-y-2.5 text-[#0B0C0E]">
        {flagship ? (
          <a
            href={flagship.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block pop-tile-light rounded-2xl p-3.5 border-2 border-[#0B0C0E]/20 hover:border-[#1A4BFF] transition-all group cursor-pointer"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest font-bold bg-[#0B0C0E] text-[#FFD400] px-2.5 py-0.5 rounded-full">
                <Trophy className="h-3 w-3" />
                <span>#1 Heavy Hitter</span>
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#0B0C0E]/70 group-hover:text-[#1A4BFF] transition-colors" />
            </div>

            <h2 className="font-display text-xl sm:text-2xl font-black text-[#0B0C0E] mt-1.5 truncate group-hover:text-[#1A4BFF] transition-colors">
              {flagship.name}
            </h2>

            {flagship.description && (
              <p className="text-xs text-[#0B0C0E]/80 mt-1 line-clamp-2 leading-snug font-medium">
                {flagship.description}
              </p>
            )}

            <div className="flex items-center gap-4 mt-2.5 text-[11px] font-mono text-[#0B0C0E]/80">
              <span className="inline-flex items-center gap-1.5 text-[#0B0C0E] font-semibold">
                <span
                  className="h-2 w-2 rounded-full ring-1 ring-black/20"
                  style={{ backgroundColor: getLanguageColor(flagship.language) }}
                />
                {flagship.language}
              </span>
              <span className="inline-flex items-center gap-1 font-black text-[#1A4BFF] tabular-nums">
                <Star className="h-3 w-3" />
                {flagship.stars}
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums font-semibold">
                <GitFork className="h-3 w-3" />
                {flagship.forks}
              </span>
            </div>
          </a>
        ) : (
          <div className="pop-tile-light rounded-2xl p-5 text-center text-sm text-[#0B0C0E]/80 font-medium">
            <FolderGit2 className="h-5 w-5 mx-auto mb-2 text-[#0B0C0E]/60" />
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
                className="flex items-center justify-between gap-3 pop-tile-light rounded-xl px-3 py-2 hover:border-[#1A4BFF] transition-colors group cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-[11px] font-mono text-[#0B0C0E]/60 w-5 tabular-nums font-bold">
                    0{idx + 2}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-[#0B0C0E] truncate group-hover:text-[#1A4BFF] transition-colors">
                      {repo.name}
                    </p>
                    <p className="text-[10px] font-mono text-[#0B0C0E]/75 flex items-center gap-1.5">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: getLanguageColor(repo.language) }}
                      />
                      {repo.language}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 text-[11px] font-mono text-[#0B0C0E]/80 shrink-0 tabular-nums">
                  <span className="inline-flex items-center gap-1 font-black text-[#1A4BFF]">
                    <Star className="h-3 w-3" />
                    {repo.stars}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold">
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
