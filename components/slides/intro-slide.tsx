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
}

export function IntroSlide({
  user,
  stats,
  theme = SLIDE_THEMES[0],
  progressHeader,
}: IntroSlideProps) {
  const joinedYear = user.created_at ? new Date(user.created_at).getFullYear() : null

  return (
    <SlideWrapper
      theme={theme}
      progressHeader={progressHeader}
      eyebrow={`Wrapped ${stats.year}`}
      eyebrowIcon={<Sparkles className="h-3.5 w-3.5" />}
      chapter="01 · Cover"
    >
      <div className="flex flex-col items-center text-center justify-between space-y-5">
        <p className="text-[11px] font-mono uppercase tracking-[0.24em] text-white/75">
          Your {stats.year} in Code
        </p>

        {/* Avatar with multi-stop aurora ring */}
        <div className="relative">
          <div
            className="absolute -inset-3 rounded-full blur-2xl opacity-55"
            style={{ background: "linear-gradient(135deg, #7C3AED 0%, #06B6D4 50%, #10B981 100%)" }}
          />
          <div
            className="relative h-24 w-24 sm:h-28 sm:w-28 rounded-full p-[3px]"
            style={{
              background: "linear-gradient(135deg, #34D399 0%, #22D3EE 50%, #A855F7 100%)",
            }}
          >
            <Image
              src={user.avatar_url}
              alt={user.login}
              width={112}
              height={112}
              className="h-full w-full rounded-full object-cover bg-[#070B1E]"
            />
          </div>
        </div>

        {/* Name & Handle */}
        <div className="space-y-2 max-w-sm">
          <div
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-mono font-bold tracking-wide shadow-lg"
            style={{
              background: "linear-gradient(90deg, #34D399 0%, #22D3EE 100%)",
              color: "#041610",
            }}
          >
            <Award className="h-3.5 w-3.5" />
            <span>
              {stats.archetype.percentileLabel} · {stats.archetype.rankLabel}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-white pt-1 leading-[1.05]">
            {user.name || user.login}
          </h1>

          <p className="text-sm font-mono text-emerald-300">
            @{user.login}
            {joinedYear ? <span className="text-white/65"> · Since {joinedYear}</span> : null}
          </p>

          {user.bio && (
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed line-clamp-2 pt-0.5">
              {user.bio}
            </p>
          )}
        </div>

        {/* Archetype Teaser */}
        <p className="text-2xl font-serif italic text-white/95">
          &ldquo;{stats.archetype.title}&rdquo;
        </p>

        {/* 3 Frosted Liquid Glass KPI Pills */}
        <div className="grid grid-cols-3 gap-2.5 w-full pt-1">
          <div className="liquid-tile rounded-2xl p-3.5 text-center space-y-1">
            <div className="flex items-center justify-center gap-1 text-white/75">
              <FolderGit2 className="h-3.5 w-3.5 text-emerald-300" />
              <span className="text-[10px] font-mono uppercase tracking-wider">Repos</span>
            </div>
            <p className="font-display text-2xl font-black text-white">
              <AnimatedNumber value={stats.totalRepos} />
            </p>
          </div>

          <div className="liquid-tile rounded-2xl p-3.5 text-center space-y-1">
            <div className="flex items-center justify-center gap-1 text-white/75">
              <Users className="h-3.5 w-3.5 text-cyan-300" />
              <span className="text-[10px] font-mono uppercase tracking-wider">Followers</span>
            </div>
            <p className="font-display text-2xl font-black text-white">
              <AnimatedNumber value={user.followers} />
            </p>
          </div>

          <div className="liquid-tile rounded-2xl p-3.5 text-center space-y-1">
            <div className="flex items-center justify-center gap-1 text-white/75">
              <CalendarDays className="h-3.5 w-3.5 text-violet-300" />
              <span className="text-[10px] font-mono uppercase tracking-wider">Active</span>
            </div>
            <p className="font-display text-2xl font-black text-white">
              <AnimatedNumber value={stats.activeDays} />
            </p>
          </div>
        </div>
      </div>
    </SlideWrapper>
  )
}
