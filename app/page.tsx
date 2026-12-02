"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { AlertTriangle, ArrowLeft, ChevronLeft, ChevronRight, RefreshCw } from "lucide-react"
import { AmbientBackdrop } from "@/components/ambient-backdrop"
import { LoginScreen } from "@/components/login-screen"
import { OverviewDashboard } from "@/components/overview-dashboard"
import { SlideNavigation, StoryProgressBar } from "@/components/slide-navigation"
import { AiSummarySlide, type SummaryTone } from "@/components/slides/ai-summary-slide"
import { CommitMessagesSlide } from "@/components/slides/commit-messages-slide"
import { ConsistencySlide } from "@/components/slides/consistency-slide"
import { IntroSlide } from "@/components/slides/intro-slide"
import { PeakHoursSlide } from "@/components/slides/peak-hours-slide"
import { ShareSlide } from "@/components/slides/share-slide"
import { TopFrameworkSlide } from "@/components/slides/top-framework-slide"
import { TopLanguageSlide } from "@/components/slides/top-language-slide"
import { TopReposSlide } from "@/components/slides/top-repos-slide"
import { VelocitySlide } from "@/components/slides/velocity-slide"
import { TopBar, type ViewMode } from "@/components/top-bar"
import { YoyModal } from "@/components/yoy-modal"
import { Button } from "@/components/ui/button"
import { SLIDE_THEMES } from "@/lib/slide-themes"
import type { GitHubStats, GitHubUser } from "@/lib/types"

const TOTAL_SLIDES = 10

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  invalid_state: "GitHub sign-in state verification failed. Please try again.",
  auth_failed: "GitHub authorization was canceled or denied.",
  token_failed: "Could not complete GitHub token exchange. Please retry.",
  user_fetch_failed: "Could not retrieve your GitHub profile after sign-in.",
  server_error: "An unexpected server error occurred during sign-in.",
}

export default function DevWrappedPage() {
  const currentYear = new Date().getFullYear()

  const [sessionUser, setSessionUser] = useState<GitHubUser | null>(null)
  const [activeUser, setActiveUser] = useState<GitHubUser | null>(null)
  const [stats, setStats] = useState<GitHubStats | null>(null)
  const [selectedYear, setSelectedYear] = useState<number>(currentYear)
  const [activeQueryUsername, setActiveQueryUsername] = useState<string | null>(null)

  const [isInitializing, setIsInitializing] = useState(true)
  const [isLoadingStats, setIsLoadingStats] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [statsError, setStatsError] = useState<string | null>(null)
  const [landingError, setLandingError] = useState<string | null>(null)

  const [viewMode, setViewMode] = useState<ViewMode>("story")
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(false)
  const [isYoyOpen, setIsYoyOpen] = useState(false)

  const [tone, setTone] = useState<SummaryTone>("roast")
  const [aiSummary, setAiSummary] = useState<string>("")
  const [isAiLoading, setIsAiLoading] = useState(false)

  const touchStartX = useRef<number | null>(null)

  const syncUrlParams = useCallback((username: string | null, year: number) => {
    if (typeof window === "undefined") return
    const url = new URL(window.location.href)
    url.searchParams.delete("error")
    if (username) {
      url.searchParams.set("u", username)
      url.searchParams.set("year", String(year))
    } else {
      url.searchParams.delete("u")
      url.searchParams.delete("year")
    }
    window.history.replaceState({}, "", `${url.pathname}${url.search}`)
  }, [])

  const fetchWrappedData = useCallback(
    async (opts: { username?: string | null; year: number; refresh?: boolean }) => {
      const { username, year, refresh = false } = opts
      if (refresh) {
        setIsRefreshing(true)
      } else {
        setIsLoadingStats(true)
      }
      setStatsError(null)

      try {
        const tz = new Date().getTimezoneOffset()
        const params = new URLSearchParams()
        if (username) params.set("username", username)
        params.set("year", String(year))
        params.set("tz", String(tz))
        if (refresh) params.set("refresh", "true")

        const res = await fetch(`/api/github/stats?${params.toString()}`)
        const payload = await res.json().catch(() => ({}))

        if (res.status === 401 && !username) {
          setSessionUser(null)
          setActiveUser(null)
          setStats(null)
          setLandingError("Your GitHub session expired. Please sign in again.")
          return
        }

        if (!res.ok) {
          throw new Error(payload.error || "Unable to fetch GitHub activity.")
        }

        setActiveUser(payload.user)
        setStats(payload.stats)
        setSelectedYear(payload.stats.year)
        setActiveQueryUsername(username || payload.user.login)
        setAiSummary("")
        syncUrlParams(username || payload.user.login, payload.stats.year)
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load wrapped telemetry."
        setStatsError(message)
      } finally {
        setIsLoadingStats(false)
        setIsRefreshing(false)
      }
    },
    [syncUrlParams],
  )

  useEffect(() => {
    const bootstrap = async () => {
      const params = new URLSearchParams(window.location.search)
      const queryUser = params.get("u")?.trim() || null
      const queryYearRaw = Number(params.get("year"))
      const initialYear =
        Number.isFinite(queryYearRaw) && queryYearRaw >= 2020 && queryYearRaw <= currentYear
          ? Math.floor(queryYearRaw)
          : currentYear
      const queryError = params.get("error")

      if (queryError) {
        setLandingError(OAUTH_ERROR_MESSAGES[queryError] || "Authentication could not be completed.")
      }

      setSelectedYear(initialYear)

      try {
        const sessionRes = await fetch("/api/auth/session")
        if (sessionRes.ok) {
          const sessionData = await sessionRes.json()
          if (sessionData.user) {
            setSessionUser(sessionData.user)
          }

          if (queryUser) {
            await fetchWrappedData({ username: queryUser, year: initialYear })
          } else if (sessionData.user) {
            await fetchWrappedData({ username: null, year: initialYear })
          }
        } else if (queryUser) {
          await fetchWrappedData({ username: queryUser, year: initialYear })
        }
      } catch (err) {
        console.error("Bootstrap failed:", err)
      } finally {
        setIsInitializing(false)
      }
    }

    bootstrap()
  }, [currentYear, fetchWrappedData])

  const fetchAiSummary = useCallback(async (targetStats: GitHubStats, targetTone: SummaryTone) => {
    setIsAiLoading(true)
    try {
      const res = await fetch("/api/ai-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stats: targetStats, tone: targetTone }),
      })
      const data = await res.json()
      if (data.summary) {
        setAiSummary(data.summary)
      }
    } catch (err) {
      console.error("AI summary error:", err)
    } finally {
      setIsAiLoading(false)
    }
  }, [])

  useEffect(() => {
    if (stats) {
      fetchAiSummary(stats, tone)
    }
  }, [stats, tone, fetchAiSummary])

  useEffect(() => {
    if (!stats || viewMode !== "story") return

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA") return

      if (e.key === "ArrowRight") {
        setIsAutoPlaying(false)
        setCurrentSlide((prev) => Math.min(TOTAL_SLIDES - 1, prev + 1))
      } else if (e.key === "ArrowLeft") {
        setIsAutoPlaying(false)
        setCurrentSlide((prev) => Math.max(0, prev - 1))
      } else if (e.key === " ") {
        e.preventDefault()
        setIsAutoPlaying((prev) => !prev)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [stats, viewMode])

  useEffect(() => {
    if (!isAutoPlaying || viewMode !== "story" || !stats) return
    if (currentSlide >= TOTAL_SLIDES - 1) {
      setIsAutoPlaying(false)
      return
    }
    const timer = setTimeout(() => {
      setCurrentSlide((prev) => Math.min(TOTAL_SLIDES - 1, prev + 1))
    }, 6500)
    return () => clearTimeout(timer)
  }, [isAutoPlaying, viewMode, currentSlide, stats])

  const handleLookup = (username: string, year: number) => {
    setLandingError(null)
    setCurrentSlide(0)
    setIsAutoPlaying(false)
    setSelectedYear(year)
    fetchWrappedData({ username, year })
  }

  const handleYearChange = (year: number) => {
    setSelectedYear(year)
    setCurrentSlide(0)
    setIsAutoPlaying(false)
    const target =
      sessionUser && activeQueryUsername?.toLowerCase() === sessionUser.login.toLowerCase()
        ? null
        : activeQueryUsername
    fetchWrappedData({ username: target, year })
  }

  const handleRefresh = () => {
    const target =
      sessionUser && activeQueryUsername?.toLowerCase() === sessionUser.login.toLowerCase()
        ? null
        : activeQueryUsername
    fetchWrappedData({ username: target, year: selectedYear, refresh: true })
  }

  const handleReturnToSearch = () => {
    setActiveUser(null)
    setStats(null)
    setStatsError(null)
    setAiSummary("")
    setCurrentSlide(0)
    setIsAutoPlaying(false)
    syncUrlParams(null, currentYear)
  }

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {})
    setSessionUser(null)
    handleReturnToSearch()
  }

  const activeTheme = SLIDE_THEMES[currentSlide] || SLIDE_THEMES[0]

  const progressHeader = (
    <StoryProgressBar
      currentSlide={currentSlide}
      totalSlides={TOTAL_SLIDES}
      isAutoPlaying={isAutoPlaying}
      isLight={activeTheme.isLight}
      onToggleAutoPlay={() => setIsAutoPlaying((prev) => !prev)}
      onSelectSlide={(idx) => {
        setIsAutoPlaying(false)
        setCurrentSlide(idx)
      }}
    />
  )

  const renderCurrentSlide = () => {
    if (!activeUser || !stats) return null
    switch (currentSlide) {
      case 0:
        return (
          <IntroSlide
            user={activeUser}
            stats={stats}
            theme={activeTheme}
            progressHeader={progressHeader}
          />
        )
      case 1:
        return <VelocitySlide stats={stats} theme={activeTheme} progressHeader={progressHeader} />
      case 2:
        return <ConsistencySlide stats={stats} theme={activeTheme} progressHeader={progressHeader} />
      case 3:
        return <TopLanguageSlide stats={stats} theme={activeTheme} progressHeader={progressHeader} />
      case 4:
        return (
          <TopFrameworkSlide stats={stats} theme={activeTheme} progressHeader={progressHeader} />
        )
      case 5:
        return <TopReposSlide stats={stats} theme={activeTheme} progressHeader={progressHeader} />
      case 6:
        return <PeakHoursSlide stats={stats} theme={activeTheme} progressHeader={progressHeader} />
      case 7:
        return (
          <CommitMessagesSlide stats={stats} theme={activeTheme} progressHeader={progressHeader} />
        )
      case 8:
        return (
          <AiSummarySlide
            stats={stats}
            aiSummary={aiSummary}
            tone={tone}
            isLoading={isAiLoading}
            theme={activeTheme}
            progressHeader={progressHeader}
            onToneChange={setTone}
            onRegenerate={() => fetchAiSummary(stats, tone)}
          />
        )
      case 9:
        return (
          <ShareSlide
            user={activeUser}
            stats={stats}
            theme={activeTheme}
            progressHeader={progressHeader}
            onOpenYoy={() => setIsYoyOpen(true)}
          />
        )
      default:
        return null
    }
  }

  if (isInitializing || isLoadingStats) {
    return (
      <main className="relative min-h-screen bg-background overflow-hidden">
        <AmbientBackdrop />
        <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
          <div className="wrapped-glass rounded-3xl p-8 max-w-sm w-full text-center space-y-5 animate-atelier-in">
            <div className="h-12 w-12 rounded-2xl bg-[#1ED760]/15 border border-[#1ED760]/35 flex items-center justify-center mx-auto">
              <div className="h-5 w-5 border-2 border-[#1ED760] border-t-transparent rounded-full animate-spin" />
            </div>
            <div className="space-y-1.5">
              <p className="text-lg font-bold text-white">
                {isInitializing
                  ? "Preparing DevWrapped..."
                  : `Unwrapping ${selectedYear}...`}
              </p>
              <p className="text-xs font-mono text-white/65">
                {isInitializing
                  ? "Checking session & workspace"
                  : "Fetching contribution matrix, languages & commit craft"}
              </p>
            </div>
          </div>
        </div>
      </main>
    )
  }

  if (statsError) {
    return (
      <main className="relative min-h-screen bg-background overflow-hidden">
        <AmbientBackdrop primaryGlow="#FB7185" secondaryGlow="#8B5CF6" />
        <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
          <div className="wrapped-glass rounded-3xl p-8 max-w-md w-full text-center space-y-5 animate-atelier-in">
            <div className="h-12 w-12 rounded-2xl bg-rose-500/15 border border-rose-400/35 flex items-center justify-center mx-auto text-rose-300">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-white">Could Not Unwrap Profile</h2>
              <p className="text-sm text-white/70 leading-relaxed">{statsError}</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleReturnToSearch}
                className="flex-1 h-11 rounded-full border-white/15 bg-white/[0.06] hover:bg-white/[0.12] hover:text-white text-white cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Search</span>
              </Button>
              <Button
                type="button"
                onClick={() =>
                  fetchWrappedData({
                    username: activeQueryUsername,
                    year: selectedYear,
                  })
                }
                className="flex-1 h-11 rounded-full bg-[#1ED760] text-[#05140A] hover:bg-[#1ED760]/90 font-bold cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Try Again</span>
              </Button>
            </div>
          </div>
        </div>
      </main>
    )
  }

  if (!activeUser || !stats) {
    return (
      <main className="relative min-h-screen bg-background overflow-hidden">
        <AmbientBackdrop />
        <LoginScreen
          initialYear={selectedYear}
          error={landingError}
          onLookup={handleLookup}
          onGitHubLogin={() => {
            window.location.href = "/api/auth/github"
          }}
        />
      </main>
    )
  }

  const backdropProps =
    viewMode === "story"
      ? {
          primaryGlow: activeTheme.primaryGlow,
          secondaryGlow: activeTheme.secondaryGlow,
          tertiaryGlow: activeTheme.tertiaryGlow,
        }
      : {}

  return (
    <main className="relative min-h-screen bg-background overflow-x-hidden flex flex-col">
      <AmbientBackdrop {...backdropProps} />

      <div className="relative z-10 flex-1 flex flex-col">
        <TopBar
          username={activeUser.login}
          year={stats.year}
          isAuthenticated={stats.isAuthenticated}
          isSessionUser={Boolean(sessionUser)}
          viewMode={viewMode}
          isRefreshing={isRefreshing}
          onViewModeChange={(mode) => {
            setViewMode(mode)
            setIsAutoPlaying(false)
          }}
          onYearChange={handleYearChange}
          onOpenYoy={() => setIsYoyOpen(true)}
          onRefresh={handleRefresh}
          onSearchAnother={handleReturnToSearch}
          onLogout={handleLogout}
        />

        {viewMode === "story" ? (
          <div className="flex-1 flex flex-col items-center justify-center px-4 py-3">
            <div className="w-full max-w-[620px] flex items-center justify-center gap-4">
              {/* Desktop flanking Previous button */}
              <button
                type="button"
                onClick={() => {
                  setIsAutoPlaying(false)
                  setCurrentSlide((prev) => Math.max(0, prev - 1))
                }}
                disabled={currentSlide === 0}
                aria-label="Previous slide"
                className="hidden lg:flex h-11 w-11 rounded-full border border-white/15 bg-white/[0.07] hover:bg-white/[0.16] text-white items-center justify-center transition-colors disabled:opacity-25 cursor-pointer shrink-0"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <div
                key={currentSlide}
                className="w-full max-w-[480px]"
                onTouchStart={(e) => {
                  touchStartX.current = e.changedTouches[0]?.clientX ?? null
                }}
                onTouchEnd={(e) => {
                  if (touchStartX.current === null) return
                  const endX = e.changedTouches[0]?.clientX ?? touchStartX.current
                  const delta = endX - touchStartX.current
                  touchStartX.current = null
                  if (Math.abs(delta) < 48) return
                  setIsAutoPlaying(false)
                  if (delta < 0) {
                    setCurrentSlide((prev) => Math.min(TOTAL_SLIDES - 1, prev + 1))
                  } else {
                    setCurrentSlide((prev) => Math.max(0, prev - 1))
                  }
                }}
              >
                {renderCurrentSlide()}
              </div>

              {/* Desktop flanking Next button */}
              <button
                type="button"
                onClick={() => {
                  setIsAutoPlaying(false)
                  setCurrentSlide((prev) => Math.min(TOTAL_SLIDES - 1, prev + 1))
                }}
                disabled={currentSlide === TOTAL_SLIDES - 1}
                aria-label="Next slide"
                className="hidden lg:flex h-11 w-11 rounded-full border border-white/15 bg-white/[0.07] hover:bg-white/[0.16] text-white items-center justify-center transition-colors disabled:opacity-25 cursor-pointer shrink-0"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <SlideNavigation
              currentSlide={currentSlide}
              totalSlides={TOTAL_SLIDES}
              onNext={() => {
                setIsAutoPlaying(false)
                setCurrentSlide((prev) => Math.min(TOTAL_SLIDES - 1, prev + 1))
              }}
              onPrev={() => {
                setIsAutoPlaying(false)
                setCurrentSlide((prev) => Math.max(0, prev - 1))
              }}
            />
          </div>
        ) : (
          <OverviewDashboard
            user={activeUser}
            stats={stats}
            aiSummary={aiSummary}
            tone={tone}
            isAiLoading={isAiLoading}
            onToneChange={setTone}
            onRegenerateAi={() => fetchAiSummary(stats, tone)}
            onOpenYoy={() => setIsYoyOpen(true)}
          />
        )}
      </div>

      <YoyModal
        isOpen={isYoyOpen}
        onClose={() => setIsYoyOpen(false)}
        username={activeUser.login}
        currentStats={stats}
      />
    </main>
  )
}
