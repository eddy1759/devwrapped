"use client"

import type { ReactNode } from "react"
import { Frame } from "lucide-react"
import { SlideWrapper } from "@/components/slide-wrapper"
import { PosterStudio } from "@/components/poster-studio"
import { SLIDE_THEMES, type SlideTheme } from "@/lib/slide-themes"
import type { GitHubStats, GitHubUser } from "@/lib/types"

interface ShareSlideProps {
  user: GitHubUser
  stats: GitHubStats
  theme?: SlideTheme
  progressHeader?: ReactNode
  onOpenYoy?: () => void
}

export function ShareSlide({
  user,
  stats,
  theme = SLIDE_THEMES[9],
  progressHeader,
  onOpenYoy,
}: ShareSlideProps) {
  return (
    <SlideWrapper
      theme={theme}
      progressHeader={progressHeader}
      eyebrow="Poster Studio"
      eyebrowIcon={<Frame className="h-3.5 w-3.5" />}
      chapter="10 · Archive"
      skipIntro
      autoHeight
    >
      <PosterStudio user={user} stats={stats} onOpenYoy={onOpenYoy} />
    </SlideWrapper>
  )
}
