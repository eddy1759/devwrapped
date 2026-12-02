"use client"

interface AmbientBackdropProps {
  primaryGlow?: string
  secondaryGlow?: string
  tertiaryGlow?: string
}

export function AmbientBackdrop({
  primaryGlow = "#1ED760",
  secondaryGlow = "#8B5CF6",
  tertiaryGlow = "#FF6B4A",
}: AmbientBackdropProps) {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      {/* Architectural dot matrix */}
      <div className="atelier-grid absolute inset-0 opacity-40" />

      {/* Top-right vibrant Spotify aura */}
      <div
        className="absolute -top-44 right-[-12%] h-[580px] w-[580px] rounded-full opacity-25 blur-[135px] transition-colors duration-700 animate-float-slow"
        style={{ background: `radial-gradient(circle, ${primaryGlow} 0%, transparent 70%)` }}
      />

      {/* Bottom-left luminous secondary aura */}
      <div
        className="absolute -bottom-52 left-[-12%] h-[600px] w-[600px] rounded-full opacity-20 blur-[145px] transition-colors duration-700"
        style={{ background: `radial-gradient(circle, ${secondaryGlow} 0%, transparent 70%)` }}
      />

      {/* Center subtle warm depth */}
      <div
        className="absolute top-1/3 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full opacity-12 blur-[155px] transition-colors duration-700"
        style={{ background: `radial-gradient(circle, ${tertiaryGlow} 0%, transparent 70%)` }}
      />

      {/* Edge framing */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 42%, rgba(8, 9, 14, 0.88) 100%)",
        }}
      />
    </div>
  )
}
