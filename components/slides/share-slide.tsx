"use client"

import { useState, useRef, useCallback } from "react"
import { SlideWrapper } from "@/components/slide-wrapper"
import { Twitter, Linkedin, Link2, Sparkles, Download, Flame, Check, Star, Code2, Layers } from "lucide-react"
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
    const linesOfCode = stats?.totalLinesAdded?.toLocaleString() || "0"
    const topLang = stats?.topLanguages[0]?.name || "Code"
    const commits = stats?.totalCommits || 0
    const streak = stats?.longestStreak || 0

    const text = encodeURIComponent(
      `Check out my #DevWrapped2025! 🎄 I wrote ${linesOfCode} lines of ${topLang} across ${commits} contributions with a ${streak}-day streak! What's your code wrapped? 👀`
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
    if (cardRef.current === null) return

    try {
      setIsDownloading(true)
      
      // We purposefully set a specific width/height for the export to ensure consistency
      // regardless of the user's screen size
      const dataUrl = await toPng(cardRef.current, { 
        cacheBust: true, 
        backgroundColor: '#09090b', // dark background
        pixelRatio: 3, // High quality for social media
        style: {
            transform: 'scale(1)', // Ensure no CSS transform weirdness
        }
      })
      
      const link = document.createElement('a')
      link.download = `dev-wrapped-${user?.login || '2025'}.png`
      link.href = dataUrl
      link.click()
    } catch (err) {
      console.error("Failed to generate image", err)
    } finally {
      setIsDownloading(false)
    }
  }, [user])

  // Format large numbers
  const formatNum = (num: number) => {
     if (num >= 1000) return `${(num/1000).toFixed(1)}k`
     return num
  }

  return (
    <SlideWrapper className="text-center">
      <div className="space-y-6 flex flex-col items-center w-full">
        
        {/* --- CAPTURE AREA START --- */}
        {/* This is the "Summary Card" that gets downloaded */}
        <div 
          ref={cardRef} 
          className="bg-card border border-border rounded-xl p-6 w-full max-w-sm shadow-2xl space-y-5 relative overflow-hidden"
        >
          {/* Background Gradient Effect for the Image */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-accent/20 rounded-full blur-3xl"></div>

          <div className="flex justify-center relative z-10">
            <div className="bg-primary/20 rounded-full p-4">
              <Sparkles className="h-8 w-8 text-primary animate-pulse" />
            </div>
          </div>

          <div className="space-y-1 relative z-10">
            <h2 className="text-3xl font-black text-foreground tracking-tight">2025 WRAPPED</h2>
            <p className="text-sm font-mono text-muted-foreground uppercase tracking-widest">
              @{user?.login || "Developer"}
            </p>
          </div>

          {/* Denser Stats Grid for the Image */}
          {stats && (
            <div className="grid grid-cols-2 gap-3 pt-2 text-left relative z-10">
              
              {/* Commits */}
              <div className="bg-secondary/40 p-3 rounded-xl border border-border/50">
                <div className="flex items-center gap-2 mb-1 text-muted-foreground">
                    <Code2 className="h-3 w-3" />
                    <p className="text-[10px] uppercase tracking-wider font-bold">Commits</p>
                </div>
                <p className="text-2xl font-black text-foreground">{stats.totalCommits}</p>
              </div>

              {/* Top Language */}
              <div className="bg-secondary/40 p-3 rounded-xl border border-border/50">
                 <div className="flex items-center gap-2 mb-1 text-muted-foreground">
                    <Layers className="h-3 w-3" />
                    <p className="text-[10px] uppercase tracking-wider font-bold">Top Tech</p>
                </div>
                <p className="text-lg font-bold text-foreground truncate">{stats.topLanguages[0]?.name || "Code"}</p>
              </div>

              {/* Lines of Code (Added!) */}
              <div className="bg-secondary/40 p-3 rounded-xl border border-border/50">
                 <div className="flex items-center gap-2 mb-1 text-muted-foreground">
                    <Code2 className="h-3 w-3" />
                    <p className="text-[10px] uppercase tracking-wider font-bold">LOC Written</p>
                </div>
                <p className="text-xl font-bold text-foreground">{formatNum(stats.totalLinesAdded)}</p>
              </div>

              {/* Streak */}
              <div className="bg-gradient-to-br from-orange-500/20 to-red-500/20 p-3 rounded-xl border border-orange-500/30 flex flex-col justify-center">
                 <div className="flex items-center gap-2 mb-1 text-orange-500">
                    <Flame className="h-3 w-3" />
                    <p className="text-[10px] uppercase tracking-wider font-bold">Streak</p>
                </div>
                <p className="text-2xl font-black text-foreground">{stats.longestStreak} Days</p>
              </div>
            </div>
          )}

           <div className="pt-4 border-t border-border/50 flex justify-between items-center relative z-10">
            <p className="text-[10px] text-muted-foreground font-mono">
               generated by githubdevwrap.vercel.app
            </p>
            <div className="flex gap-1">
                <div className="w-2 h-2 rounded-full bg-red-500"></div>
                <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
            </div>
          </div>
        </div>
        {/* --- CAPTURE AREA END --- */}

        {/* Buttons */}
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

          <Button 
            variant="default" 
            onClick={handleStarRepo}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg shadow-green-900/20"
          >
            <Star className="h-4 w-4 mr-2 fill-current" />
            Give us a star on GitHub ⭐
          </Button>
        </div>

      </div>
    </SlideWrapper>
  )
}