/* Client GitHub Data Service — Cache, Deduplication & Safe Public Fallbacks
   Never uses or stores private credentials in client code. */

const GITHUB_USER = 'shivamsharma0906'
const CACHE_KEY = 'shivam_gh_activity_v2'
const CACHE_TTL_MS = 45 * 60 * 1000 // 45 minutes

let inflightRequest = null

export const LANG_COLORS = {
  TypeScript: '#3178C6',
  Python: '#3572A5',
  JavaScript: '#F1E05A',
  CSS: '#7957FF',
  HTML: '#E34C26',
  'Jupyter Notebook': '#DA5B0B',
  C: '#5C9BD5',
  'C++': '#F34B7D',
  Dockerfile: '#2496ED',
  Shell: '#00F5A0',
  Other: '#64748B',
}

export function getLangColor(lang) {
  return LANG_COLORS[lang] || '#7B879E'
}

export function readCachedGitHubActivity() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed?.data?.profile || !Array.isArray(parsed?.data?.repos)) return null
    const isFresh = Date.now() - parsed.timestamp < CACHE_TTL_MS
    return { data: parsed.data, isFresh, timestamp: parsed.timestamp }
  } catch {
    return null
  }
}

function writeCachedGitHubActivity(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data }))
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

function aggregateLanguageBytes(bytesByLang, repoCount) {
  const totalBytes = Array.from(bytesByLang.values()).reduce((sum, n) => sum + n, 0)
  if (totalBytes <= 0) return { items: [], totalBytes: 0, repoCount }

  const sorted = Array.from(bytesByLang.entries())
    .map(([name, bytes]) => ({
      name,
      bytes,
      percent: Number(((bytes / totalBytes) * 100).toFixed(1)),
    }))
    .sort((a, b) => b.bytes - a.bytes)

  const items = []
  let otherBytes = 0

  for (const item of sorted) {
    if (items.length < 5 && item.percent >= 1.0) {
      items.push(item)
    } else {
      otherBytes += item.bytes
    }
  }

  if (otherBytes > 0) {
    items.push({
      name: 'Other',
      bytes: otherBytes,
      percent: Number(((otherBytes / totalBytes) * 100).toFixed(1)),
    })
  }

  return { items, totalBytes, repoCount }
}

async function fetchAllOwnedRepos(signal) {
  const collected = []
  for (let page = 1; page <= 3; page++) {
    const res = await fetch(
      `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&type=owner&sort=updated&page=${page}`,
      { signal }
    )
    if (!res.ok) {
      const err = new Error(res.status === 403 || res.status === 429 ? 'rate_limited' : 'github_error')
      err.status = res.status
      throw err
    }
    const batch = await res.json()
    if (!Array.isArray(batch)) break
    collected.push(...batch)
    if (batch.length < 100) break
  }
  return collected.filter((r) => !r.fork)
}

async function fetchContributionsDirect(signal) {
  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=last`,
      { signal }
    )
    if (!res.ok) return null
    const json = await res.json()
    if (!Array.isArray(json?.contributions) || json.contributions.length === 0) return null
    const days = json.contributions
      .map((d) => ({
        date: d.date,
        count: Number(d.count) || 0,
        level: Number(d.level) || 0,
      }))
      .sort((a, b) => a.date.localeCompare(b.date))
    const total = json.total?.lastYear ?? days.reduce((s, d) => s + d.count, 0)
    return { source: 'github-public-calendar', totalContributions: total, days }
  } catch {
    return null
  }
}

async function aggregateLanguagesClient(ownRepos, remainingQuota, signal) {
  const candidates = ownRepos.filter((r) => !r.archived && r.size > 0 && r.languages_url)
  const bytesByLang = new Map()
  let scannedCount = 0

  if (remainingQuota === null || remainingQuota >= candidates.length + 2) {
    const chunkSize = 6
    for (let i = 0; i < candidates.length; i += chunkSize) {
      const slice = candidates.slice(i, i + chunkSize)
      const results = await Promise.all(
        slice.map((r) =>
          fetch(r.languages_url, { signal })
            .then((res) => (res.ok ? res.json() : null))
            .catch(() => null)
        )
      )
      for (const langMap of results) {
        if (!langMap || typeof langMap !== 'object') continue
        scannedCount++
        for (const [lang, bytes] of Object.entries(langMap)) {
          if (typeof bytes === 'number' && bytes > 0) {
            bytesByLang.set(lang, (bytesByLang.get(lang) || 0) + bytes)
          }
        }
      }
    }
    if (scannedCount > 0) {
      return { ...aggregateLanguageBytes(bytesByLang, scannedCount), method: 'bytes' }
    }
  }

  // Quota-safe fallback using actual non-fork repository size + primary language from /repos
  let fallbackCount = 0
  for (const r of candidates) {
    if (!r.language || !r.size) continue
    fallbackCount++
    bytesByLang.set(r.language, (bytesByLang.get(r.language) || 0) + r.size * 1024)
  }

  return { ...aggregateLanguageBytes(bytesByLang, fallbackCount), method: 'repo-size' }
}

async function performFetch(signal) {
  // 1. Prefer same-origin serverless endpoint (GraphQL if GITHUB_TOKEN env configured)
  try {
    const apiRes = await fetch('/api/github-activity', { signal })
    const ctype = apiRes.headers.get('content-type') || ''
    if (apiRes.ok && ctype.includes('application/json')) {
      const payload = await apiRes.json()
      if (payload?.profile && Array.isArray(payload?.repos)) {
        writeCachedGitHubActivity(payload)
        return payload
      }
    }
  } catch (e) {
    if (e?.name === 'AbortError') throw e
  }

  // 2. Public REST + public GitHub contribution calendar fallback
  const [profRes, ownRepos, contributions] = await Promise.all([
    fetch(`https://api.github.com/users/${GITHUB_USER}`, { signal }),
    fetchAllOwnedRepos(signal),
    fetchContributionsDirect(signal),
  ])

  if (!profRes.ok) {
    const err = new Error(profRes.status === 403 || profRes.status === 429 ? 'rate_limited' : 'github_error')
    err.status = profRes.status
    throw err
  }

  const remainingHeader = profRes.headers.get('x-ratelimit-remaining')
  const remainingQuota = remainingHeader !== null ? Number(remainingHeader) : null
  const profile = await profRes.json()
  const languages = await aggregateLanguagesClient(ownRepos, remainingQuota, signal)

  const payload = {
    source: 'github-rest-client',
    fetchedAt: Date.now(),
    profile: {
      login: profile.login,
      name: profile.name,
      avatar_url: profile.avatar_url,
      html_url: profile.html_url,
      public_repos: profile.public_repos,
      created_at: profile.created_at,
    },
    contributions,
    languages,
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
  }

  writeCachedGitHubActivity(payload)
  return payload
}

export async function fetchGitHubActivity({ forceRefresh = false, signal } = {}) {
  if (!forceRefresh) {
    const cached = readCachedGitHubActivity()
    if (cached?.isFresh) {
      return { data: cached.data, fromCache: true, staleFallback: false }
    }
  }

  if (!inflightRequest) {
    inflightRequest = performFetch(signal).finally(() => {
      inflightRequest = null
    })
  }

  const data = await inflightRequest
  return { data, fromCache: false, staleFallback: false }
}
