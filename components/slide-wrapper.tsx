"use client"

import { useEffect, useState, type ReactNode } from "react"
import type { SlideMotif, SlideTheme } from "@/lib/slide-themes"

interface SlideWrapperProps {
  children: ReactNode
  theme: SlideTheme
  progressHeader?: ReactNode
  eyebrow?: string
  eyebrowIcon?: ReactNode
  chapter?: string
  teaser?: string
  teaserSub?: string
  skipIntro?: boolean
  nextAccent?: string
  autoHeight?: boolean
  className?: string
}

function SlideMotifLayer({ motif, accent, isLight }: { motif: SlideMotif; accent: string; isLight: boolean }) {
  const strokeColor = isLight ? "rgba(9, 9, 11, 0.08)" : "rgba(255, 255, 255, 0.14)"

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {motif === "rings" && (
        <svg className="absolute -right-24 -bottom-24 w-88 h-88 opacity-45" viewBox="0 0 320 320" fill="none">
          <circle cx="160" cy="160" r="68" stroke={accent} strokeWidth="1.5" strokeOpacity="0.45" />
          <circle cx="160" cy="160" r="108" stroke={strokeColor} strokeWidth="1.5" />
          <circle cx="160" cy="160" r="146" stroke={accent} strokeWidth="1" strokeOpacity="0.3" />
        </svg>
      )}

      {motif === "waves" && (
        <svg className="absolute inset-x-0 bottom-0 w-full h-48 opacity-40" viewBox="0 0 480 180" fill="none" preserveAspectRatio="none">
          <path d="M0 120 C110 55, 210 165, 330 92 C400 50, 445 92, 480 68" stroke={accent} strokeWidth="2.5" strokeOpacity="0.55" />
          <path d="M0 150 C130 95, 230 175, 360 116 C420 90, 455 112, 480 98" stroke={strokeColor} strokeWidth="1.5" />
        </svg>
      )}

      {motif === "ribbons" && (
        <svg className="absolute -top-12 -left-16 w-96 h-96 opacity-40" viewBox="0 0 360 360" fill="none">
          <path d="M-20 80 C80 20, 160 180, 280 90" stroke={accent} strokeWidth="22" strokeLinecap="round" strokeOpacity="0.18" />
          <path d="M-10 155 C110 95, 190 250, 330 160" stroke={strokeColor} strokeWidth="10" strokeLinecap="round" />
        </svg>
      )}

      {motif === "arcs" && (
        <svg className="absolute -top-16 -right-16 w-72 h-72 opacity-40" viewBox="0 0 260 260" fill="none">
          <path d="M40 220 A160 160 0 0 1 220 40" stroke={accent} strokeWidth="2.5" strokeOpacity="0.5" />
          <path d="M80 220 A120 120 0 0 1 220 80" stroke={strokeColor} strokeWidth="1.5" />
        </svg>
      )}

      {motif === "bars" && (
        <svg className="absolute right-4 bottom-6 w-48 h-48 opacity-25" viewBox="0 0 180 180" fill="none">
          <rect x="20" y="90" width="16" height="80" rx="8" fill={accent} fillOpacity="0.4" />
          <rect x="52" y="55" width="16" height="115" rx="8" fill={strokeColor} />
          <rect x="84" y="30" width="16" height="140" rx="8" fill={accent} fillOpacity="0.5" />
          <rect x="116" y="70" width="16" height="100" rx="8" fill={strokeColor} />
        </svg>
      )}

      {motif === "stripes" && (
        <svg className="absolute inset-0 w-full h-full opacity-45" viewBox="0 0 480 640" fill="none" preserveAspectRatio="none">
          <line x1="-40" y1="540" x2="260" y2="660" stroke={accent} strokeWidth="1.5" strokeOpacity="0.28" />
          <line x1="220" y1="-20" x2="520" y2="120" stroke={strokeColor} strokeWidth="1.5" />
        </svg>
      )}

      {motif === "grid" && (
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage: `radial-gradient(${strokeColor} 1px, transparent 1px)`,
            backgroundSize: "20px 20px",
          }}
        />
      )}
    </div>
  )
}

export function SlideWrapper({
  children,
  theme,
  progressHeader,
  eyebrow,
  eyebrowIcon,
  chapter,
  teaser,
  teaserSub,
  skipIntro = false,
  nextAccent,
  autoHeight = false,
  className = "",
}: SlideWrapperProps) {
  const shouldAnimateTeaser = Boolean(!skipIntro && teaser)
  const [revealed, setRevealed] = useState<boolean>(() => !shouldAnimateTeaser)

  useEffect(() => {
    if (!shouldAnimateTeaser) {
      setRevealed(true)
      return
    }
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      setRevealed(true)
      return
    }
    setRevealed(false)
    const timer = setTimeout(() => {
      setRevealed(true)
    }, 900)
    return () => clearTimeout(timer)
  }, [shouldAnimateTeaser, teaser])

  const textClass = theme.isLight ? "text-[#0B0C0E]" : "text-white"
  const chapterClass = theme.isLight ? "text-[#0B0C0E]/75 font-semibold" : "text-white/75"

  const pillStyle = theme.isLight
    ? {
        backgroundColor: "rgba(255, 255, 255, 0.80)",
        borderColor: "rgba(11, 12, 14, 0.16)",
        color: "#0B0C0E",
      }
    : {
        backgroundColor: "rgba(0, 0, 0, 0.25)",
        borderColor: "rgba(255, 255, 255, 0.26)",
        color: "#FFFFFF",
      }

  const sizeClasses = autoHeight
    ? "min-h-[540px]"
    : "h-[min(560px,calc(100svh-148px))] min-h-[480px]"

  return (
    <section
      onClick={() => {
        if (!revealed) setRevealed(true)
      }}
      className={`wrapped-stage-shadow rounded-[28px] p-4 sm:p-5 ${sizeClasses} flex flex-col justify-between relative overflow-hidden animate-atelier-in ${textClass} ${className}`}
      style={{
        background: theme.meshBackground,
        border: theme.isLight
          ? "1.5px solid rgba(11, 12, 14, 0.16)"
          : "1px solid rgba(255, 255, 255, 0.22)",
      }}
    >
      {/* Silk grain layer eliminates radial gradient banding */}
      <div className="mesh-grain pointer-events-none absolute inset-0" aria-hidden="true" />
      <SlideMotifLayer motif={theme.motif} accent={theme.accent} isLight={theme.isLight} />

      <div className="relative z-10 space-y-2.5 shrink-0">
        {progressHeader}

        {(eyebrow || chapter) && (
          <div className="flex items-center justify-between gap-2 pt-0.5">
            {eyebrow ? (
              <div
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-[0.14em] font-bold backdrop-blur-md"
                style={pillStyle}
              >
                <span style={{ color: theme.accent }}>{eyebrowIcon}</span>
                <span>{eyebrow}</span>
              </div>
            ) : (
              <span />
            )}
            {chapter && (
              <span className={`text-[10px] font-mono uppercase tracking-widest tabular-nums ${chapterClass}`}>
                {chapter}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Main slide body: pre-insight teaser beat -> animated insight reveal */}
      <div
        className={`relative z-10 flex-1 flex flex-col justify-center py-2 ${
          autoHeight ? "" : "overflow-hidden"
        }`}
      >
        {!revealed ? (
          <div className="w-full flex flex-col items-center justify-center text-center px-3 space-y-3 animate-teaser-in">
            <h2
              className={`font-display text-3xl sm:text-4xl font-black tracking-tight leading-[1.05] ${
                theme.isLight ? "text-[#0B0C0E]" : "text-white"
              }`}
            >
              {teaser}
            </h2>
            {teaserSub && (
              <p
                className={`text-xs sm:text-sm font-mono font-medium ${
                  theme.isLight ? "text-[#0B0C0E]/75" : "text-white/80"
                }`}
              >
                {teaserSub}
              </p>
            )}
            <div
              className={`w-28 h-1.5 rounded-full overflow-hidden ${
                theme.isLight ? "bg-black/15" : "bg-white/20"
              }`}
            >
              <div
                className="h-full w-1/2 rounded-full animate-shimmer-bar"
                style={{ backgroundColor: theme.accent }}
              />
            </div>
          </div>
        ) : (
          <div className="w-full animate-insight-in">{children}</div>
        )}
      </div>

      {nextAccent && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-2 -right-2 h-10 w-10 rounded-xl rotate-12 opacity-90 border-2"
          style={{
            backgroundColor: nextAccent,
            borderColor: theme.isLight ? "rgba(11, 12, 14, 0.24)" : "rgba(255, 255, 255, 0.28)",
            boxShadow: "-2px -2px 0 rgba(11, 12, 14, 0.25)",
          }}
        />
      )}
    </section>
  )
}
