import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

const IGNORED_MESSAGES = [
  "update readme.md", "update readme", "initial commit", "first commit",
  "update architecture.md", "merge branch", "merge pull request",
  "wip", "typo", "update", "fix", "cleanup", "bump"
];


const FRAMEWORK_MAPPING: Record<string, { emoji: string; name: string; keywords: string[] }> = {
  nextjs: { emoji: "▲", name: "Next.js", keywords: ["nextjs", "next.js"] },
  react: { emoji: "⚛️", name: "React", keywords: ["react", "reactjs"] },
  vue: { emoji: "💚", name: "Vue.js", keywords: ["vue", "vuejs", "nuxt"] },
  angular: { emoji: "🅰️", name: "Angular", keywords: ["angular"] },
  svelte: { emoji: "🔥", name: "Svelte", keywords: ["svelte", "sveltekit"] },
  tailwind: { emoji: "🎨", name: "Tailwind", keywords: ["tailwind", "tailwindcss"] },

  dotnet: { emoji: "🔷", name: ".NET Architect", keywords: ["csharp", "c#", ".net", "dotnet", "asp.net"] },
  express: { emoji: "🚂", name: "Express.js", keywords: ["express", "expressjs"] },
  nestjs: { emoji: "🐱", name: "NestJS", keywords: ["nestjs", "nest"] },
  django: { emoji: "🐍", name: "Django", keywords: ["django", "drf"] },
  flask: { emoji: "🧪", name: "Flask", keywords: ["flask"] },
  fastapi: { emoji: "⚡", name: "FastAPI", keywords: ["fastapi"] },
  spring: { emoji: "🍃", name: "Spring Boot", keywords: ["spring", "springboot", "java", "maven", "gradle"] },
  laravel: { emoji: "🐘", name: "Laravel Artisan", keywords: ["laravel", "php", "composer"] },
  ruby: { emoji: "💎", name: "Rubyist", keywords: ["ruby", "rails", "gem"] },
  cpp: { emoji: "⚙️", name: "Systems Engineer", keywords: ["cpp", "c++", "c", "arduino", "unreal"] },
  rust: { emoji: "🦀", name: "Rustacean", keywords: ["rust", "cargo"] },
  go: { emoji: "🐹", name: "Gopher", keywords: ["go", "golang"] },
  lua: { emoji: "🌙", name: "Scripter", keywords: ["lua", "love2d", "roblox", "neovim"] },

  
  ios: { emoji: "🍎", name: "iOS Engineer", keywords: ["swift", "ios", "xcode", "swiftui"] },
  android: { emoji: "🤖", name: "Android Engineer", keywords: ["kotlin", "android", "jetpack"] },
  flutter: { emoji: "💙", name: "Flutter Dev", keywords: ["flutter", "dart"] },
  react_native: { emoji: "📱", name: "React Native", keywords: ["react-native", "expo"] },

  data_eng: { emoji: "📊", name: "Data Engineer", keywords: ["sql", "mysql", "postgres", "postgresql", "dbt", "spark", "hadoop", "snowflake", "bigquery"] },
  ai_engineer: { emoji: "🤖", name: "AI Engineer", keywords: ["langchain", "openai", "huggingface", "llm", "rag", "pytorch", "tensorflow", "keras"] },
  data_scientist: { emoji: "🪐", name: "Data Scientist", keywords: ["jupyter", "pandas", "numpy", "scikit", "matplotlib"] },

  devops: { emoji: "🐳", name: "DevOps Engineer", keywords: ["docker", "kubernetes", "k8s", "terraform", "ansible", "bash", "shell", "aws", "azure", "ci/cd", "github-actions"] },
};

const LANGUAGE_COLORS: Record<string, string> = {
  "Jupyter Notebook": "bg-orange-500",
  TypeScript: "bg-blue-600",
  JavaScript: "bg-yellow-400",
  Python: "bg-green-500",
  Java: "bg-orange-600",
  "C#": "bg-purple-600",
  "C++": "bg-blue-800",
  C: "bg-gray-500",
  Go: "bg-cyan-400",
  Rust: "bg-orange-700",
  Swift: "bg-orange-500",
  Kotlin: "bg-purple-500",
  PHP: "bg-indigo-400",
  Lua: "bg-blue-400",
  Shell: "bg-green-400",
  SQL: "bg-indigo-600",
  HTML: "bg-red-400",
  CSS: "bg-blue-300",
  default: "bg-primary",
};

export async function GET(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("github_token")?.value;
    const userCookie = cookieStore.get("github_user")?.value;

    if (!token || !userCookie) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user = JSON.parse(userCookie);
    const username = user.login.toLowerCase();

    const { searchParams } = new URL(request.url);
    const forceRefresh = searchParams.get("refresh") === "true";

    if (!forceRefresh) {
        console.log(`🔍 Checking DB cache for: ${username}`);
        
        const cacheResult = await sql`
            SELECT data FROM dev_wrapped_cache 
            WHERE username = ${username} 
            AND expires_at > NOW() 
            LIMIT 1
        `;

        if (cacheResult.length > 0) {
            console.log(`CACHE HIT for ${username}`);
            return NextResponse.json({ stats: cacheResult[0].data });
        } else {
            console.log(`CACHE MISS for ${username}`);
        }
    }

    const CURRENT_YEAR = new Date().getFullYear();
    const START_DATE = `${CURRENT_YEAR}-01-01`;
    const END_DATE = `${CURRENT_YEAR}-12-31`;

    console.log(`📅 Date Range: ${START_DATE} to ${END_DATE}`);
    const headers = { Authorization: `Bearer ${token}`, Accept: "application/vnd.github.v3+json" };
    const searchHeaders = { ...headers, Accept: "application/vnd.github.cloak-preview" };

    const fetchJson = async (url: string, options?: RequestInit) => {
        const res = await fetch(url, options);
        if (res.status === 401) throw new Error("TOKEN_EXPIRED");
        if (!res.ok) { console.error(`API Error: ${url} ${res.status}`); return {}; }
        return res.json();
    };

    
    const [commitsSearch, prsOpened, prsMerged, issues, gqlData, recentRepos] = await Promise.all([
      fetchJson(`https://api.github.com/search/commits?q=author:${username}+committer-date:${START_DATE}..${END_DATE}&sort=author-date&per_page=100`, { headers: searchHeaders }),
      fetchJson(`https://api.github.com/search/issues?q=author:${username}+type:pr+created:${START_DATE}..${END_DATE}&per_page=1`, { headers }),
      fetchJson(`https://api.github.com/search/issues?q=author:${username}+type:pr+is:merged+created:${START_DATE}..${END_DATE}&per_page=1`, { headers }),
      fetchJson(`https://api.github.com/search/issues?q=author:${username}+type:issue+created:${START_DATE}..${END_DATE}&per_page=1`, { headers }),
      fetch("https://api.github.com/graphql", {
        method: "POST", headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ 
          query: `query { 
            user(login: "${username}") { 
              contributionsCollection(from: "${START_DATE}T00:00:00Z", to: "${END_DATE}T23:59:59Z") { 
                contributionCalendar { 
                  totalContributions 
                  weeks { contributionDays { contributionCount date } } 
                } 
              } 
            } 
          }` 
        })
      }).then(res => res.json()).catch(e => { console.error("GraphQL Error", e); return {}; }),
      fetchJson(`https://api.github.com/user/repos?per_page=100&sort=updated&type=all`, { headers }),
    ]);
    
    const safeRepos = Array.isArray(recentRepos) ? recentRepos : [];
    const activeRepos = safeRepos
      .filter((r: any) => r.pushed_at && new Date(r.pushed_at).getFullYear() === CURRENT_YEAR)
      .slice(0, 25); // Limit to top 15 active repos

    const languagePromises = activeRepos.map((repo: any) =>
      fetch(repo.languages_url, { headers }).then((res) => res.ok ? res.json() : {}).catch(() => ({}))
    );

    const repoLanguages = await Promise.all(languagePromises);
    const languageBytes: Record<string, number> = {};
    
    repoLanguages.forEach((langs) => {
      Object.entries(langs).forEach(([lang, bytes]) => {
        languageBytes[lang] = (languageBytes[lang] || 0) + (bytes as number);
      });
    });

    const rawTotalBytes = Object.values(languageBytes).reduce((a, b) => a + b, 0) || 1;
    const jupyterBytes = languageBytes["Jupyter Notebook"] || 0;
    
    const isJupyterSignificant = (jupyterBytes / rawTotalBytes) * 100 > 10;

    if (languageBytes["Jupyter Notebook"]) {
        languageBytes["Python"] = (languageBytes["Python"] || 0) + languageBytes["Jupyter Notebook"];
        delete languageBytes["Jupyter Notebook"];
    }

    const totalBytes = Object.values(languageBytes).reduce((a, b) => a + b, 0) || 1;

    const topLanguages = Object.entries(languageBytes)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([name, bytes]) => ({
        name,
        percentage: Math.round((bytes / totalBytes) * 100),
        color: LANGUAGE_COLORS[name] || LANGUAGE_COLORS.default,
      }))
      .filter(l => l.percentage >= 1)
      .slice(0, 5);

    
    const frameworkCounts: Record<string, number> = {};
    for (const repo of activeRepos) {
      const topics: string[] = repo.topics || [];
      const repoName = (repo.name || "").toLowerCase();
      const description = (repo.description || "").toLowerCase();
      const lang = (repo.language || "").toLowerCase();

      for (const [key, framework] of Object.entries(FRAMEWORK_MAPPING)) {
        const hasMatch = framework.keywords.some(
          (keyword) => topics.includes(keyword) || repoName.includes(keyword) || description.includes(keyword) || lang.includes(keyword)
        );
        if (hasMatch) frameworkCounts[key] = (frameworkCounts[key] || 0) + (topics.includes(key) ? 3 : 1);
      }
    }
    const topFrameworkKey = Object.entries(frameworkCounts).sort(([, a], [, b]) => b - a)[0]?.[0];
    let detectedFramework = topFrameworkKey ? FRAMEWORK_MAPPING[topFrameworkKey] : null;

    const hasFrontend = topLanguages.some(l => ["TypeScript", "JavaScript", "HTML", "CSS"].includes(l.name)) || ["react", "vue", "nextjs", "angular", "svelte"].includes(topFrameworkKey || "");
    const hasBackend = topLanguages.some(l => ["Java", "Go", "PHP", "Ruby", "C#", "Python"].includes(l.name)) || ["spring", "laravel", "dotnet", "django", "express", "nestjs", "fastapi", "ruby", "cpp"].includes(topFrameworkKey || "");
    const hasSQL = topLanguages.some(l => l.name === "SQL" || l.name === "TSQL" || l.name === "PLpgSQL");
    const hasPython = topLanguages.some(l => l.name === "Python");
    const hasJupyter = isJupyterSignificant; 
    
    const hasAppCode = topLanguages.some(l => (l.name === "TypeScript" || l.name === "JavaScript") && l.percentage > 10);

    if (hasJupyter && hasAppCode) {
      detectedFramework = { name: "AI Engineer", emoji: "🧠", keywords: [] };
    } else if (detectedFramework?.name === "Data Science" && hasAppCode) {
      detectedFramework = { name: "AI Engineer", emoji: "🧠", keywords: [] };
    }

    if (hasFrontend && (hasBackend || hasSQL) && !detectedFramework?.name.includes("Mobile")) {
        detectedFramework = { name: "Full Stack Dev", emoji: "🏗️", keywords: [] };
    }

    // 2. Data Analyst (Python + SQL, but not AI Engineer)
    if (hasPython && hasSQL && detectedFramework?.name !== "AI Engineer" && detectedFramework?.name !== "Data Scientist") {
         detectedFramework = { name: "Data Analyst", emoji: "📉", keywords: [] };
    }

    // 3. Backend Specialist (Backend + SQL, no frontend)
    if (hasBackend && hasSQL && !hasFrontend) {
        detectedFramework = { name: "Backend Architect", emoji: "🧱", keywords: [] };
    }

    if (!detectedFramework && topLanguages.length > 0) {
      const topLang = topLanguages[0].name;
      detectedFramework = { name: topLang, emoji: "💻", keywords: [] };
      if (topLang.includes("Jupyter")) detectedFramework.emoji = "🪐";
      if (topLang.includes("Python")) detectedFramework.emoji = "🐍";
      if (topLang === "C++") detectedFramework = { name: "Systems Engineer", emoji: "⚙️", keywords: [] };
        if (topLang === "C#") detectedFramework = { name: ".NET Dev", emoji: "🔷", keywords: [] };
        if (topLang === "PHP") detectedFramework = { name: "Web Artisan", emoji: "🐘", keywords: [] };
        if (topLang === "Shell") detectedFramework = { name: "Terminal Wizard", emoji: "⌨️", keywords: [] };
        if (topLang === "Swift") detectedFramework = { name: "iOS Dev", emoji: "🍎", keywords: [] };
        if (topLang === "Kotlin") detectedFramework = { name: "Android Dev", emoji: "🤖", keywords: [] };
        if (topLang === "Lua") detectedFramework = { name: "Game Scripter", emoji: "🌙", keywords: [] };
    }
    if (!detectedFramework) detectedFramework = { name: "Code Explorer", emoji: "🔍", keywords: [] };


    const commitMessageCounts: Record<string, number> = {};
    const hourlyCommits: Record<number, number> = {};

    const dayCounts: Record<string, number> = { 
        "Sunday": 0, "Monday": 0, "Tuesday": 0, "Wednesday": 0, 
        "Thursday": 0, "Friday": 0, "Saturday": 0 
    };

    if (commitsSearch?.items) {
      for (const item of commitsSearch.items) {
        if (item.commit?.author?.date) {
          const dateObj = new Date(item.commit.author.date);
          
          const h = dateObj.getHours();
          hourlyCommits[h] = (hourlyCommits[h] || 0) + 1;

          const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
            if (dayCounts[dayName] !== undefined) dayCounts[dayName]++;
        }
        
        let msg = item.commit?.message?.split("\n")[0]?.trim() || "";
        const lowerMsg = msg.toLowerCase();
        const isIgnored = IGNORED_MESSAGES.some(ignored => lowerMsg === ignored || lowerMsg.startsWith("update readme"));
        
        if (msg.length > 3 && !msg.startsWith("Merge") && !isIgnored) {
          msg = msg.replace(/[.,!]$/, ""); 
          commitMessageCounts[msg] = (commitMessageCounts[msg] || 0) + 1;
        }
      }
    }

    const mostActiveDay = Object.keys(dayCounts).reduce((a, b) => dayCounts[a] > dayCounts[b] ? a : b, "Wednesday");

    const hourLabels = ["12am", "3am", "6am", "9am", "12pm", "3pm", "6pm", "9pm"];
    const hourlyActivity = hourLabels.map((label, i) => {
      const hourStart = i * 3;
      // Sum up commits for the 3-hour block (e.g., 12am, 1am, 2am)
      const sum = (hourlyCommits[hourStart] || 0) + 
                  (hourlyCommits[hourStart + 1] || 0) + 
                  (hourlyCommits[hourStart + 2] || 0);
      return { hour: label, commits: sum };
    });

    const topCommitMessages = Object.entries(commitMessageCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([message, count]) => ({ message, count }));

    const calendar = gqlData?.data?.user?.contributionsCollection?.contributionCalendar;
    const totalCommits = calendar?.totalContributions || commitsSearch?.total_count || 0;

    let longestStreak = 0, currentStreak = 0;
    const weeks = calendar?.weeks || [];
    const allDays = weeks.flatMap((week: any) => week.contributionDays);
    for (const day of allDays) {
      if (day.contributionCount > 0) currentStreak++;
      else { longestStreak = Math.max(longestStreak, currentStreak); currentStreak = 0; }
    }
    longestStreak = Math.max(longestStreak, currentStreak);

    const totalLinesAdded = totalCommits * 35;
    const totalLinesDeleted = Math.round((totalCommits * 35) * 0.3);
    const maxHourCommits = Math.max(...Object.values(hourlyCommits), 0);
    const peakHourStr = Object.entries(hourlyCommits).find(([, v]) => v === maxHourCommits)?.[0];
    const peakHourNum = peakHourStr ? parseInt(peakHourStr) : 14;
    const isNightOwl = peakHourNum >= 21 || peakHourNum < 6;

    const stats = {
      username,
      totalCommits, 
      totalRepos: safeRepos.length,
      totalLinesAdded,
      totalLinesDeleted,
      topLanguages,
      peakHour: peakHourNum,
      hourlyActivity,
      isNightOwl,
      commitMessages: topCommitMessages.length > 0 ? topCommitMessages : [{ message: "Coding...", count: 1 }],
      topRepos: activeRepos
        .sort((a: any, b: any) => (b.stargazers_count || 0) - (a.stargazers_count || 0))
        .slice(0, 5)
        .map((r: any) => ({
          name: r.name,
          language: r.language || "Plain Text",
          stars: r.stargazers_count || 0
        })),
      detectedFramework,
      mostActiveDay: mostActiveDay,
      longestStreak,
      pullRequestsOpened: prsOpened?.total_count || 0,
      pullRequestsMerged: prsMerged?.total_count || 0,
      issuesClosed: issues?.total_count || 0,
      starsReceived: safeRepos.reduce((sum: number, r: any) => sum + (r.stargazers_count || 0), 0),
    };

    if (stats.totalCommits > 0) {
        console.log(`Saving new stats for ${username}...`);
        await sql`
            INSERT INTO dev_wrapped_cache (username, data, expires_at)
            VALUES (${username}, ${JSON.stringify(stats)}, NOW() + interval '1 day')
            ON CONFLICT (username) 
            DO UPDATE SET data = EXCLUDED.data, expires_at = EXCLUDED.expires_at
        `;
    } else {
        console.warn("⚠️ API returned 0 commits. Skipping cache save to prevent poisoning.");
    }

    return NextResponse.json({ stats });
  } catch (error: any) {
    console.error("Error fetching GitHub stats:", error);
    
    if (error.message === "TOKEN_EXPIRED") {
        return NextResponse.json({ error: "Session expired. Please login again." }, { status: 401 });
    }
    
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}