"use client"

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react"
import { Button } from "@/components/ui/button"

interface StoryProgressBarProps {
  currentSlide: number
  totalSlides: number
  isAutoPlaying: boolean
  progress?: number
  isPausedByHold?: boolean
  isLight?: boolean
  onToggleAutoPlay: () => void
  onSelectSlide: (index: number) => void
}

export function StoryProgressBar({
  currentSlide,
  totalSlides,
  isAutoPlaying,
  progress = 1,
  isPausedByHold = false,
  isLight = false,
  onToggleAutoPlay,
  onSelectSlide,
}: StoryProgressBarProps) {
  const trackBg = isLight ? "bg-[#111114]/15" : "bg-white/20"
  const fillBg = isLight ? "bg-[#111114]" : "bg-white shadow-[0_0_8px_rgba(255,255,255,0.65)]"
  const completedBg = isLight ? "bg-[#111114]/75" : "bg-white/80"

  return (
    <div className="w-full flex items-center gap-2">
      <div
        className="flex-1 grid gap-1"
        style={{ gridTemplateColumns: `repeat(${totalSlides}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: totalSlides }).map((_, i) => {
          const isCompleted = i < currentSlide
          const isCurrent = i === currentSlide

          let fillWidth = "0%"
          if (isCompleted) {
            fillWidth = "100%"
          } else if (isCurrent) {
            const pct = isAutoPlaying
              ? Math.max(0, Math.min(100, progress * 100))
              : 100
            fillWidth = `${pct}%`
          }

          return (
            <button
              key={i}
              type="button"
              onClick={() => onSelectSlide(i)}
              aria-label={`Jump to slide ${i + 1}`}
              className="group py-1 cursor-pointer focus:outline-none"
            >
              <span className={`block h-[3px] w-full rounded-full overflow-hidden ${trackBg}`}>
                <span
                  className={`block h-full rounded-full transition-[width] duration-75 ${
                    isCurrent ? fillBg : isCompleted ? completedBg : "bg-transparent"
                  }`}
                  style={{ width: fillWidth }}
                />
              </span>
            </button>
          )
        })}
      </div>

      {isPausedByHold && (
        <span
          className={`text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full font-bold shrink-0 ${
            isLight
              ? "bg-black/10 text-[#111114]"
              : "bg-white/15 text-white"
          }`}
        >
          Hold
        </span>
      )}

      <button
        type="button"
        onClick={onToggleAutoPlay}
        aria-label={isAutoPlaying ? "Pause story auto-advance" : "Play story auto-advance"}
        title={isAutoPlaying ? "Pause auto-advance (Space)" : "Play auto-advance (Space)"}
        className={`h-6 w-6 rounded-full border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
          isLight
            ? "border-black/15 bg-black/5 hover:bg-black/10 text-[#111114]"
            : "border-white/20 bg-white/10 hover:bg-white/20 text-white"
        }`}
      >
        {isAutoPlaying && !isPausedByHold ? (
          <Pause className="h-2.5 w-2.5" />
        ) : (
          <Play className="h-2.5 w-2.5 ml-0.5" />
        )}
      </button>
    </div>
  )
}

interface SlideNavigationProps {
  currentSlide: number
  totalSlides: number
  onNext: () => void
  onPrev: () => void
}

export function SlideNavigation({
  currentSlide,
  totalSlides,
  onNext,
  onPrev,
}: SlideNavigationProps) {
  const formattedCurrent = String(currentSlide + 1).padStart(2, "0")
  const formattedTotal = String(totalSlides).padStart(2, "0")

  return (
    <div className="w-full max-w-[440px] mx-auto mt-2.5 flex items-center justify-between gap-3 px-1">
      <Button
        type="button"
        variant="outline"
        onClick={onPrev}
        disabled={currentSlide === 0}
        aria-label="Previous slide"
        className="h-9 px-3.5 rounded-full border-white/15 bg-white/[0.06] hover:bg-white/[0.14] hover:text-white focus-visible:text-white text-white disabled:opacity-30 cursor-pointer"
      >
        <ChevronLeft className="h-4 w-4" />
        <span className="text-xs font-semibold">Prev</span>
      </Button>

      <div className="text-center leading-tight">
        <p className="text-xs font-mono text-white tabular-nums tracking-widest">
          {formattedCurrent} <span className="text-white/40">/</span> {formattedTotal}
        </p>
        <p className="text-[10px] font-mono text-white/50 hidden sm:block">
          ← → navigate · hold to pause · space
        </p>
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={onNext}
        disabled={currentSlide === totalSlides - 1}
        aria-label="Next slide"
        className="h-9 px-3.5 rounded-full border-white/15 bg-white/[0.06] hover:bg-white/[0.14] hover:text-white focus-visible:text-white text-white disabled:opacity-30 cursor-pointer"
      >
        <span className="text-xs font-semibold">Next</span>
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  )
}
