"use client"

import { SlideWrapper } from "@/components/slide-wrapper"
import { Code2, GitCommit, GitFork, Trash2, TrendingUp } from "lucide-react"
import type { GitHubUser, GitHubStats } from "@/lib/types"

interface LinesOfCodeSlideProps {
  user?: GitHubUser
  stats?: GitHubStats
}

export function LinesOfCodeSlide({ stats }: LinesOfCodeSlideProps) {
  const linesAdded = stats?.totalLinesAdded || 0
  const linesDeleted = stats?.totalLinesDeleted || 0
  const commits = stats?.totalCommits || 0
  const repos = stats?.totalRepos || 0

  // Net lines (Code that stuck)
  const netLines = linesAdded - linesDeleted

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
    if (num >= 1000) return `${(num / 1000).toFixed(1)}k`
    return num.toString()
  }

  return (
    <SlideWrapper className="text-center">
      <div className="h-full flex flex-col items-center justify-center space-y-8">
        
        {/* Header */}
        <div className="flex items-center gap-2 text-primary/80 bg-primary/10 px-4 py-1.5 rounded-full">
          <Code2 className="h-4 w-4" />
          <span className="text-xs font-mono uppercase tracking-widest font-bold">Productivity</span>
        </div>

        {/* Main Stat - Huge & Gradient */}
        <div className="space-y-2 animate-in zoom-in duration-500">
          <h2 className="text-7xl md:text-8xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-foreground to-foreground/50">
            {formatNumber(linesAdded)}
          </h2>
          <p className="text-lg text-muted-foreground font-medium">lines of code written</p>
        </div>

        {/* Detailed Grid */}
        <div className="grid grid-cols-3 gap-4 w-full max-w-sm pt-4">
          <div className="bg-secondary/30 p-4 rounded-xl flex flex-col items-center gap-1 border border-border/50">
            <GitCommit className="h-5 w-5 text-blue-400 mb-1" />
            <span className="text-2xl font-bold">{formatNumber(commits)}</span>
            <span className="text-[10px] uppercase text-muted-foreground tracking-wider">Commits</span>
          </div>
          
          <div className="bg-secondary/30 p-4 rounded-xl flex flex-col items-center gap-1 border border-border/50">
            <GitFork className="h-5 w-5 text-purple-400 mb-1" />
            <span className="text-2xl font-bold">{repos}</span>
            <span className="text-[10px] uppercase text-muted-foreground tracking-wider">Repos</span>
          </div>

          <div className="bg-secondary/30 p-4 rounded-xl flex flex-col items-center gap-1 border border-border/50">
            <Trash2 className="h-5 w-5 text-red-400 mb-1" />
            <span className="text-2xl font-bold">{formatNumber(linesDeleted)}</span>
            <span className="text-[10px] uppercase text-muted-foreground tracking-wider">Deleted</span>
          </div>
        </div>

        {/* Footer Message */}
        <div className="space-y-2 pt-6">
          <div className="flex items-center justify-center gap-2 text-emerald-500">
            <TrendingUp className="h-4 w-4" />
            <span className="text-sm font-bold">Net Growth: +{formatNumber(netLines)} lines</span>
          </div>
          
          <p className="text-sm text-muted-foreground italic max-w-xs mx-auto">
            {linesAdded > 50000
              ? '"You typed enough to write a novel this year!"'
              : linesAdded > 10000
                ? '"Solid consistent work. Building the future line by line."'
                : '"Quality over quantity. Every line had a purpose."'}
          </p>
        </div>

      </div>
    </SlideWrapper>
  )
}