"use client"

import { useState, useEffect } from "react"
import { IntroSlide } from "@/components/slides/intro-slide"
import { LinesOfCodeSlide } from "@/components/slides/lines-of-code-slide"
import { TopLanguageSlide } from "@/components/slides/top-language-slide"
import { PeakHoursSlide } from "@/components/slides/peak-hours-slide"
import { CommitMessagesSlide } from "@/components/slides/commit-messages-slide"
import { TopFrameworkSlide } from "@/components/slides/top-framework-slide"
import { AiSummarySlide } from "@/components/slides/ai-summary-slide"
import { MemeSlide } from "@/components/slides/meme-slide"
import { ShareSlide } from "@/components/slides/share-slide"
import { SlideNavigation } from "@/components/slide-navigation"
import { SnowfallEffect } from "@/components/snowfall-effect"
import { LoginScreen } from "@/components/login-screen"
import type { GitHubUser, GitHubStats } from "@/lib/types"

const slides = [
  IntroSlide,
  LinesOfCodeSlide,
  TopLanguageSlide,
  TopFrameworkSlide,
  PeakHoursSlide,
  CommitMessagesSlide,
  MemeSlide,
  AiSummarySlide,
  ShareSlide,
]

export default function DevWrapped() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [user, setUser] = useState<GitHubUser | null>(null)
  const [stats, setStats] = useState<GitHubStats | null>(null)
  const [aiSummary, setAiSummary] = useState<string>("")
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingStats, setIsLoadingStats] = useState(false)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch("/api/auth/session")
        if (response.ok) {
          const data = await response.json()
          if (data.user) {
            setUser(data.user)
            setIsLoadingStats(true)
            const statsResponse = await fetch("/api/github/stats")
            if (statsResponse.status === 401) {
                console.error("Session expired, logging out...")
                setUser(null)
                setIsLoadingStats(false)
                return 
            }
            if (statsResponse.ok) {
              const statsData = await statsResponse.json()
              setStats(statsData.stats)
            }
            setIsLoadingStats(false)
          }
        }
      } catch (error) {
        console.error("Auth check failed:", error)
      } finally {
        setIsLoading(false)
      }
    }
    checkAuth()
  }, [])

  useEffect(() => {
    if (stats && !aiSummary) {
      fetch("/api/ai-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stats }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.summary) setAiSummary(data.summary)
        })
        .catch((err) => console.error("AI Fetch error:", err))
    }
  }, [stats, aiSummary])

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1)
    }
  }

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1)
    }
  }

  const CurrentSlideComponent = slides[currentSlide]

  if (isLoading) {
    return (
      <main className="relative min-h-screen bg-background overflow-hidden">
        <SnowfallEffect />
        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-muted-foreground font-mono text-sm">Loading...</p>
          </div>
        </div>
      </main>
    )
  }

  if (!user) {
    return <LoginScreen />
  }

  if (isLoadingStats || !stats) {
    return (
      <main className="relative min-h-screen bg-background overflow-hidden">
        <SnowfallEffect />
        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-foreground font-medium">Unwrapping your {new Date().getFullYear()}...</p>
            <p className="text-muted-foreground font-mono text-sm">Analyzing your GitHub activity</p>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="relative min-h-screen bg-background overflow-hidden">
      <SnowfallEffect />
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-lg mb-6">
          <CurrentSlideComponent user={user} stats={stats} aiSummary={aiSummary}/>
        </div>

        <div className="w-full max-w-lg">
          <SlideNavigation
            currentSlide={currentSlide}
            totalSlides={slides.length}
            onNext={nextSlide}
            onPrev={prevSlide}
            onDotClick={setCurrentSlide}
          />
        </div>

      </div>
    </main>
  )
}
