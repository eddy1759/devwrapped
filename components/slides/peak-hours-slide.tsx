"use client"

import { SlideWrapper } from "@/components/slide-wrapper"
import { Flame, Moon, Sun, Clock } from "lucide-react"
import type { GitHubUser, GitHubStats } from "@/lib/types"

interface PeakHoursSlideProps {
  user?: GitHubUser
  stats?: GitHubStats
}

export function PeakHoursSlide({ stats }: PeakHoursSlideProps) {
  const hourlyActivity = stats?.hourlyActivity || []
  const maxCommits = Math.max(...hourlyActivity.map((h) => h.commits), 1)
  const isNightOwl = stats?.isNightOwl ?? false
  const peakHour = stats?.peakHour ?? 14

  // Format peak hour nicely
  const formatHour = (hour: number) => {
    if (hour === 0) return "12:00 AM"
    if (hour === 12) return "12:00 PM"
    return hour > 12 ? `${hour - 12}:00 PM` : `${hour}:00 AM`
  }

  return (
    <SlideWrapper className="text-center">
      <div className="h-full flex flex-col items-center justify-center space-y-8 w-full">
        
        {/* Header */}
        <div className="flex items-center gap-2 text-primary/80 bg-primary/10 px-4 py-1.5 rounded-full">
          {isNightOwl ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          <span className="text-xs font-mono uppercase tracking-widest font-bold">Peak Productivity</span>
        </div>

        {/* Main Title */}
        <div className="space-y-2 animate-in zoom-in duration-500">
          <h2 className="text-4xl md:text-5xl font-black text-foreground">
             <span className={isNightOwl ? "text-blue-400" : "text-orange-400"}>
                {isNightOwl ? "Night Owl" : "Early Bird"}
             </span>
          </h2>
          <p className="text-xl text-muted-foreground font-medium">
            You were most active around <span className="text-foreground font-bold">{formatHour(peakHour)}</span>
          </p>
        </div>

        {/* --- CHART AREA START --- */}
        {/* Added w-full and explicitly defined h-32 so percentage bars work */}
        <div className="w-full max-w-sm h-40 bg-secondary/10 rounded-xl p-4 border border-border/50">
          <div className="w-full h-full flex items-end justify-between gap-2">
            {hourlyActivity.map((item, i) => {
              // Calculate height, ensure at least 5% so 0 isn't invisible
              const heightPercent = Math.max((item.commits / maxCommits) * 100, 4)
              
              return (
                <div key={i} className="flex flex-col items-center gap-2 flex-1 h-full justify-end group">
                  <div className="w-full relative flex flex-col justify-end h-full">
                     {/* Tooltip */}
                     <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-popover text-popover-foreground text-[10px] px-2 py-1 rounded transition-opacity whitespace-nowrap z-10 border border-border">
                        {item.commits} commits
                     </div>
                     
                     {/* The Bar */}
                     <div
                      className={`w-full rounded-t-sm transition-all duration-1000 ${
                          isNightOwl 
                          ? "bg-blue-500/60 group-hover:bg-blue-400" 
                          : "bg-orange-500/60 group-hover:bg-orange-400"
                      }`}
                      // If commits is 0, show a tiny 4px bar, else show percentage
                      style={{ height: item.commits === 0 ? '4px' : `${heightPercent}%` }}
                    />
                  </div>
                  {/* Label */}
                  <span className="text-[9px] text-muted-foreground font-mono uppercase">
                    {item.hour.replace('m', '')}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
        {/* --- CHART AREA END --- */}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
            <div className="bg-secondary/30 p-4 rounded-xl flex items-center justify-between border border-border/50">
                <div className="text-left">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Activity</p>
                  <p className="text-lg font-bold text-foreground">{stats?.totalCommits} Commits</p>
                </div>
                <Clock className="h-6 w-6 text-primary/50" />
            </div>

            <div className="bg-gradient-to-br from-orange-500/10 to-red-500/10 p-4 rounded-xl flex items-center justify-between border border-orange-500/20">
                <div className="text-left">
                  <p className="text-[10px] text-orange-500/80 uppercase tracking-wider font-bold">Streak</p>
                  <p className="text-lg font-bold text-foreground">{stats?.longestStreak || 0} Days</p>
                </div>
                <Flame className="h-6 w-6 text-orange-500 animate-pulse" />
            </div>
        </div>

      </div>
    </SlideWrapper>
  )
}