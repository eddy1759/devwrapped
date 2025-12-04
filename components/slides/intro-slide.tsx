"use client"

import { SlideWrapper } from "@/components/slide-wrapper"
import { Sparkles, TreePine } from "lucide-react"
import type { GitHubUser, GitHubStats } from "@/lib/types"
import Image from "next/image"

interface IntroSlideProps {
  user?: GitHubUser
  stats?: GitHubStats
}

export function IntroSlide({ user, stats }: IntroSlideProps) {
  return (
    <SlideWrapper className="text-center">
      <div className="h-full flex flex-col items-center justify-center space-y-8">
        
        {/* Festive Header */}
        <div className="flex items-center justify-center gap-3 text-emerald-500 bg-emerald-500/10 px-6 py-2 rounded-full animate-in slide-in-from-top-4 duration-700">
          <TreePine className="h-6 w-6" />
          <Sparkles className="h-5 w-5 text-yellow-400" />
          <TreePine className="h-6 w-6" />
        </div>

        {/* Avatar with Glow */}
        {user && (
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary to-accent rounded-full blur opacity-40 group-hover:opacity-75 transition duration-1000"></div>
            <Image
              src={user.avatar_url || "/placeholder.svg"}
              alt={user.login}
              width={120}
              height={120}
              className="relative rounded-full border-4 border-background shadow-xl"
            />
          </div>
        )}

        {/* Main Title */}
        <div className="space-y-4">
          <p className="text-sm font-mono text-muted-foreground uppercase tracking-[0.2em]">Your {new Date().getFullYear()} In Code</p>
          <h1 className="text-6xl md:text-7xl font-black tracking-tight text-foreground">
            GitHub <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Wrapped</span>
          </h1>
        </div>

        {/* Stats Summary */}
        <div className="max-w-md mx-auto space-y-4 pt-4">
          <p className="text-xl text-muted-foreground font-medium">
            Hey <span className="text-foreground font-bold">@{user?.login}</span>!
          </p>
          
          {stats && (
            <div className="bg-secondary/30 p-4 rounded-2xl border border-border/50 text-sm leading-relaxed">
              You shipped <span className="text-foreground font-bold">{user?.public_repos || stats.totalRepos} repos</span>, 
              impressed <span className="text-foreground font-bold">{user?.followers} followers</span>, 
              and kept up with <span className="text-foreground font-bold">{user?.following}</span> devs.
            </div>
          )}
        </div>

        <div className="pt-8 animate-bounce text-muted-foreground/50 text-xs font-mono">
           ↓ Swipe to Unwrap
        </div>
      </div>
    </SlideWrapper>
  )
}