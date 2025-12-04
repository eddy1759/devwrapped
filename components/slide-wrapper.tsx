"use client"

import type { ReactNode } from "react"

interface SlideWrapperProps {
  children: ReactNode
  className?: string
}

export function SlideWrapper({ children, className = "" }: SlideWrapperProps) {
  return (
    <div
      className={`bg-card rounded-2xl p-8 min-h-[500px] flex flex-col justify-center border border-border shadow-2xl animate-in fade-in slide-in-from-right-4 duration-500 ${className}`}
    >
      {children}
    </div>
  )
}
