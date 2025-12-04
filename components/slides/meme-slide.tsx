"use client"

import { SlideWrapper } from "@/components/slide-wrapper"
import { Trophy, Star, GitFork } from "lucide-react"
import type { GitHubUser, GitHubStats } from "@/lib/types"

interface MemeSlideProps {
  user?: GitHubUser
  stats?: GitHubStats
}

export function MemeSlide({ stats }: MemeSlideProps) {
  const topRepos = stats?.topRepos || []
  const winner = topRepos[0]
  const runnersUp = topRepos.slice(1, 4)

  return (
    <SlideWrapper className="text-center">
      <div className="h-full flex flex-col items-center justify-center space-y-8 w-full max-w-md">
        
        <div className="flex items-center gap-2 text-yellow-500 bg-yellow-500/10 px-4 py-1.5 rounded-full">
          <Trophy className="h-4 w-4" />
          <span className="text-xs font-mono uppercase tracking-widest font-bold">The Heavy Hitters</span>
        </div>

        {/* The Winner */}
        {winner && (
            <div className="relative w-full">
                <div className="absolute -inset-1 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-2xl blur-lg"></div>
                <div className="relative bg-secondary/40 border border-yellow-500/30 p-6 rounded-2xl space-y-2">
                    <div className="flex justify-center mb-2">
                        <Trophy className="h-10 w-10 text-yellow-400 fill-yellow-400/20" />
                    </div>
                    <h2 className="text-2xl font-bold text-foreground truncate">{winner.name}</h2>
                    <div className="flex justify-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1"><Star className="h-4 w-4 text-yellow-500" /> {winner.stars}</span>
                        <span className="font-mono text-primary">{winner.language}</span>
                    </div>
                </div>
            </div>
        )}

        {/* Runners Up */}
        <div className="w-full space-y-3">
          {runnersUp.map((repo, i) => (
            <div key={repo.name} className="flex justify-between items-center bg-secondary/30 p-3 rounded-xl border border-border/50">
              <div className="flex items-center gap-3 overflow-hidden">
                <span className="text-xs font-bold text-muted-foreground w-4">#{i + 2}</span>
                <span className="text-sm font-medium truncate">{repo.name}</span>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="text-muted-foreground">{repo.language}</span>
                <span className="flex items-center gap-1 text-yellow-500 font-medium">
                    <Star className="h-3 w-3" /> {repo.stars}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-4 text-xs text-muted-foreground pt-4">
            <div className="flex items-center gap-1">
                <GitFork className="h-3 w-3" /> {stats?.pullRequestsMerged || 0} PRs Merged
            </div>
        </div>
      </div>
    </SlideWrapper>
  )
}