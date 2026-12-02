"use client"

interface AmbientBackdropProps {
  primaryGlow?: string
  secondaryGlow?: string
  tertiaryGlow?: string
}

export function AmbientBackdrop({
  primaryGlow = "#10B981",
  secondaryGlow = "#7C3AED",
  tertiaryGlow = "#06B6D4",
}: AmbientBackdropProps) {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      {/* Top-right primary liquid aurora orb */}
      <div
        className="absolute -top-44 right-[-10%] h-[620px] w-[620px] rounded-full opacity-30 blur-[140px] transition-colors duration-700 animate-float-slow"
        style={{ background: `radial-gradient(circle, ${primaryGlow} 0%, transparent 68%)` }}
      />

      {/* Bottom-left secondary aurora orb */}
      <div
        className="absolute -bottom-52 left-[-10%] h-[640px] w-[640px] rounded-full opacity-28 blur-[150px] transition-colors duration-700"
        style={{ background: `radial-gradient(circle, ${secondaryGlow} 0%, transparent 68%)` }}
      />

      {/* Mid-canvas harmonic bridge orb */}
      <div
        className="absolute top-1/3 left-1/2 h-[440px] w-[760px] -translate-x-1/2 rounded-full opacity-18 blur-[160px] transition-colors duration-700"
        style={{ background: `radial-gradient(circle, ${tertiaryGlow} 0%, transparent 70%)` }}
      />

      {/* Fine silk noise texture */}
      <div className="mesh-grain absolute inset-0" />

      {/* Subtle OLED vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(6, 7, 11, 0.86) 100%)",
        }}
      />
    </div>
  )
}
