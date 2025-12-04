"use client"

import { SlideWrapper } from "@/components/slide-wrapper"
import { Bot, Sparkles, Quote } from "lucide-react"
import type { GitHubUser, GitHubStats } from "@/lib/types"

interface AiSummarySlideProps {
  user?: GitHubUser
  stats?: GitHubStats
  aiSummary?: string
}

export function AiSummarySlide({ aiSummary, stats }: AiSummarySlideProps) {
  const isLoading = !aiSummary
  const framework = stats?.detectedFramework?.name || "Code"

  return (
    <SlideWrapper className="text-center">
      <div className="h-full flex flex-col items-center justify-center space-y-8 w-full max-w-md">
        
        <div className="flex items-center gap-2 text-primary/80 bg-primary/10 px-4 py-1.5 rounded-full">
          <Bot className="h-4 w-4" />
          <span className="text-xs font-mono uppercase tracking-widest font-bold">AI Analysis</span>
        </div>

        {/* Pulsing Icon */}
        <div className="relative">
            <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse"></div>
            <div className="relative bg-secondary/50 p-6 rounded-full border border-primary/20">
                <Sparkles className="h-10 w-10 text-yellow-400 fill-yellow-400/20" />
            </div>
        </div>

        <div className="space-y-2">
           <h2 className="text-2xl font-bold text-foreground">The Verdict on your {framework}</h2>
        </div>

        {/* The Quote */}
        <div className="relative w-full min-h-[140px] flex items-center justify-center">
          {isLoading ? (
            <div className="space-y-3 w-full">
              <div className="h-2 bg-secondary rounded-full overflow-hidden w-3/4 mx-auto">
                <div className="h-full bg-primary/50 w-full animate-[shimmer_1.5s_infinite]" />
              </div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden w-1/2 mx-auto">
                <div className="h-full bg-primary/50 w-full animate-[shimmer_1.5s_infinite_0.2s]" />
              </div>
              <p className="text-xs text-muted-foreground animate-pulse pt-2">Reading 800+ commits...</p>
            </div>
          ) : (
            <div className="relative bg-secondary/20 p-8 rounded-2xl border border-primary/10 animate-in zoom-in fade-in duration-500">
              <Quote className="absolute top-4 left-4 h-6 w-6 text-primary/20 rotate-180" />
              <p className="text-xl md:text-2xl font-medium leading-relaxed text-foreground/90 font-serif italic">
                "{aiSummary}"
              </p>
              <Quote className="absolute bottom-4 right-4 h-6 w-6 text-primary/20" />
            </div>
          )}
        </div>

        {!isLoading && (
            <div className="text-[10px] text-muted-foreground/40 font-mono border border-border/50 px-2 py-1 rounded">
                Model: Gemini 1.5 Flash
            </div>
        )}
      </div>
    </SlideWrapper>
  )
}