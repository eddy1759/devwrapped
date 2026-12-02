"use client"

import Link from "next/link"
import {
  Globe,
  History,
  Layers,
  LayoutGrid,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  Swords,
  Terminal,
} from "lucide-react"

export type ViewMode = "story" | "overview"

interface TopBarProps {
  username: string
  year: number
  isAuthenticated: boolean
  isSessionUser: boolean
  viewMode: ViewMode
  isRefreshing: boolean
  onViewModeChange: (mode: ViewMode) => void
  onYearChange: (year: number) => void
  onOpenYoy?: () => void
  onRefresh: () => void
  onSearchAnother: () => void
  onLogout: () => void
}

export function TopBar({
  username,
  year,
  isAuthenticated,
  isSessionUser,
  viewMode,
  isRefreshing,
  onViewModeChange,
  onYearChange,
  onOpenYoy,
  onRefresh,
  onSearchAnother,
  onLogout,
}: TopBarProps) {
  const currentYear = new Date().getFullYear()
  const years = [currentYear, currentYear - 1, currentYear - 2]

  return (
    <header className="w-full max-w-5xl mx-auto px-4 pt-4 pb-2 flex flex-wrap items-center justify-between gap-2.5">
      {/* Left: Brand & Active Handle */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onSearchAnother}
          className="flex items-center gap-2 group cursor-pointer focus:outline-none"
          title="Return to search"
        >
          <div className="h-8 w-8 rounded-full bg-[#1ED760]/15 border border-[#1ED760]/40 flex items-center justify-center text-[#1ED760] group-hover:bg-[#1ED760]/25 transition-colors">
            <Terminal className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold tracking-tight text-white hidden sm:inline">
            Dev<span className="font-serif italic text-[#1ED760] font-normal text-base">Wrapped</span>
          </span>
        </button>

        <div className="h-4 w-px bg-white/15 hidden sm:block" />

        <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-mono text-white">
          {isAuthenticated ? (
            <Lock className="h-3 w-3 text-[#1ED760]" aria-label="Authenticated private + public scope" />
          ) : (
            <Globe className="h-3 w-3 text-[#1ED760]" aria-label="Public profile scope" />
          )}
          <span>@{username}</span>
        </div>
      </div>

      {/* Right: Year Switcher, YoY, Compare, View Mode Toggle, Actions */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {/* Year Pills */}
        <div className="inline-flex rounded-full border border-white/15 bg-white/[0.06] p-0.5">
          {years.map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => yr !== year && onYearChange(yr)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-mono transition-colors cursor-pointer ${
                yr === year
                  ? "bg-[#1ED760] text-[#05140A] font-bold"
                  : "text-white/70 hover:text-white"
              }`}
            >
              {yr}
            </button>
          ))}
        </div>

        {/* Year-over-Year Modal Trigger */}
        {year > 2020 && onOpenYoy && (
          <button
            type="button"
            onClick={onOpenYoy}
            className="h-8 px-2.5 rounded-full border border-violet-400/35 bg-violet-500/15 hover:bg-violet-500/25 inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-violet-200 transition-colors cursor-pointer"
            title={`Compare ${year} vs ${year - 1}`}
          >
            <History className="h-3.5 w-3.5" />
            <span>vs {year - 1}</span>
          </button>
        )}

        {/* Head-to-Head Compare Link */}
        <Link
          href={`/vs/${encodeURIComponent(username)}/${username.toLowerCase() === "torvalds" ? "eddy1759" : "torvalds"}?year=${year}`}
          className="h-8 px-2.5 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-[#1ED760] transition-colors"
          title="Head-to-Head Compare"
        >
          <Swords className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Compare</span>
        </Link>

        {/* Story / Overview Toggle */}
        <div className="inline-flex rounded-full border border-white/15 bg-white/[0.06] p-0.5">
          <button
            type="button"
            onClick={() => onViewModeChange("story")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs transition-colors cursor-pointer ${
              viewMode === "story"
                ? "bg-white text-[#08090E] font-bold"
                : "text-white/70 hover:text-white"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Story</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange("overview")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs transition-colors cursor-pointer ${
              viewMode === "overview"
                ? "bg-white text-[#08090E] font-bold"
                : "text-white/70 hover:text-white"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Overview</span>
          </button>
        </div>

        {/* Refresh */}
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          aria-label="Refresh telemetry"
          title="Refresh telemetry"
          className="h-8 w-8 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/[0.14] flex items-center justify-center text-white/75 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin text-[#1ED760]" : ""}`} />
        </button>

        {/* Lookup another handle */}
        <button
          type="button"
          onClick={onSearchAnother}
          aria-label="Look up another GitHub user"
          title="Look up another GitHub user"
          className="h-8 px-2.5 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/[0.14] inline-flex items-center gap-1.5 text-xs text-white/75 hover:text-white transition-colors cursor-pointer"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Switch</span>
        </button>

        {isSessionUser && (
          <button
            type="button"
            onClick={onLogout}
            aria-label="Sign out"
            title="Sign out"
            className="h-8 w-8 rounded-full border border-white/15 bg-white/[0.06] hover:bg-rose-500/20 hover:border-rose-400/40 flex items-center justify-center text-white/75 hover:text-rose-300 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </header>
  )
}
