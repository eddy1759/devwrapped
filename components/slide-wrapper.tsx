"use client"

import type { ReactNode } from "react"
import type { SlideMotif, SlideTheme } from "@/lib/slide-themes"

interface SlideWrapperProps {
  children: ReactNode
  theme: SlideTheme
  progressHeader?: ReactNode
  eyebrow?: string
  eyebrowIcon?: ReactNode
  chapter?: string
  className?: string
}

function SlideMotifLayer({ motif, accent, isLight }: { motif: SlideMotif; accent: string; isLight: boolean }) {
  const strokeColor = isLight ? "rgba(17, 17, 20, 0.08)" : "rgba(255, 255, 255, 0.1)"
  const accentStroke = accent

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Soft top-right luminous orb */}
      <div
        className="absolute -top-24 -right-24 h-64 w-64 rounded-full blur-3xl opacity-30"
        style={{ background: accent }}
      />
      {/* Soft bottom-left counter glow */}
      <div
        className="absolute -bottom-28 -left-24 h-64 w-64 rounded-full blur-3xl opacity-20"
        style={{ background: accent }}
      />

      {motif === "rings" && (
        <svg className="absolute -right-20 -bottom-20 w-80 h-80 opacity-30" viewBox="0 0 300 300" fill="none">
          <circle cx="150" cy="150" r="60" stroke={accentStroke} strokeWidth="1.5" strokeOpacity="0.4" />
          <circle cx="150" cy="150" r="98" stroke={strokeColor} strokeWidth="1.5" />
          <circle cx="150" cy="150" r="136" stroke={accentStroke} strokeWidth="1" strokeOpacity="0.25" />
        </svg>
      )}

      {motif === "waves" && (
        <svg className="absolute inset-x-0 bottom-0 w-full h-44 opacity-25" viewBox="0 0 480 180" fill="none" preserveAspectRatio="none">
          <path d="M0 120 C110 60, 210 160, 330 95 C400 55, 445 90, 480 70" stroke={accentStroke} strokeWidth="2" />
          <path d="M0 148 C130 92, 230 175, 360 118 C420 92, 455 112, 480 100" stroke={strokeColor} strokeWidth="1.5" />
        </svg>
      )}

      {motif === "ribbons" && (
        <svg className="absolute -top-10 -left-16 w-96 h-96 opacity-25" viewBox="0 0 360 360" fill="none">
          <path d="M-20 80 C80 20, 160 180, 280 90" stroke={accentStroke} strokeWidth="18" strokeLinecap="round" strokeOpacity="0.2" />
          <path d="M-10 155 C110 95, 190 250, 330 160" stroke={strokeColor} strokeWidth="10" strokeLinecap="round" />
        </svg>
      )}

      {motif === "arcs" && (
        <svg className="absolute -top-16 -right-16 w-72 h-72 opacity-25" viewBox="0 0 260 260" fill="none">
          <path d="M40 220 A160 160 0 0 1 220 40" stroke={accentStroke} strokeWidth="2.5" strokeOpacity="0.45" />
          <path d="M80 220 A120 120 0 0 1 220 80" stroke={strokeColor} strokeWidth="1.5" />
        </svg>
      )}

      {motif === "bars" && (
        <svg className="absolute right-4 bottom-6 w-48 h-48 opacity-20" viewBox="0 0 180 180" fill="none">
          <rect x="20" y="90" width="16" height="80" rx="8" fill={accentStroke} fillOpacity="0.35" />
          <rect x="52" y="55" width="16" height="115" rx="8" fill={strokeColor} />
          <rect x="84" y="30" width="16" height="140" rx="8" fill={accentStroke} fillOpacity="0.45" />
          <rect x="116" y="70" width="16" height="100" rx="8" fill={strokeColor} />
        </svg>
      )}

      {motif === "stripes" && (
        <svg className="absolute inset-0 w-full h-full opacity-35" viewBox="0 0 480 640" fill="none" preserveAspectRatio="none">
          <line x1="-40" y1="540" x2="260" y2="660" stroke={accentStroke} strokeWidth="1.5" strokeOpacity="0.25" />
          <line x1="220" y1="-20" x2="520" y2="120" stroke={strokeColor} strokeWidth="1.5" />
        </svg>
      )}

      {motif === "grid" && (
        <div
          className="absolute inset-0 opacity-20"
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
  className = "",
}: SlideWrapperProps) {
  const textClass = theme.isLight ? "text-[#111114]" : "text-white"
  const chapterClass = theme.isLight ? "text-zinc-600" : "text-white/60"
  const borderClass = theme.isLight ? "border-black/10" : "border-white/12"
  const pillStyle = theme.isLight
    ? {
        backgroundColor: "rgba(17, 17, 20, 0.07)",
        borderColor: "rgba(17, 17, 20, 0.14)",
        color: theme.accent,
      }
    : {
        backgroundColor: "rgba(255, 255, 255, 0.09)",
        borderColor: "rgba(255, 255, 255, 0.16)",
        color: theme.accent,
      }

  return (
    <section
      className={`wrapped-stage-shadow rounded-[28px] p-5 sm:p-7 min-h-[590px] sm:min-h-[630px] flex flex-col justify-between relative overflow-hidden animate-atelier-in ${textClass} ${className}`}
      style={{
        background: `linear-gradient(155deg, ${theme.bgStart} 0%, ${theme.bgEnd} 100%)`,
        border: theme.isLight
          ? "1px solid rgba(17, 17, 20, 0.12)"
          : "1px solid rgba(255, 255, 255, 0.14)",
      }}
    >
      <SlideMotifLayer motif={theme.motif} accent={theme.accent} isLight={theme.isLight} />

      <div className="relative z-10 space-y-3">
        {progressHeader}

        {(eyebrow || chapter) && (
          <div className={`flex items-center justify-between gap-2 pb-3 border-b ${borderClass}`}>
            {eyebrow ? (
              <div
                className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-mono uppercase tracking-[0.15em] font-semibold"
                style={pillStyle}
              >
                {eyebrowIcon}
                <span>{eyebrow}</span>
              </div>
            ) : (
              <span />
            )}
            {chapter && (
              <span className={`text-[11px] font-mono uppercase tracking-widest tabular-nums ${chapterClass}`}>
                {chapter}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Main slide body */}
      <div className="relative z-10 flex-1 flex flex-col justify-center py-3">{children}</div>
    </section>
  )
}
