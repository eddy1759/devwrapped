export interface GitHubUser {
  id: number
  login: string
  name: string | null
  avatar_url: string
  html_url: string
  public_repos: number
  followers: number
  following: number
  created_at: string
}

export interface GitHubStats {
  username: string
  totalCommits: number
  totalRepos: number
  totalLinesAdded: number
  totalLinesDeleted: number
  // Updated: topLanguages now reflects bytes, not just repo count
  topLanguages: Array<{ 
    name: string
    percentage: number
    color: string 
  }>
  peakHour: number
  hourlyActivity: Array<{ hour: string; commits: number }>;
  isNightOwl: boolean
  commitMessages: Array<{ message: string; count: number }>
  pullRequestsOpened: number
  pullRequestsMerged: number
  issuesClosed: number
  starsReceived: number
  longestStreak: number
  mostActiveDay: string
  // New: Explicit framework detection from backend
  detectedFramework: {
    name: string
    emoji: string
  }
  // Updated: Repos now include star counts
  topRepos: Array<{ 
    name: string
    language: string
    stars: number 
  }>
}

export interface WrappedData {
  user: GitHubUser
  stats: GitHubStats
}
