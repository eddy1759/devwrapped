import { buildCacheKey, getCachedWrapped, setCachedWrapped } from "@/lib/db"
import {
  analyzeCommitMessages,
  analyzeContributionCalendar,
  computeArchetype,
  detectDeveloperStack,
  formatHourWindow,
  getChronotype,
  getLanguageColor,
  parseGitHubContributionsHtml,
} from "@/lib/github-analytics"
import type { ContributionDay, GitHubStats, GitHubUser, LanguageStat, WrappedData } from "@/lib/types"

export const USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/

const GQL_LEVEL_MAP: Record<string, 0 | 1 | 2 | 3 | 4> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
}

interface RawRepo {
  name: string
  full_name: string
  description: string | null
  html_url: string
  language: string | null
  stargazers_count?: number
  forks_count?: number
  pushed_at?: string | null
  languages_url: string
  size?: number
  topics?: string[]
  fork?: boolean
}

interface RawPublicEvent {
  type?: string
  created_at?: string
  payload?: { commits?: Array<{ message?: string }> }
}

interface UserBaseSnapshot {
  user: GitHubUser
  repos: RawRepo[]
  events: RawPublicEvent[]
  expiresAt: number
}

const USER_BASE_TTL_MS = 15 * 60 * 1000
const userBaseCache = new Map<string, UserBaseSnapshot>()

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .trim()
}

function parseCompactCount(raw: string): number {
  const clean = raw.trim().toLowerCase().replace(/,/g, "")
  if (clean.endsWith("k")) return Math.round(parseFloat(clean) * 1000) || 0
  if (clean.endsWith("m")) return Math.round(parseFloat(clean) * 1000000) || 0
  return parseInt(clean, 10) || 0
}

async function fetchPublicProfileFallback(
  username: string,
): Promise<{ user: GitHubUser; repos: RawRepo[] }> {
  const encoded = encodeURIComponent(username)
  const htmlHeaders = {
    Accept: "text/html",
    "User-Agent": "DevWrapped/2.0",
  }

  const [profileRes, reposRes] = await Promise.all([
    fetch(`https://github.com/${encoded}`, { headers: htmlHeaders, cache: "no-store" }),
    fetch(`https://github.com/${encoded}?tab=repositories&type=source`, {
      headers: htmlHeaders,
      cache: "no-store",
    }),
  ])

  if (profileRes.status === 404) {
    throw new GitHubApiError("GitHub user not found", 404)
  }
  if (!profileRes.ok) {
    throw new GitHubApiError(
      "GitHub API rate limit reached. Try again shortly or add a GITHUB_TOKEN.",
      429,
    )
  }

  const profileHtml = await profileRes.text()
  const reposHtml = reposRes.ok ? await reposRes.text() : ""

  const ogTitleMatch = profileHtml.match(/<meta[^>]*property="og:title"[^>]*content="([^"]+)"/i)
  const ogTitle = ogTitleMatch ? decodeHtmlEntities(ogTitleMatch[1]) : username
  const nameInParens = ogTitle.match(/^([^\s(]+)\s*\(([^)]+)\)/)
  const login = nameInParens ? nameInParens[1] : username
  const displayName = nameInParens ? nameInParens[2] : null

  const bioMatch =
    profileHtml.match(/class="[^"]*user-profile-bio[^"]*"[^>]*>[\s\S]*?<div[^>]*>([\s\S]*?)<\/div>/i)
  const bio = bioMatch ? decodeHtmlEntities(bioMatch[1].replace(/<[^>]+>/g, "")) || null : null

  const followersMatch = profileHtml.match(
    /tab=followers"[^>]*>[\s\S]*?<span[^>]*class="[^"]*text-bold[^"]*"[^>]*>([^<]+)<\/span>/i,
  )
  const followingMatch = profileHtml.match(
    /tab=following"[^>]*>[\s\S]*?<span[^>]*class="[^"]*text-bold[^"]*"[^>]*>([^<]+)<\/span>/i,
  )
  const repoCounterMatch = profileHtml.match(
    /tab=repositories"[^>]*>[\s\S]*?class="Counter"[^>]*>([^<]+)<\/span>/i,
  )

  const repos: RawRepo[] = []
  if (reposHtml) {
    const liBlocks = reposHtml.split(/<li[^>]*itemprop="owns"[^>]*>/i).slice(1)
    for (const block of liBlocks.slice(0, 30)) {
      const nameMatch = block.match(/itemprop="name codeRepository"[^>]*>([^<]+)<\/a>/i)
      if (!nameMatch) continue
      const repoName = decodeHtmlEntities(nameMatch[1])
      const descMatch = block.match(/itemprop="description"[^>]*>([\s\S]*?)<\/p>/i)
      const langMatch = block.match(/itemprop="programmingLanguage"[^>]*>([^<]+)<\/span>/i)
      const starMatch = block.match(/\/stargazers"[^>]*>[\s\S]*?<\/svg>([\s\S]*?)<\/a>/i)
      const forkMatch = block.match(/\/forks"[^>]*>[\s\S]*?<\/svg>([\s\S]*?)<\/a>/i)
      const pushedMatch = block.match(/<relative-time[^>]*datetime="([^"]+)"/i)

      const stars = starMatch ? parseCompactCount(starMatch[1].replace(/<[^>]+>/g, "")) : 0
      const forks = forkMatch ? parseCompactCount(forkMatch[1].replace(/<[^>]+>/g, "")) : 0
      const isFork = /forked from/i.test(block)

      repos.push({
        name: repoName,
        full_name: `${login}/${repoName}`,
        description: descMatch ? decodeHtmlEntities(descMatch[1].replace(/<[^>]+>/g, "")) : null,
        html_url: `https://github.com/${login}/${repoName}`,
        language: langMatch ? decodeHtmlEntities(langMatch[1]) : null,
        stargazers_count: stars,
        forks_count: forks,
        pushed_at: pushedMatch ? pushedMatch[1] : null,
        languages_url: `https://api.github.com/repos/${login}/${repoName}/languages`,
        size: 100,
        fork: isFork,
      })
    }
  }

  const publicRepos = repoCounterMatch ? parseCompactCount(repoCounterMatch[1]) : repos.length

  return {
    user: {
      id: 0,
      login,
      name: displayName,
      bio,
      avatar_url: `https://avatars.githubusercontent.com/${encodeURIComponent(login)}`,
      html_url: `https://github.com/${encodeURIComponent(login)}`,
      location: null,
      company: null,
      public_repos: publicRepos,
      followers: followersMatch ? parseCompactCount(followersMatch[1]) : 0,
      following: followingMatch ? parseCompactCount(followingMatch[1]) : 0,
      created_at: "",
    },
    repos,
  }
}

export class GitHubApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function fetchGitHubJson<T>(
  url: string,
  headers: Record<string, string>,
  hasOAuthToken: boolean,
): Promise<T | null> {
  const res = await fetch(url, { headers, cache: "no-store" })
  if (res.status === 401 && hasOAuthToken) {
    throw new GitHubApiError("Session expired. Please sign in again.", 401)
  }
  if (res.status === 404) {
    throw new GitHubApiError("GitHub user not found", 404)
  }
  if (res.status === 403 || res.status === 429) {
    const remaining = res.headers.get("x-ratelimit-remaining")
    if (remaining === "0" || res.status === 429) {
      throw new GitHubApiError(
        "GitHub API rate limit reached. Try again shortly or add a GITHUB_TOKEN.",
        429,
      )
    }
    return null
  }
  if (!res.ok) {
    return null
  }
  return (await res.json()) as T
}

export interface FetchWrappedOptions {
  username?: string | null
  year?: number
  tzOffset?: number
  oauthToken?: string | null
  sessionUser?: GitHubUser | null
  forceRefresh?: boolean
}

export async function fetchWrappedForUser(options: FetchWrappedOptions): Promise<WrappedData> {
  const currentYear = new Date().getFullYear()
  const rawYear = Number(options.year)
  const year =
    Number.isFinite(rawYear) && rawYear >= 2020 && rawYear <= currentYear
      ? Math.floor(rawYear)
      : currentYear

  const rawTz = Number(options.tzOffset)
  const tzOffset = Number.isFinite(rawTz) ? Math.max(-840, Math.min(840, Math.round(rawTz))) : 0

  const requestedUsername = options.username?.trim() || ""
  if (requestedUsername && !USERNAME_RE.test(requestedUsername)) {
    throw new GitHubApiError("Invalid GitHub username format.", 400)
  }

  const oauthToken = options.oauthToken || null
  const sessionUser = options.sessionUser || null

  if (!requestedUsername && (!oauthToken || !sessionUser)) {
    throw new GitHubApiError("Unauthorized", 401)
  }

  const targetUsername = (requestedUsername || sessionUser!.login).toLowerCase()
  const isSelfAuth = Boolean(
    oauthToken && sessionUser && sessionUser.login.toLowerCase() === targetUsername,
  )
  const apiToken = oauthToken || process.env.GITHUB_TOKEN || ""
  const cacheKey = buildCacheKey(targetUsername, year, isSelfAuth)

  if (!options.forceRefresh) {
    const cached = await getCachedWrapped<WrappedData>(cacheKey)
    if (cached) {
      return cached
    }
  }

  const headers: Record<string, string> = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "DevWrapped/2.0",
  }
  if (apiToken) {
    headers.Authorization = `Bearer ${apiToken}`
  }
  const searchHeaders: Record<string, string> = {
    ...headers,
    Accept: "application/vnd.github.cloak-preview+json",
  }

  const cachedBase =
    !isSelfAuth && !options.forceRefresh ? userBaseCache.get(targetUsername) : undefined
  const validBase = cachedBase && cachedBase.expiresAt > Date.now() ? cachedBase : null

  // 1. Resolve GitHubUser profile
  let resolvedUser: GitHubUser
  let fallbackRepos: RawRepo[] | null = null
  if (validBase) {
    resolvedUser = validBase.user
  } else if (isSelfAuth && sessionUser && sessionUser.bio !== undefined) {
    resolvedUser = sessionUser
  } else {
    const profileEndpoint = isSelfAuth
      ? "https://api.github.com/user"
      : `https://api.github.com/users/${encodeURIComponent(targetUsername)}`
    try {
      const profileData = await fetchGitHubJson<Record<string, unknown>>(
        profileEndpoint,
        headers,
        Boolean(oauthToken),
      )
      if (!profileData) {
        throw new GitHubApiError("GitHub user not found", 404)
      }
      resolvedUser = {
        id: Number(profileData.id),
        login: String(profileData.login),
        name: (profileData.name as string | null) ?? null,
        bio: (profileData.bio as string | null) ?? null,
        avatar_url: String(profileData.avatar_url),
        html_url: String(profileData.html_url),
        location: (profileData.location as string | null) ?? null,
        company: (profileData.company as string | null) ?? null,
        public_repos: Number(profileData.public_repos ?? 0),
        followers: Number(profileData.followers ?? 0),
        following: Number(profileData.following ?? 0),
        created_at: String(profileData.created_at ?? ""),
      }
    } catch (err) {
      if (!apiToken && err instanceof GitHubApiError && err.status === 429) {
        const htmlFallback = await fetchPublicProfileFallback(targetUsername)
        resolvedUser = htmlFallback.user
        fallbackRepos = htmlFallback.repos
      } else {
        throw err
      }
    }
  }

  const startDate = `${year}-01-01`
  const endDate = `${year}-12-31`

  const openedPrQuery = `author:${resolvedUser.login} type:pr created:${startDate}..${endDate}`
  const mergedPrQuery = `author:${resolvedUser.login} type:pr is:merged merged:${startDate}..${endDate}`

  const gqlSelection = `
    contributionsCollection(from: $from, to: $to) {
      totalCommitContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      totalIssueContributions
      restrictedContributionsCount
      pullRequestContributions(first: 100) {
        totalCount
        nodes {
          pullRequest {
            merged
            state
          }
        }
      }
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            contributionCount
            date
            contributionLevel
          }
        }
      }
    }
  `

  const gqlQuery = isSelfAuth
    ? `
      query($from: DateTime!, $to: DateTime!, $openedPrQuery: String!, $mergedPrQuery: String!) {
        viewer {
          ${gqlSelection}
        }
        openedPrSearch: search(query: $openedPrQuery, type: ISSUE, first: 1) {
          issueCount
        }
        mergedPrSearch: search(query: $mergedPrQuery, type: ISSUE, first: 1) {
          issueCount
        }
      }
    `
    : `
      query($login: String!, $from: DateTime!, $to: DateTime!, $openedPrQuery: String!, $mergedPrQuery: String!) {
        user(login: $login) {
          ${gqlSelection}
        }
        openedPrSearch: search(query: $openedPrQuery, type: ISSUE, first: 1) {
          issueCount
        }
        mergedPrSearch: search(query: $mergedPrQuery, type: ISSUE, first: 1) {
          issueCount
        }
      }
    `

  const gqlVariables = isSelfAuth
    ? {
        from: `${startDate}T00:00:00Z`,
        to: `${endDate}T23:59:59Z`,
        openedPrQuery,
        mergedPrQuery,
      }
    : {
        login: resolvedUser.login,
        from: `${startDate}T00:00:00Z`,
        to: `${endDate}T23:59:59Z`,
        openedPrQuery,
        mergedPrQuery,
      }

  // 2. Fetch GraphQL (if token exists), Repos, Commits, PRs, Issues, and Public Events in parallel
  const graphqlPromise = apiToken
    ? fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
          "User-Agent": "DevWrapped/2.0",
        },
        body: JSON.stringify({
          query: gqlQuery,
          variables: gqlVariables,
        }),
        cache: "no-store",
      })
        .then(async (res) => (res.ok ? res.json() : null))
        .catch(() => null)
    : Promise.resolve(null)

  const reposUrl = isSelfAuth
    ? "https://api.github.com/user/repos?per_page=100&sort=pushed&visibility=all&affiliation=owner,collaborator,organization_member"
    : `https://api.github.com/users/${encodeURIComponent(resolvedUser.login)}/repos?per_page=100&sort=pushed`

  const safeSoftFetch = async <T>(url: string, hdrs: Record<string, string>): Promise<T | null> => {
    try {
      return await fetchGitHubJson<T>(url, hdrs, Boolean(oauthToken))
    } catch (err) {
      if (err instanceof GitHubApiError && (err.status === 401 || err.status === 404)) {
        throw err
      }
      return null
    }
  }

  const [gqlJson, reposResult, commitsSearch, prsOpenedSearch, prsMergedSearch, issuesSearch, publicEvents] =
    await Promise.all([
      graphqlPromise,
      validBase
        ? Promise.resolve(validBase.repos)
        : fallbackRepos
          ? Promise.resolve(fallbackRepos)
          : safeSoftFetch<RawRepo[]>(reposUrl, headers),
      safeSoftFetch<{
        total_count?: number
        items?: Array<{ commit?: { author?: { date?: string }; message?: string } }>
      }>(
        `https://api.github.com/search/commits?q=author:${encodeURIComponent(resolvedUser.login)}+committer-date:${startDate}..${endDate}&sort=author-date&per_page=100`,
        searchHeaders,
      ),
      safeSoftFetch<{ total_count?: number }>(
        `https://api.github.com/search/issues?q=author:${encodeURIComponent(resolvedUser.login)}+type:pr+created:${startDate}..${endDate}&per_page=1`,
        headers,
      ),
      safeSoftFetch<{ total_count?: number }>(
        `https://api.github.com/search/issues?q=author:${encodeURIComponent(resolvedUser.login)}+type:pr+is:merged+merged:${startDate}..${endDate}&per_page=1`,
        headers,
      ),
      safeSoftFetch<{ total_count?: number }>(
        `https://api.github.com/search/issues?q=author:${encodeURIComponent(resolvedUser.login)}+type:issue+created:${startDate}..${endDate}&per_page=1`,
        headers,
      ),
      validBase
        ? Promise.resolve(validBase.events)
        : safeSoftFetch<RawPublicEvent[]>(
            `https://api.github.com/users/${encodeURIComponent(resolvedUser.login)}/events/public?per_page=100`,
            headers,
          ),
    ])

  if (!isSelfAuth && !validBase) {
    userBaseCache.set(targetUsername, {
      user: resolvedUser,
      repos: Array.isArray(reposResult) ? reposResult : [],
      events: Array.isArray(publicEvents) ? publicEvents : [],
      expiresAt: Date.now() + USER_BASE_TTL_MS,
    })
  }

  // 3. Contribution calendar: prefer GraphQL, fallback to GitHub public contributions HTML fragment
  const gqlCollection =
    (isSelfAuth
      ? gqlJson?.data?.viewer?.contributionsCollection
      : gqlJson?.data?.user?.contributionsCollection) ?? gqlJson?.data?.user?.contributionsCollection
  let calendarDays: ContributionDay[] = []

  if (gqlCollection?.contributionCalendar?.weeks) {
    const weeks = gqlCollection.contributionCalendar.weeks as Array<{
      contributionDays: Array<{ contributionCount: number; date: string; contributionLevel?: string }>
    }>
    calendarDays = weeks
      .flatMap((w) => w.contributionDays || [])
      .map((d) => ({
        date: d.date,
        count: d.contributionCount || 0,
        level: GQL_LEVEL_MAP[d.contributionLevel || "NONE"] ?? 0,
      }))
  }

  if (calendarDays.length === 0) {
    try {
      const contribRes = await fetch(
        `https://github.com/users/${encodeURIComponent(resolvedUser.login)}/contributions?from=${startDate}&to=${endDate}`,
        {
          headers: {
            Accept: "text/html",
            "User-Agent": "DevWrapped/2.0",
            "X-Requested-With": "XMLHttpRequest",
          },
          cache: "no-store",
        },
      )
      if (contribRes.ok) {
        const html = await contribRes.text()
        calendarDays = parseGitHubContributionsHtml(html, year)
      }
    } catch (err) {
      console.warn("Public contributions fragment fetch failed:", err)
    }
  }

  const calendarStats = analyzeContributionCalendar(calendarDays, year)

  // 4. Repositories & Languages (exclude forks so external forked code never pollutes language stats)
  const allRepos = Array.isArray(reposResult) ? reposResult : []
  const ownedRepos = allRepos.filter((r) => !r.fork)
  const sourceRepos = ownedRepos.length > 0 ? ownedRepos : allRepos
  const yearRepos = sourceRepos.filter((r) => r.pushed_at && new Date(r.pushed_at).getFullYear() === year)
  const activeRepos = (yearRepos.length > 0 ? yearRepos : sourceRepos).slice(0, 20)

  // Fetch per-repo language bytes: full 20 when authenticated, top 6 when REST is healthy, 0 on HTML fallback
  const langTargetRepos = apiToken ? activeRepos : !fallbackRepos ? activeRepos.slice(0, 6) : []
  const repoLanguagesList =
    langTargetRepos.length > 0
      ? await Promise.all(
          langTargetRepos.map((repo) =>
            fetch(repo.languages_url, { headers, cache: "no-store" })
              .then((res) => (res.ok ? (res.json() as Promise<Record<string, number>>) : {}))
              .catch(() => ({} as Record<string, number>)),
          ),
        )
      : []

  const languageBytes: Record<string, number> = {}
  const fetchedSet = new Set(langTargetRepos.map((r) => r.full_name))

  for (let i = 0; i < langTargetRepos.length; i++) {
    const repo = langTargetRepos[i]
    const langs: Record<string, number> = repoLanguagesList[i] ?? {}
    const entries = Object.entries(langs).filter(
      (entry): entry is [string, number] => typeof entry[1] === "number" && entry[1] > 0,
    )

    if (entries.length > 0) {
      for (const [lang, bytes] of entries) {
        languageBytes[lang] = (languageBytes[lang] || 0) + bytes
      }
    } else if (repo.language) {
      const estimatedBytes = Math.max(10_000, Math.min(repo.size || 50, 5000) * 350)
      languageBytes[repo.language] = (languageBytes[repo.language] || 0) + estimatedBytes
    }
  }

  // Include remaining active source repos from the full year using repo.language + repo.size
  for (const repo of activeRepos) {
    if (fetchedSet.has(repo.full_name)) continue
    if (repo.language) {
      const estimatedBytes = Math.max(10_000, Math.min(repo.size || 50, 5000) * 350)
      languageBytes[repo.language] = (languageBytes[repo.language] || 0) + estimatedBytes
    }
  }

  const rawTotalBytes = Object.values(languageBytes).reduce((a, b) => a + b, 0) || 1
  const jupyterBytes = languageBytes["Jupyter Notebook"] || 0
  const isJupyterSignificant = (jupyterBytes / rawTotalBytes) * 100 > 10

  // Keep Jupyter Notebook visible while normalizing embedded .ipynb base64 output inflation
  if (languageBytes["Jupyter Notebook"]) {
    languageBytes["Jupyter Notebook"] = Math.max(1, Math.round(jupyterBytes * 0.15))
  }

  const distinctLanguages = Object.entries(languageBytes).filter(([, b]) => b > 0)
  const polyglotCount = distinctLanguages.length
  const totalBytes = distinctLanguages.reduce((sum, [, b]) => sum + b, 0) || 1

  const topLanguages: LanguageStat[] = distinctLanguages
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([name, bytes]) => ({
      name,
      bytes,
      percentage: Math.round((bytes / totalBytes) * 100),
      color: getLanguageColor(name),
    }))

  const detectedStack = detectDeveloperStack(activeRepos, topLanguages, isJupyterSignificant)

  // 5. Commit messages & Circadian activity (with client timezone adjustment)
  const hourlyCommits = new Array<number>(24).fill(0)
  const rawCommitMessages: string[] = []

  const recordCommitTimestamp = (iso: string) => {
    const utcMs = new Date(iso).getTime()
    if (Number.isNaN(utcMs)) return
    // tzOffset matches Date.prototype.getTimezoneOffset() (UTC minus local in minutes)
    const localHour = new Date(utcMs - tzOffset * 60000).getUTCHours()
    hourlyCommits[localHour] = (hourlyCommits[localHour] || 0) + 1
  }

  if (Array.isArray(commitsSearch?.items) && commitsSearch.items.length > 0) {
    for (const item of commitsSearch.items) {
      if (item.commit?.author?.date) {
        recordCommitTimestamp(item.commit.author.date)
      }
      if (item.commit?.message) {
        rawCommitMessages.push(item.commit.message)
      }
    }
  } else if (Array.isArray(publicEvents)) {
    for (const ev of publicEvents) {
      if (ev.type === "PushEvent" && ev.created_at) {
        recordCommitTimestamp(ev.created_at)
        for (const c of ev.payload?.commits || []) {
          if (c.message) rawCommitMessages.push(c.message)
        }
      }
    }
  }

  const hourLabels = ["12a", "3a", "6a", "9a", "12p", "3p", "6p", "9p"]
  const hourlyActivity = hourLabels.map((hour, i) => {
    const start = i * 3
    return {
      hour,
      commits: hourlyCommits[start] + hourlyCommits[start + 1] + hourlyCommits[start + 2],
    }
  })

  let peakHour = 14
  let peakCount = -1
  for (let h = 0; h < 24; h++) {
    if (hourlyCommits[h] > peakCount) {
      peakCount = hourlyCommits[h]
      peakHour = h
    }
  }
  if (peakCount <= 0) {
    peakHour = 14
  }

  const isNightOwl = peakHour >= 21 || peakHour < 5
  const peakWindowLabel = formatHourWindow(peakHour)
  const chronotype = getChronotype(peakHour)
  const commitDiscipline = analyzeCommitMessages(rawCommitMessages)

  // 6. Top Repositories
  const repoPool = yearRepos.length >= 3 ? yearRepos : sourceRepos
  const topRepos = [...repoPool]
    .sort((a, b) => {
      const starDiff = (b.stargazers_count || 0) - (a.stargazers_count || 0)
      if (starDiff !== 0) return starDiff
      return (b.forks_count || 0) - (a.forks_count || 0)
    })
    .slice(0, 5)
    .map((r) => ({
      name: r.name,
      fullName: r.full_name,
      description: r.description ?? null,
      url: r.html_url,
      language: r.language || "Markdown",
      stars: r.stargazers_count || 0,
      forks: r.forks_count || 0,
    }))

  const gqlCalendarTotal = gqlCollection?.contributionCalendar?.totalContributions ?? 0
  const totalContributions = Math.max(calendarStats.totalContributions, gqlCalendarTotal)
  const totalCommits =
    gqlCollection?.totalCommitContributions ??
    commitsSearch?.total_count ??
    calendarStats.totalContributions
  const privateContributions = gqlCollection?.restrictedContributionsCount ?? 0

  const gqlPrNodes = Array.isArray(gqlCollection?.pullRequestContributions?.nodes)
    ? (gqlCollection.pullRequestContributions.nodes as Array<{
        pullRequest?: { merged?: boolean }
      } | null>)
    : []
  const gqlMergedFromNodes = gqlPrNodes.filter((n) => Boolean(n?.pullRequest?.merged)).length
  const gqlOpenedPrSearchCount = Number(gqlJson?.data?.openedPrSearch?.issueCount ?? 0)
  const gqlMergedPrSearchCount = Number(gqlJson?.data?.mergedPrSearch?.issueCount ?? 0)

  const pullRequestsOpened = Math.max(
    Number(gqlCollection?.totalPullRequestContributions ?? 0),
    Number(gqlCollection?.pullRequestContributions?.totalCount ?? 0),
    gqlOpenedPrSearchCount,
    Number(prsOpenedSearch?.total_count ?? 0),
  )
  const pullRequestsMerged = Math.max(
    gqlMergedFromNodes,
    gqlMergedPrSearchCount,
    Number(prsMergedSearch?.total_count ?? 0),
  )
  const pullRequestReviews = gqlCollection?.totalPullRequestReviewContributions ?? 0
  const issuesCount = gqlCollection?.totalIssueContributions ?? issuesSearch?.total_count ?? 0

  const starsReceived = sourceRepos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0)
  const forksReceived = sourceRepos.reduce((sum, r) => sum + (r.forks_count || 0), 0)

  const archetype = computeArchetype({
    totalContributions,
    activeDays: calendarStats.activeDays,
    longestStreak: calendarStats.longestStreak,
    polyglotCount,
    weekendPercentage: calendarStats.weekendPercentage,
    isNightOwl,
    pullRequestsMerged,
  })

  const stats: GitHubStats = {
    year,
    username: resolvedUser.login,
    isAuthenticated: isSelfAuth,
    totalContributions,
    totalCommits,
    privateContributions,
    totalRepos: Math.max(allRepos.length, resolvedUser.public_repos),
    activeReposCount: yearRepos.length,
    activeDays: calendarStats.activeDays,
    activeRate: calendarStats.activeRate,
    dailyAverage: calendarStats.dailyAverage,
    longestStreak: calendarStats.longestStreak,
    longestStreakRange: calendarStats.longestStreakRange,
    currentStreak: calendarStats.currentStreak,
    bestMonth: calendarStats.bestMonth,
    bestDay: calendarStats.bestDay,
    monthlyActivity: calendarStats.monthlyActivity,
    weekdayActivity: calendarStats.weekdayActivity,
    weekendPercentage: calendarStats.weekendPercentage,
    contributionCalendar: calendarDays,
    topLanguages,
    polyglotCount,
    peakHour,
    peakWindowLabel,
    chronotype,
    hourlyActivity,
    isNightOwl,
    mostActiveDay: calendarStats.mostActiveDay,
    commitDiscipline,
    topRepos,
    detectedStack,
    archetype,
    pullRequestsOpened,
    pullRequestsMerged,
    pullRequestReviews,
    issuesCount,
    starsReceived,
    forksReceived,
    estimatedLinesChanged: {
      added: totalCommits * 34,
      deleted: Math.round(totalCommits * 34 * 0.28),
    },
  }

  const payload: WrappedData = { user: resolvedUser, stats }

  if (stats.totalContributions > 0 || stats.totalRepos > 0) {
    await setCachedWrapped(cacheKey, payload)
  }

  return payload
}
