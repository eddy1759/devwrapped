"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

interface SlideNavigationProps {
  currentSlide: number
  totalSlides: number
  onNext: () => void
  onPrev: () => void
  onDotClick: (index: number) => void
}

export function SlideNavigation({ currentSlide, totalSlides, onNext, onPrev, onDotClick }: SlideNavigationProps) {
  return (
    <div className="p-6 flex items-center justify-between">
      <Button
        variant="ghost"
        size="icon"
        onClick={onPrev}
        disabled={currentSlide === 0}
        className="text-foreground/70 hover:text-foreground hover:bg-secondary"
      >
        <ChevronLeft className="h-6 w-6" />
        <span className="sr-only">Previous slide</span>
      </Button>

      <div className="flex gap-2">
        {Array.from({ length: totalSlides }).map((_, i) => (
          <button
            key={i}
            onClick={() => onDotClick(i)}
            className={`w-2 h-2 rounded-full transition-all ${
              i === currentSlide ? "bg-primary w-6" : "bg-foreground/30 hover:bg-foreground/50"
            }`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={onNext}
        disabled={currentSlide === totalSlides - 1}
        className="text-foreground/70 hover:text-foreground hover:bg-secondary"
      >
        <ChevronRight className="h-6 w-6" />
        <span className="sr-only">Next slide</span>
      </Button>
    </div>
  )
}
