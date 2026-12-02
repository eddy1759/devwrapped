# DevWrapped

An editorial year-in-review for developers — transform your GitHub contribution matrix, language footprint, commit discipline, and coding chronotype into a 10-chapter interactive story, an executive bento dashboard, and a studio-grade downloadable poster.

## Features

- **Zero-Signup Handle Lookup & Optional OAuth:** Unwrap any public GitHub profile immediately (`/?u=eddy1759&year=2026`), or optionally connect GitHub OAuth to include private contributions.
- **Head-to-Head Compare (`/vs/[userA]/[userB]`):** Side-by-side 5-metric engineering scoreboard, context grid, and downloadable VS poster card.
- **Year-over-Year Growth (`vs prev year`):** Instant delta modal comparing contributions, streaks, active days, daily pace, merged PRs, and overlaid 12-month bars.
- **Live GitHub README Embed (`/api/card`):** Server-rendered SVG card (`?username=...&year=...&theme=obsidian|emerald|alabaster`) with copyable Markdown.
- **Multi-Year Archive:** Switch seamlessly across years (`2026`, `2025`, `2024`).
- **Deep GitHub Telemetry:**
  - Interactive 52-week contribution heatmap, longest & current streaks with exact date ranges, active rate, and peak day.
  - 12-month velocity bar chart and 7-day Weekday Velocity distribution.
  - Byte-accurate top languages, polyglot count, ecosystem/stack detection, and flagship repository spotlight.
  - Local-timezone circadian rhythm & coding chronotype.
  - Commit Craft scoring (`S`/`A`/`B`/`C`), Conventional Commit ratio, and signature commit highlight.
- **AI Editorial Verdict:** Powered by Gemini (`gemini-2.5-flash`) with **Witty Roast** and **Executive Hype** modes plus smart deterministic fallbacks.
- **Poster Studio:** Export 3× PNG posters in **Obsidian Gold**, **Midnight Emerald**, or **Alabaster Print** across `4:5` and `9:16` aspect ratios.
- **Story & Overview Modes:** Navigate with keyboard (`←` `→` `Space`), touch swipe, or switch to the full single-page Overview Bento Dashboard.

## Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 ("Obsidian Atelier" design system) + Lucide Icons
- **Cache (Optional):** Neon Serverless Postgres (`dev_wrapped_cache`) with automatic fail-open in-memory fallback
- **AI:** Google Generative AI (`@google/generative-ai`)
- **Export:** `html-to-image` + server-side `/api/avatar` CORS-safe proxy

## Getting Started

```bash
pnpm install
```

Configure `.env.local`:

```bash
# Required for GitHub OAuth sign-in
GITHUB_CLIENT_ID=your_client_id
GITHUB_CLIENT_SECRET=your_client_secret
GITHUB_REDIRECT_URI=http://localhost:3000/api/auth/callback/github

# Optional: higher GraphQL rate limits for public lookups
GITHUB_TOKEN=your_github_pat

# Optional: Neon Postgres cache (app falls back cleanly to in-memory cache if omitted)
DATABASE_URL=postgres://user:pass@ep-pooler.region.aws.neon.tech/neondatabase?sslmode=require

# Optional: Gemini AI verdicts (falls back cleanly to deterministic verdicts if omitted)
GEMINI_API_KEY=your_gemini_key
```

Run locally:

```bash
pnpm run dev
```
