"use client"

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react"
import { Button } from "@/components/ui/button"

interface StoryProgressBarProps {
  currentSlide: number
  totalSlides: number
  isAutoPlaying: boolean
  isLight?: boolean
  onToggleAutoPlay: () => void
  onSelectSlide: (index: number) => void
}

export function StoryProgressBar({
  currentSlide,
  totalSlides,
  isAutoPlaying,
  isLight = false,
  onToggleAutoPlay,
  onSelectSlide,
}: StoryProgressBarProps) {
  return (
    <div className="w-full flex items-center gap-2">
      <div
        className="flex-1 grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${totalSlides}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: totalSlides }).map((_, i) => {
          const isCompleted = i < currentSlide
          const isCurrent = i === currentSlide

          const barClass = isLight
            ? isCurrent
              ? "bg-[#111114]"
              : isCompleted
                ? "bg-[#111114]/65 group-hover:bg-[#111114]/85"
                : "bg-[#111114]/15 group-hover:bg-[#111114]/35"
            : isCurrent
              ? "bg-white shadow-[0_0_10px_rgba(255,255,255,0.65)]"
              : isCompleted
                ? "bg-white/70 group-hover:bg-white/90"
                : "bg-white/20 group-hover:bg-white/40"

          return (
            <button
              key={i}
              type="button"
              onClick={() => onSelectSlide(i)}
              aria-label={`Jump to slide ${i + 1}`}
              className="group py-1 cursor-pointer focus:outline-none"
            >
              <span className={`block h-[3px] w-full rounded-full transition-all duration-300 ${barClass}`} />
            </button>
          )
        })}
      </div>

      <button
        type="button"
        onClick={onToggleAutoPlay}
        aria-label={isAutoPlaying ? "Pause story auto-advance" : "Play story auto-advance"}
        title={isAutoPlaying ? "Pause auto-advance (Space)" : "Play auto-advance (Space)"}
        className={`h-7 w-7 rounded-full border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
          isLight
            ? "border-black/15 bg-black/5 hover:bg-black/10 text-[#111114]"
            : "border-white/20 bg-white/10 hover:bg-white/20 text-white"
        }`}
      >
        {isAutoPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 ml-0.5" />}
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
    <div className="w-full max-w-[480px] mx-auto mt-4 flex items-center justify-between gap-4 px-1">
      <Button
        type="button"
        variant="outline"
        onClick={onPrev}
        disabled={currentSlide === 0}
        aria-label="Previous slide"
        className="min-h-11 px-4 rounded-full border-white/15 bg-white/[0.06] hover:bg-white/[0.14] hover:text-white focus-visible:text-white text-white disabled:opacity-30 cursor-pointer"
      >
        <ChevronLeft className="h-4 w-4" />
        <span className="text-xs font-semibold">Prev</span>
      </Button>

      <div className="text-center space-y-0.5">
        <p className="text-xs font-mono text-white tabular-nums tracking-widest">
          {formattedCurrent} <span className="text-white/40">/</span> {formattedTotal}
        </p>
        <p className="text-[10px] font-mono text-white/45 hidden sm:block">
          ← → navigate · space pause
        </p>
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={onNext}
        disabled={currentSlide === totalSlides - 1}
        aria-label="Next slide"
        className="min-h-11 px-4 rounded-full border-white/15 bg-white/[0.06] hover:bg-white/[0.14] hover:text-white focus-visible:text-white text-white disabled:opacity-30 cursor-pointer"
      >
        <span className="text-xs font-semibold">Next</span>
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  )
}
