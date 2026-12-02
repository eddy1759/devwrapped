export interface GitHubUser {
  id: number
  login: string
  name: string | null
  bio: string | null
  avatar_url: string
  html_url: string
  location: string | null
  company: string | null
  public_repos: number
  followers: number
  following: number
  created_at: string
}

export interface ContributionDay {
  date: string
  count: number
  level: 0 | 1 | 2 | 3 | 4
}

export interface MonthlyStat {
  month: string
  shortMonth: string
  contributions: number
}

export interface WeekdayStat {
  day: string
  shortDay: string
  contributions: number
  percentage: number
}

export interface LanguageStat {
  name: string
  percentage: number
  bytes: number
  color: string
}

export interface TopRepoStat {
  name: string
  fullName: string
  description: string | null
  url: string
  language: string
  stars: number
  forks: number
}

export interface CommitDiscipline {
  score: number
  grade: "S" | "A" | "B" | "C"
  conventionalRatio: number
  avgLength: number
  totalAnalyzed: number
  topMessages: Array<{ message: string; count: number; isVague: boolean }>
  notableCommit: string | null
}

export interface DeveloperArchetype {
  title: string
  subtitle: string
  rankLabel: string
  percentileLabel: string
}

export interface DetectedStack {
  name: string
  category: string
  iconKey: string
}

export interface GitHubStats {
  year: number
  username: string
  isAuthenticated: boolean
  totalContributions: number
  totalCommits: number
  privateContributions: number
  totalRepos: number
  activeReposCount: number
  activeDays: number
  activeRate: number
  dailyAverage: number
  longestStreak: number
  longestStreakRange: { start: string; end: string } | null
  currentStreak: number
  bestMonth: { name: string; contributions: number }
  bestDay: { date: string; count: number } | null
  monthlyActivity: MonthlyStat[]
  weekdayActivity: WeekdayStat[]
  weekendPercentage: number
  contributionCalendar: ContributionDay[]
  topLanguages: LanguageStat[]
  polyglotCount: number
  peakHour: number
  peakWindowLabel: string
  chronotype: { label: string; description: string }
  hourlyActivity: Array<{ hour: string; commits: number }>
  isNightOwl: boolean
  mostActiveDay: string
  commitDiscipline: CommitDiscipline
  topRepos: TopRepoStat[]
  detectedStack: DetectedStack
  archetype: DeveloperArchetype
  pullRequestsOpened: number
  pullRequestsMerged: number
  pullRequestReviews: number
  issuesCount: number
  starsReceived: number
  forksReceived: number
  estimatedLinesChanged: {
    added: number
    deleted: number
  }
}

export interface WrappedData {
  user: GitHubUser
  stats: GitHubStats
}

export interface CompareMetric {
  key: string
  label: string
  leftValue: number
  rightValue: number
  suffix?: string
  winner: "left" | "right" | "tie"
}

export interface CompareResponse {
  year: number
  left: WrappedData
  right: WrappedData
  scoreboard: CompareMetric[]
  score: {
    left: number
    right: number
  }
  winner: "left" | "right" | "tie"
}
