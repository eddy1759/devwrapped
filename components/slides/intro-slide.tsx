"use client"

import type { ReactNode } from "react"
import Image from "next/image"
import { Award, CalendarDays, FolderGit2, Sparkles, Users } from "lucide-react"
import { SlideWrapper } from "@/components/slide-wrapper"
import { AnimatedNumber } from "@/components/animated-number"
import { SLIDE_THEMES, type SlideTheme } from "@/lib/slide-themes"
import type { GitHubStats, GitHubUser } from "@/lib/types"

interface IntroSlideProps {
  user: GitHubUser
  stats: GitHubStats
  theme?: SlideTheme
  progressHeader?: ReactNode
  nextAccent?: string
}

export function IntroSlide({
  user,
  stats,
  theme = SLIDE_THEMES[0],
  progressHeader,
  nextAccent,
}: IntroSlideProps) {
  const joinedYear = user.created_at ? new Date(user.created_at).getFullYear() : null

  return (
    <SlideWrapper
      theme={theme}
      progressHeader={progressHeader}
      eyebrow={`Wrapped ${stats.year}`}
      eyebrowIcon={<Sparkles className="h-3.5 w-3.5" />}
      chapter="01 · Cover"
      teaser="Ready to rewind?"
      teaserSub={`@${user.login} · ${stats.year} edition`}
      nextAccent={nextAccent}
    >
      <div className="flex flex-col items-center text-center justify-between space-y-3 text-white">
        <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-white/80 font-semibold">
          Your {stats.year} in Code
        </p>

        {/* Avatar with Chrome Yellow & Cyan ring */}
        <div className="relative">
          <div
            className="relative h-20 w-20 rounded-full p-[3px] shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
            style={{
              background: "linear-gradient(135deg, #FFD400 0%, #00D2FF 100%)",
            }}
          >
            <Image
              src={user.avatar_url}
              alt={user.login}
              width={80}
              height={80}
              className="h-full w-full rounded-full object-cover bg-[#0E1A4A]"
            />
          </div>
        </div>

        {/* Name & Handle */}
        <div className="space-y-1.5 max-w-sm">
          <div className="inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[10px] font-mono font-bold tracking-wide shadow-lg bg-[#FFD400] text-[#0B0C0E]">
            <Award className="h-3 w-3" />
            <span>
              {stats.archetype.percentileLabel} · {stats.archetype.rankLabel}
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-white pt-0.5 leading-[1.05]">
            {user.name || user.login}
          </h1>

          <p className="text-xs font-mono text-[#FFD400] font-semibold">
            @{user.login}
            {joinedYear ? <span className="text-white/75 font-normal"> · Since {joinedYear}</span> : null}
          </p>

          {user.bio && (
            <p className="text-xs text-white/85 leading-snug line-clamp-2 pt-0.5">{user.bio}</p>
          )}
        </div>

        {/* Archetype Teaser */}
        <p className="text-xl font-serif italic text-white leading-tight">
          &ldquo;{stats.archetype.title}&rdquo;
        </p>

        {/* 3 Pop Dark KPI Pills */}
        <div className="grid grid-cols-3 gap-2 w-full pt-0.5">
          <div className="pop-tile-dark rounded-xl p-2.5 text-center space-y-0.5">
            <div className="flex items-center justify-center gap-1 text-white/80">
              <FolderGit2 className="h-3 w-3 text-[#FFD400]" />
              <span className="text-[10px] font-mono uppercase tracking-wider">Repos</span>
            </div>
            <p className="font-display text-xl font-black text-white">
              <AnimatedNumber value={stats.totalRepos} />
            </p>
          </div>

          <div className="pop-tile-dark rounded-xl p-2.5 text-center space-y-0.5">
            <div className="flex items-center justify-center gap-1 text-white/80">
              <Users className="h-3 w-3 text-[#00D2FF]" />
              <span className="text-[10px] font-mono uppercase tracking-wider">Followers</span>
            </div>
            <p className="font-display text-xl font-black text-white">
              <AnimatedNumber value={user.followers} />
            </p>
          </div>

          <div className="pop-tile-dark rounded-xl p-2.5 text-center space-y-0.5">
            <div className="flex items-center justify-center gap-1 text-white/80">
              <CalendarDays className="h-3 w-3 text-[#B8F527]" />
              <span className="text-[10px] font-mono uppercase tracking-wider">Active</span>
            </div>
            <p className="font-display text-xl font-black text-white">
              <AnimatedNumber value={stats.activeDays} />
            </p>
          </div>
        </div>
      </div>
    </SlideWrapper>
  )
}
