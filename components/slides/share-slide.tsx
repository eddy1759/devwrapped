"use client"

import { useState, useRef, useCallback } from "react"
import { SlideWrapper } from "@/components/slide-wrapper"
import { Twitter, Linkedin, Link2, Sparkles, Download, Flame, Check, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toPng } from "html-to-image"
import type { GitHubUser, GitHubStats } from "@/lib/types"

interface ShareSlideProps {
  user?: GitHubUser
  stats?: GitHubStats
}

export function ShareSlide({ user, stats }: ShareSlideProps) {
  const [isCopied, setIsCopied] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  
  // This ref covers the area we want to capture as an image
  const cardRef = useRef<HTMLDivElement>(null)

  const handleShare = (platform: string) => {
    const linesOfCode = stats?.totalLinesAdded?.toLocaleString() || "tons of"
    const topLang = stats?.topLanguages[0]?.name || "code"
    const commits = stats?.totalCommits || 0
    const streak = stats?.longestStreak || 0

    const text = encodeURIComponent(
      `Check out my #DevWrapped2024! 🎄 I wrote ${linesOfCode} lines of ${topLang} across ${commits} commits with a ${streak}-day streak! What's your code wrapped? 👀`
    )
    const url = encodeURIComponent(window.location.href)

    const urls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
    }

    if (urls[platform]) {
      window.open(urls[platform], "_blank", "noopener,noreferrer")
    }
  }

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2000)
  }

  const handleStarRepo = () => {
    window.open("https://github.com/eddy1759/devwrapped", "_blank", "noopener,noreferrer")
  }

  const handleDownload = useCallback(async () => {
    if (cardRef.current === null) {
      return
    }

    try {
      setIsDownloading(true)
      
      const dataUrl = await toPng(cardRef.current, { 
        cacheBust: true, 
        backgroundColor: '#09090b',
        pixelRatio: 2
      })
      
      const link = document.createElement('a')
      link.download = `dev-wrapped-${user?.login || '2024'}.png`
      link.href = dataUrl
      link.click()
    } catch (err) {
      console.error("Failed to generate image", err)
    } finally {
      setIsDownloading(false)
    }
  }, [user])

  return (
    <SlideWrapper className="text-center">
      <div className="space-y-6 flex flex-col items-center">
        
        <div 
          ref={cardRef} 
          className="bg-card border border-border rounded-xl p-8 w-full max-w-sm shadow-2xl space-y-4"
        >
          <div className="flex justify-center">
            <div className="bg-primary/20 rounded-full p-4 relative">
              <Sparkles className="h-8 w-8 text-primary animate-pulse" />
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-foreground">That's a wrap! 🎁</h2>
            <p className="text-muted-foreground">
              <span className="text-primary font-bold">#DevWrapped2025</span>
            </p>
          </div>

          {/* Stats Summary Grid */}
          {stats && (
            <div className="grid grid-cols-2 gap-3 pt-2 text-left">
              <div className="bg-secondary/30 p-3 rounded-lg">
                <p className="text-xs text-muted-foreground uppercase">Commits</p>
                <p className="text-lg font-bold text-foreground">{stats.totalCommits}</p>
              </div>
              <div className="bg-secondary/30 p-3 rounded-lg">
                <p className="text-xs text-muted-foreground uppercase">Top Lang</p>
                <p className="text-lg font-bold text-foreground truncate">{stats.topLanguages[0]?.name || "Code"}</p>
              </div>
              <div className="bg-secondary/30 p-3 rounded-lg col-span-2 flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground uppercase">Longest Streak</p>
                  <p className="text-lg font-bold text-foreground">{stats.longestStreak} Days</p>
                </div>
                <Flame className="h-6 w-6 text-orange-500 fill-orange-500/20" />
              </div>
            </div>
          )}

           <div className="pt-4 border-t border-border/50">
            <p className="text-xs text-muted-foreground/70 font-mono">
              {user ? `@${user.login}` : "Developer"}
            </p>
          </div>
        </div>
        
        <div className="w-full max-w-sm space-y-3">
          <div className="flex gap-2">
            <Button onClick={() => handleShare("twitter")} className="flex-1 bg-[#1DA1F2] hover:bg-[#1a8cd8] text-white">
              <Twitter className="h-4 w-4 mr-2" />
              Tweet
            </Button>
            <Button onClick={() => handleShare("linkedin")} className="flex-1 bg-[#0A66C2] hover:bg-[#094d92] text-white">
              <Linkedin className="h-4 w-4 mr-2" />
              Post
            </Button>
          </div>

          <div className="flex gap-2">
             <Button variant="outline" onClick={handleDownload} disabled={isDownloading} className="flex-1">
              <Download className="h-4 w-4 mr-2" />
              {isDownloading ? "Saving..." : "Save Image"}
            </Button>
            <Button variant="outline" onClick={copyLink} className="flex-1">
              {isCopied ? <Check className="h-4 w-4 mr-2 text-green-500" /> : <Link2 className="h-4 w-4 mr-2" />}
              {isCopied ? "Copied!" : "Copy Link"}
            </Button>
          </div>

          {/* GitHub Star Button */}
          <Button 
            variant="default" 
            onClick={handleStarRepo}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
          >
            <Star className="h-4 w-4 mr-2 fill-current" />
            Give us a star on GitHub ⭐
          </Button>
        </div>

        <p className="text-xs text-muted-foreground/50 pt-4">
          Note: Social previews may not appear on localhost.
        </p>
      </div>
    </SlideWrapper>
  )
}