"use client"

import { SlideWrapper } from "@/components/slide-wrapper"
import { GitCommit, AlertCircle, CheckCircle2 } from "lucide-react"
import type { GitHubUser, GitHubStats } from "@/lib/types"

interface CommitMessagesSlideProps {
  user?: GitHubUser
  stats?: GitHubStats
}


const isNaughtyCommit = (msg: string) => {
  const naughtyPatterns = ["wip", "fix", "update", "test", "asdf", "stuff", "changes", "misc", "temp", "final", "update readme", "initial commit"]
  return naughtyPatterns.some((p) => msg.toLowerCase().includes(p))
}

export function CommitMessagesSlide({ stats }: CommitMessagesSlideProps) {
  const commits = stats?.commitMessages || []
  const naughtyCount = commits.filter((c) => isNaughtyCommit(c.message)).length
  const isNaughty = naughtyCount > commits.length / 2

  return (
    <SlideWrapper className="text-center">
      <div className="h-full flex flex-col items-center justify-center space-y-8 w-full max-w-md">
        
        <div className="flex items-center gap-2 text-primary/80 bg-primary/10 px-4 py-1.5 rounded-full">
          <GitCommit className="h-4 w-4" />
          <span className="text-xs font-mono uppercase tracking-widest font-bold">Commit Habits</span>
        </div>

        <div className="space-y-2">
          <h2 className="text-4xl font-bold text-foreground">
             The <span className={isNaughty ? "text-red-400" : "text-emerald-400"}>
                {isNaughty ? "Naughty List" : "Nice List"}
             </span>
          </h2>
          <p className="text-muted-foreground">
            {isNaughty ? "Santa found some vague commits..." : "Clean history, happy Santa!"}
          </p>
        </div>

        <div className="w-full space-y-3">
          {commits.slice(0, 5).map((commit, i) => (
            <div key={commit.message + i} className="group flex items-center justify-between bg-secondary/30 hover:bg-secondary/50 transition-colors rounded-xl p-3 border border-border/50">
              <div className="flex items-center gap-3 overflow-hidden text-left">
                <span className="text-xs font-mono text-muted-foreground w-6 text-center">#{i + 1}</span>
                <code className="text-foreground font-mono text-sm truncate max-w-[200px]" title={commit.message}>
                  "{commit.message}"
                </code>
              </div>
              
              <div className="flex items-center gap-2 shrink-0">
                {isNaughtyCommit(commit.message) ? 
                  <AlertCircle className="h-4 w-4 text-red-400" /> : 
                  <CheckCircle2 className="h-4 w-4 text-emerald-400/50" />
                }
                <span className="bg-background/50 px-2 py-1 rounded text-xs font-bold text-muted-foreground">
                  {commit.count}x
                </span>
              </div>
            </div>
          ))}
        </div>

        {commits.length > 0 && (
          <div className={`w-full p-4 rounded-xl border ${isNaughty ? "bg-red-500/10 border-red-500/20" : "bg-emerald-500/10 border-emerald-500/20"}`}>
            <p className={`text-sm font-medium ${isNaughty ? "text-red-400" : "text-emerald-400"}`}>
              {isNaughty
                ? `"${commits[0]?.message}" was your #1 commit. Be more descriptive!`
                : "Great job writing meaningful commit messages!"}
            </p>
          </div>
        )}
      </div>
    </SlideWrapper>
  )
}