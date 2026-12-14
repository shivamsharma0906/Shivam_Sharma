/* global process */
/* Serverless GitHub Activity Endpoint (Vercel Node Runtime)
   Reads optional process.env.GITHUB_TOKEN for authenticated GitHub GraphQL
   contributionsCollection + repository language queries. Never exposed to browser. */

const GITHUB_USER = 'shivamsharma0906'

const LEVEL_MAP = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
}

const GRAPHQL_QUERY = `
query ($login: String!) {
  user(login: $login) {
    login
    name
    avatarUrl
    url
    createdAt
    repositories(
      privacy: PUBLIC
      isFork: false
      ownerAffiliations: OWNER
      first: 100
      orderBy: { field: UPDATED_AT, direction: DESC }
    ) {
      totalCount
      nodes {
        id
        name
        description
        url
        stargazerCount
        forkCount
        updatedAt
        pushedAt
        isArchived
        primaryLanguage {
          name
          color
        }
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges {
            size
            node {
              name
              color
            }
          }
        }
      }
    }
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            contributionLevel
          }
        }
      }
    }
  }
}
`

function aggregateLanguagesFromGraphQL(repoNodes) {
  const bytesByLang = new Map()
  let repoCount = 0

  for (const r of repoNodes) {
    const edges = r.languages?.edges || []
    if (edges.length > 0) repoCount++
    for (const edge of edges) {
      const name = edge.node?.name
      if (!name || !edge.size) continue
      bytesByLang.set(name, (bytesByLang.get(name) || 0) + edge.size)
    }
  }

  return buildLanguageBreakdown(bytesByLang, repoCount)
}

function buildLanguageBreakdown(bytesByLang, repoCount) {
  const totalBytes = Array.from(bytesByLang.values()).reduce((sum, n) => sum + n, 0)
  if (totalBytes <= 0) return { items: [], totalBytes: 0, repoCount }

  const sorted = Array.from(bytesByLang.entries())
    .map(([name, bytes]) => ({
      name,
      bytes,
      percent: Number(((bytes / totalBytes) * 100).toFixed(1)),
    }))
    .sort((a, b) => b.bytes - a.bytes)

  const primary = []
  let otherBytes = 0

  for (const item of sorted) {
    if (primary.length < 5 && item.percent >= 1.0) {
      primary.push(item)
    } else {
      otherBytes += item.bytes
    }
  }

  if (otherBytes > 0) {
    primary.push({
      name: 'Other',
      bytes: otherBytes,
      percent: Number(((otherBytes / totalBytes) * 100).toFixed(1)),
    })
  }

  return { items: primary, totalBytes, repoCount }
}

function parsePublicContributionsHtml(html) {
  const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i)
  const totalFromHeading = totalMatch ? Number(totalMatch[1].replace(/,/g, '')) : 0

  const countByCellId = new Map()
  for (const m of html.matchAll(/for="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/g)) {
    const text = m[2].trim()
    const numMatch = text.match(/^([\d,]+)\s+contribution/i)
    countByCellId.set(m[1], numMatch ? Number(numMatch[1].replace(/,/g, '')) : 0)
  }

  const days = []
  let summedCount = 0
  for (const m of html.matchAll(/data-date="([^"]+)"[^>]*id="([^"]+)"[^>]*data-level="([^"]+)"/g)) {
    const date = m[1]
    const id = m[2]
    const level = Number(m[3]) || 0
    const count = countByCellId.get(id) ?? 0
    summedCount += count
    days.push({ date, count, level })
  }

  days.sort((a, b) => a.date.localeCompare(b.date))
  if (days.length === 0) return null

  return {
    source: 'github-public-calendar',
    totalContributions: totalFromHeading || summedCount,
    days,
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'public, s-maxage=2700, stale-while-revalidate=900')

  const token = process.env.GITHUB_TOKEN
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 9000)

  try {
    if (token) {
      const gqlRes = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'User-Agent': 'shivambuilds-portfolio',
        },
        body: JSON.stringify({ query: GRAPHQL_QUERY, variables: { login: GITHUB_USER } }),
        signal: controller.signal,
      })

      if (gqlRes.ok) {
        const json = await gqlRes.json()
        const u = json?.data?.user
        if (u) {
          const cal = u.contributionsCollection?.contributionCalendar
          const days = (cal?.weeks || []).flatMap((w) =>
            (w.contributionDays || []).map((d) => ({
              date: d.date,
              count: d.contributionCount,
              level: LEVEL_MAP[d.contributionLevel] ?? 0,
            }))
          )
          const repos = (u.repositories?.nodes || []).map((r) => ({
            id: r.id,
            name: r.name,
            description: r.description,
            html_url: r.url,
            stargazers_count: r.stargazerCount,
            forks_count: r.forkCount,
            updated_at: r.updatedAt,
            pushed_at: r.pushedAt,
            archived: r.isArchived,
            language: r.primaryLanguage?.name || null,
          }))

          return res.status(200).json({
            source: 'github-graphql',
            fetchedAt: Date.now(),
            profile: {
              login: u.login,
              name: u.name,
              avatar_url: u.avatarUrl,
              html_url: u.url,
              public_repos: u.repositories?.totalCount ?? repos.length,
              created_at: u.createdAt,
            },
            contributions: {
              source: 'github-graphql',
              totalContributions: cal?.totalContributions ?? 0,
              days,
            },
            languages: aggregateLanguagesFromGraphQL(u.repositories?.nodes || []),
            repos,
          })
        }
      }
    }

    // Unauthenticated server-side fallback (no client secret exposed)
    const [profRes, reposRes, contribRes] = await Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USER}`, {
        headers: { 'User-Agent': 'shivambuilds-portfolio' },
        signal: controller.signal,
      }),
      fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&type=owner&sort=updated`, {
        headers: { 'User-Agent': 'shivambuilds-portfolio' },
        signal: controller.signal,
      }),
      fetch(`https://github.com/users/${GITHUB_USER}/contributions`, {
        headers: { 'User-Agent': 'shivambuilds-portfolio' },
        signal: controller.signal,
      }),
    ])

    if (!profRes.ok || !reposRes.ok) {
      return res.status(profRes.status === 403 ? 429 : 502).json({
        error: profRes.status === 403 ? 'rate_limited' : 'github_api_error',
      })
    }

    const [prof, rawRepos] = await Promise.all([profRes.json(), reposRes.json()])
    const ownRepos = Array.isArray(rawRepos) ? rawRepos.filter((r) => !r.fork) : []

    let contributions = null
    if (contribRes.ok) {
      contributions = parsePublicContributionsHtml(await contribRes.text())
    }

    const langNonEmpty = ownRepos.filter((r) => r.size > 0 && !r.archived)
    const bytesByLang = new Map()
    let scannedCount = 0

    const langResults = await Promise.all(
      langNonEmpty.slice(0, 30).map((r) =>
        fetch(r.languages_url, {
          headers: { 'User-Agent': 'shivambuilds-portfolio' },
          signal: controller.signal,
        })
          .then((lr) => (lr.ok ? lr.json() : null))
          .catch(() => null)
      )
    )

    for (const lr of langResults) {
      if (!lr || typeof lr !== 'object') continue
      scannedCount++
      for (const [lang, bytes] of Object.entries(lr)) {
        if (typeof bytes === 'number' && bytes > 0) {
          bytesByLang.set(lang, (bytesByLang.get(lang) || 0) + bytes)
        }
      }
    }

    return res.status(200).json({
      source: 'github-rest-public',
      fetchedAt: Date.now(),
      profile: {
        login: prof.login,
        name: prof.name,
        avatar_url: prof.avatar_url,
        html_url: prof.html_url,
        public_repos: prof.public_repos,
        created_at: prof.created_at,
      },
      contributions,
      languages: buildLanguageBreakdown(bytesByLang, scannedCount),
      repos: ownRepos.map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description,
        html_url: r.html_url,
        stargazers_count: r.stargazers_count,
        forks_count: r.forks_count,
        updated_at: r.updated_at,
        pushed_at: r.pushed_at,
        archived: r.archived,
        language: r.language,
        size: r.size,
      })),
    })
  } catch (err) {
    return res.status(502).json({ error: err?.name === 'AbortError' ? 'timeout' : 'fetch_failed' })
  } finally {
    clearTimeout(timer)
  }
}
