import type { Metadata } from "next"
import { AmbientBackdrop } from "@/components/ambient-backdrop"
import { CompareView } from "@/components/compare-view"

interface ComparePageProps {
  params: Promise<{ userA: string; userB: string }>
  searchParams: Promise<{ year?: string }>
}

export async function generateMetadata({ params }: ComparePageProps): Promise<Metadata> {
  const { userA, userB } = await params
  const handleA = decodeURIComponent(userA)
  const handleB = decodeURIComponent(userB)
  return {
    title: `@${handleA} vs @${handleB} — DevWrapped`,
    description: `Head-to-head GitHub Wrapped comparison between @${handleA} and @${handleB}.`,
  }
}

export default async function ComparePage({ params, searchParams }: ComparePageProps) {
  const { userA, userB } = await params
  const resolvedSearch = await searchParams
  const currentYear = new Date().getFullYear()
  const rawYear = Number(resolvedSearch.year)
  const year =
    Number.isFinite(rawYear) && rawYear >= 2020 && rawYear <= currentYear
      ? Math.floor(rawYear)
      : currentYear

  return (
    <main className="relative min-h-screen bg-background overflow-x-hidden">
      <AmbientBackdrop />
      <CompareView
        initialUserA={decodeURIComponent(userA)}
        initialUserB={decodeURIComponent(userB)}
        initialYear={year}
      />
    </main>
  )
}
