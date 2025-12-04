"use client"

import { SlideWrapper } from "@/components/slide-wrapper"
import { GitPullRequest, Star, Zap } from "lucide-react"
import type { GitHubUser, GitHubStats } from "@/lib/types"

interface TopFrameworkSlideProps {
  user?: GitHubUser
  stats?: GitHubStats
}

export function TopFrameworkSlide({ stats }: TopFrameworkSlideProps) {
  const frameworkName = stats?.detectedFramework?.name || "Code"
  const frameworkEmoji = stats?.detectedFramework?.emoji || "💻"
  const prsOpened = stats?.pullRequestsOpened || 0
  const stars = stats?.starsReceived || 0

  return (
    <SlideWrapper className="text-center">
      <div className="h-full flex flex-col items-center justify-center space-y-8 w-full max-w-md">
        
        <div className="flex items-center gap-2 text-primary/80 bg-primary/10 px-4 py-1.5 rounded-full">
          <Zap className="h-4 w-4" />
          <span className="text-xs font-mono uppercase tracking-widest font-bold">The Vibe</span>
        </div>

        <div className="space-y-6 py-4">
          <div className="relative inline-block group">
            <div className="absolute -inset-6 bg-gradient-to-tr from-primary/20 to-accent/20 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition duration-700"></div>
            <div className="relative bg-secondary/30 p-8 rounded-[2rem] border border-border/50 shadow-2xl animate-in zoom-in duration-500">
               <p className="text-8xl md:text-9xl filter drop-shadow-lg transform transition hover:scale-110 duration-300 cursor-default">
                  {frameworkEmoji}
               </p>
            </div>
          </div>
          
          <h2 className="text-4xl font-black text-foreground tracking-tight">{frameworkName}</h2>
        </div>

        <div className="grid grid-cols-2 gap-4 w-full">
          <div className="bg-secondary/30 p-4 rounded-2xl flex flex-col items-center gap-2 border border-border/50 hover:bg-secondary/40 transition">
            <GitPullRequest className="h-6 w-6 text-accent" />
            <div>
               <p className="text-2xl font-bold text-foreground">{prsOpened}</p>
               <p className="text-xs text-muted-foreground uppercase tracking-wider">PRs Opened</p>
            </div>
          </div>
          
          <div className="bg-secondary/30 p-4 rounded-2xl flex flex-col items-center gap-2 border border-border/50 hover:bg-secondary/40 transition">
            <Star className="h-6 w-6 text-yellow-400" />
            <div>
               <p className="text-2xl font-bold text-foreground">{stars}</p>
               <p className="text-xs text-muted-foreground uppercase tracking-wider">Stars Earned</p>
            </div>
          </div>
        </div>

        <p className="text-xs text-muted-foreground/30 font-mono pt-4">
           ID: {stats?.username?.toUpperCase()}_STACK_24
        </p>
      </div>
    </SlideWrapper>
  )
}