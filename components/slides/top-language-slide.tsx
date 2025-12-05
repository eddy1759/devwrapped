"use client"

import { SlideWrapper } from "@/components/slide-wrapper"
import { Code2 } from "lucide-react"
import type { GitHubUser, GitHubStats } from "@/lib/types"

interface TopLanguageSlideProps {
  user?: GitHubUser
  stats?: GitHubStats
}

export function TopLanguageSlide({ stats }: TopLanguageSlideProps) {
  const languages = (stats?.topLanguages || []).filter(l => l.percentage > 0)
  const topLanguage = languages[0]?.name || "Code"
  const topPercentage = languages[0]?.percentage || 0

  return (
    <SlideWrapper className="text-center">
      <div className="h-full flex flex-col items-center justify-center space-y-8 w-full max-w-md">
        
        <div className="flex items-center gap-2 text-primary/80 bg-primary/10 px-4 py-1.5 rounded-full">
          <Code2 className="h-4 w-4" />
          <span className="text-xs font-mono uppercase tracking-widest font-bold">Top Languages</span>
        </div>

        <div className="space-y-4 animate-in zoom-in duration-500">
           <div className="relative inline-block">
              <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 to-accent/20 rounded-full blur-xl opacity-50"></div>
              <h2 className="relative text-5xl md:text-6xl font-black text-foreground">{topLanguage}</h2>
           </div>
           <p className="text-xl text-muted-foreground">
             is your native tongue <span className="text-primary font-bold">({topPercentage}%)</span>
           </p>
        </div>

        <div className="w-full space-y-4 pt-6">
          {languages.map((lang, i) => (
            <div key={lang.name} className="space-y-2">
              <div className="flex justify-between text-sm font-medium">
                <span className="flex items-center gap-2">
                   <span className="text-muted-foreground text-xs w-4">#{i + 1}</span>
                   {lang.name}
                </span>
                <span className="text-muted-foreground">{lang.percentage}%</span>
              </div>
              <div className="h-3 bg-secondary/50 rounded-full overflow-hidden p-[2px]">
                <div
                  className={`h-full ${lang.color} rounded-full transition-all duration-1000 ease-out`}
                  style={{ width: `${lang.percentage}%` }}
                />
              </div>
            </div>
          ))}
          {languages.length === 0 && <p className="text-muted-foreground">No language data available</p>}
        </div>

        <p className="text-xs text-muted-foreground/50 font-mono pt-4">{"// your polyglot journey"}</p>
      </div>
    </SlideWrapper>
  )
}