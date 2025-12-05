"use client"

import { Github, Sparkles, TreePine, Gift } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SnowfallEffect } from "@/components/snowfall-effect"

export function LoginScreen() {
  const handleGitHubLogin = () => {
    window.location.href = "/api/auth/github"
  }

  return (
    <main className="relative min-h-screen bg-background overflow-hidden">
      <SnowfallEffect />
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-card/80 backdrop-blur-sm border border-border rounded-2xl p-8 shadow-2xl">
            <div className="text-center space-y-6">
              {/* Festive icons */}
              <div className="flex justify-center gap-3 text-primary">
                <TreePine className="h-6 w-6" />
                <Gift className="h-6 w-6 text-accent" />
                <Sparkles className="h-6 w-6" />
              </div>

              {/* Title */}
              <div className="space-y-2">
                <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Your Year in Code</p>
                <h1 className="text-4xl font-bold text-foreground">
                  Dev<span className="text-primary">Wrapped</span>
                </h1>
                <p className="text-xl font-bold text-accent">{new Date().getFullYear()}</p>
              </div>

              {/* Description */}
              <div className="space-y-2 py-2">
                <p className="text-muted-foreground text-balance">
                  Unwrap your coding year! See your commits, top languages, and developer stats.
                </p>
                <p className="text-sm text-muted-foreground/70">
                  Connect your GitHub to generate your personalized wrapped.
                </p>
              </div>

              {/* GitHub Login Button */}
              <Button
                onClick={handleGitHubLogin}
                size="lg"
                className="w-full bg-foreground text-background hover:bg-foreground/90 font-semibold gap-2"
              >
                <Github className="h-5 w-5" />
                Continue with GitHub
              </Button>

              {/* Privacy note */}
              <p className="text-xs text-muted-foreground/50 font-mono">
                We only read your public profile and repo stats.
              </p>

              {/* Decorative code comment */}
              <div className="pt-4 font-mono text-xs text-muted-foreground/30">
                <code>{"// git commit -m 'unwrap my 2024'"}</code>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
