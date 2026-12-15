import { useEffect, useState, useCallback, useMemo, useRef } from 'react'
import { motion as Motion, AnimatePresence, useInView } from 'framer-motion'
import { ExternalLink, RefreshCw, AlertCircle, BookMarked, Star, GitFork } from 'lucide-react'
import {
  fetchGitHubActivity,
  readCachedGitHubActivity,
} from '../services/githubService'
import { SectionHeader } from './ui/SectionHeader'
import { useRevealOnScroll } from '../hooks/useRevealOnScroll'
import { SplitTextReveal } from './motion/SplitTextReveal'
import { CountUpMetric } from './motion/CountUpMetric'
import { TiltedGlareCard } from './motion/TiltedGlareCard'
import { Magnet } from './motion/Magnet'
import './GitHubActivity.css'

const LANG_TOKEN_MAP = {
  TypeScript: 'var(--lang-0)',
  JavaScript: 'var(--lang-1)',
  CSS: 'var(--lang-2)',
  HTML: 'var(--lang-2)',
  Python: 'var(--lang-3)',
  'Jupyter Notebook': 'var(--lang-4)',
}

function getLangToken(langName) {
  if (!langName) return 'var(--lang-0)'
  return LANG_TOKEN_MAP[langName] || 'var(--lang-5)'
}

const GITHUB_USER = 'shivamsharma0906'
const PROFILE_URL = `https://github.com/${GITHUB_USER}`

/* Curated allowlist of original, non-empty, high-signal repositories with README-verified summaries */
const CURATED_REPOS = [
  {
    name: 'Upasthiti',
    displayName: 'Upasthiti',
    verifiedDesc:
      'Academic operations and QR attendance platform with a source-grounded Gemini + FAISS hybrid RAG copilot for students and faculty.',
  },
  {
    name: 'Placement',
    displayName: 'Placement OS',
    verifiedDesc:
      'Student study and career flight deck balancing DSA, Core CS, System Design, and AI/ML preparation alongside attendance tracking.',
  },
  {
    name: 'AngelSalon',
    displayName: 'AngelSalon',
    verifiedDesc:
      'Multi-page client web application for Angels Salon & Academy built with React 18, strict TypeScript, Tailwind CSS, and SEO routing.',
  },
  {
    name: 'Juntoz',
    displayName: 'Juntoz',
    verifiedDesc:
      'Digital marketing agency website built with React, Vite, Tailwind CSS, and Framer Motion featuring service funnels, case studies, and interactive enquiry flows.',
  },
]

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function formatDisplayName(rawName, login) {
  if (!rawName) return login
  if (rawName === rawName.toUpperCase()) {
    return rawName
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ')
  }
  return rawName
}

function formatDateReadable(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function formatMemberSince(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  })
}

function formatUpdatedDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function buildCalendarWeeks(days) {
  if (!Array.isArray(days) || days.length === 0) return { weeks: [], monthLabels: [] }

  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date))
  const firstParts = sorted[0].date.split('-').map(Number)
  const firstDate = new Date(Date.UTC(firstParts[0], firstParts[1] - 1, firstParts[2]))
  const startPad = firstDate.getUTCDay() // 0 = Sunday

  const padded = []
  for (let i = 0; i < startPad; i++) padded.push(null)
  for (const d of sorted) padded.push(d)
  while (padded.length % 7 !== 0) padded.push(null)

  const weeks = []
  for (let w = 0; w < padded.length; w += 7) {
    weeks.push(padded.slice(w, w + 7))
  }

  const monthLabels = []
  let prevMonth = -1
  weeks.forEach((week, colIdx) => {
    const firstValid = week.find(Boolean)
    if (!firstValid) return
    const month = Number(firstValid.date.split('-')[1]) - 1
    if (month !== prevMonth) {
      // Avoid crowding labels on the far-left partial week edge
      if (colIdx === 0 || colIdx - (monthLabels[monthLabels.length - 1]?.colIdx ?? -4) >= 3) {
        monthLabels.push({ colIdx, label: MONTH_NAMES[month] })
      }
      prevMonth = month
    }
  })

  return { weeks, monthLabels }
}

export default function GitHubActivity() {
  const initialCache = useMemo(() => readCachedGitHubActivity(), [])

  const [data, setData] = useState(initialCache?.data || null)
  const [loading, setLoading] = useState(!initialCache?.data)
  const [refreshing, setRefreshing] = useState(false)
  const [errorType, setErrorType] = useState(null) // 'rate_limited' | 'network' | null
  const [staleNotice, setStaleNotice] = useState(false)
  const [hoveredDay, setHoveredDay] = useState(null)
  const [isMobileCal, setIsMobileCal] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 640 : false
  )
  const [mobileRange, setMobileRange] = useState('6m') // '6m' fit-to-screen | '12m' scrollable

  const scrollWrapRef = useRef(null)
  const heatmapCardRef = useRef(null)
  const gridInView = useInView(heatmapCardRef, { once: true, amount: 0.05 })
  const { ref: revealRef, visible } = useRevealOnScroll(0.05)
  const sectionHostRef = useRef(null)
  const abortRef = useRef(null)
  const fetchedOnceRef = useRef(false)

  const loadData = useCallback(async (forceRefresh = false) => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setErrorType(null)
    setStaleNotice(false)
    if (data) setRefreshing(true)
    else setLoading(true)

    try {
      const res = await fetchGitHubActivity({ forceRefresh, signal: controller.signal })
      setData(res.data)
      setErrorType(null)
    } catch (err) {
      if (err?.name === 'AbortError') return
      const existing = data || readCachedGitHubActivity()?.data
      if (existing) {
        setData(existing)
        setStaleNotice(true)
      } else {
        setErrorType(err?.message === 'rate_limited' ? 'rate_limited' : 'network')
      }
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [data])

  useEffect(() => {
    const host = sectionHostRef.current
    if (!host || typeof IntersectionObserver === 'undefined') {
      loadData(false)
      return () => abortRef.current?.abort()
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !fetchedOnceRef.current) {
          fetchedOnceRef.current = true
          observer.disconnect()
          loadData(false)
        }
      },
      { rootMargin: '650px 0px' }
    )
    observer.observe(host)

    return () => {
      observer.disconnect()
      abortRef.current?.abort()
    }
    // Defer initial network request until user scrolls near #github-activity
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Track mobile viewport for 6M fit-to-width vs 12M scrollable calendar
  useEffect(() => {
    const onResize = () => setIsMobileCal(window.innerWidth <= 640)
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // When user chooses 12M scrollable view on mobile, start scrolled to the most recent weeks
  useEffect(() => {
    const el = scrollWrapRef.current
    if (!el || !data?.contributions?.days?.length) return
    if (isMobileCal && mobileRange === '6m') {
      el.scrollLeft = 0
      return undefined
    }

    const syncRight = () => {
      if (el.scrollWidth > el.clientWidth) {
        el.scrollLeft = el.scrollWidth
      }
    }
    syncRight()

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(syncRight)
      ro.observe(el)
      return () => ro.disconnect()
    }
    window.addEventListener('resize', syncRight, { passive: true })
    return () => window.removeEventListener('resize', syncRight)
  }, [data?.contributions?.days?.length, isMobileCal, mobileRange])

  const selectedRepos = useMemo(() => {
    if (!data?.repos?.length) return []
    const byName = new Map(data.repos.map((r) => [r.name, r]))
    return CURATED_REPOS.map((cfg) => {
      const live = byName.get(cfg.name)
      if (!live || live.archived || live.fork) return null
      const rawDesc = live.description?.trim()
      const usableDesc =
        rawDesc && rawDesc.toLowerCase() !== 'no description provided.' && rawDesc.length > 24
          ? rawDesc
          : cfg.verifiedDesc
      return {
        ...live,
        displayName: cfg.displayName || live.name,
        summary: usableDesc,
      }
    }).filter(Boolean)
  }, [data?.repos])

  const { weeks: allWeeks, monthLabels: allMonthLabels } = useMemo(
    () => buildCalendarWeeks(data?.contributions?.days),
    [data?.contributions?.days]
  )

  const showMobileFit6m = isMobileCal && mobileRange === '6m'
  const { weeks, monthLabels } = useMemo(() => {
    if (!showMobileFit6m || allWeeks.length <= 24) {
      return { weeks: allWeeks, monthLabels: allMonthLabels }
    }
    const sliced = allWeeks.slice(-24)
    const labels = []
    let prevM = -1
    sliced.forEach((week, colIdx) => {
      const firstValid = week.find(Boolean)
      if (!firstValid) return
      const m = Number(firstValid.date.split('-')[1]) - 1
      if (m !== prevM) {
        const prevCol = labels[labels.length - 1]?.colIdx ?? -4
        if (colIdx - prevCol >= 3) {
          labels.push({ colIdx, label: MONTH_NAMES[m] })
          prevM = m
        } else if (labels.length === 0) {
          labels.push({ colIdx, label: MONTH_NAMES[m] })
          prevM = m
        }
      }
    })
    return { weeks: sliced, monthLabels: labels }
  }, [showMobileFit6m, allWeeks, allMonthLabels])

  const profile = data?.profile
  const contributions = data?.contributions

  return (
    <section id="github-activity" ref={sectionHostRef}>
      <div className="gh-container" ref={revealRef}>
        <div className={`rg-reveal${visible ? ' is-visible' : ''}`}>
          <SectionHeader
            index="04"
            label="GITHUB"
            title={
              <SplitTextReveal
                text="GitHub Activity."
                mode="chars"
                stagger={0.025}
                accentFromWord="Activity."
                accentClassName="rg-sec-title-accent"
              />
            }
            subtitle="Explore my repositories, coding activity and ongoing development work."
          />
        </div>

        {loading && !data && (
          <div className="gh-skeleton-wrap" role="status" aria-busy="true" aria-label="Loading GitHub activity">
            <div className="gh-skeleton-bar" />
            <div className="gh-skeleton-heatmap" />
            <div className="gh-skeleton-grid">
              <div className="gh-skeleton-card" />
              <div className="gh-skeleton-card" />
            </div>
          </div>
        )}

        {errorType && !data && (
          <div className="gh-error-panel" role="alert">
            <AlertCircle size={20} className="gh-error-icon" aria-hidden="true" />
            <div className="gh-error-copy">
              <h3>
                {errorType === 'rate_limited'
                  ? 'GitHub API rate limit reached'
                  : 'Unable to load GitHub data right now'}
              </h3>
              <p>
                {errorType === 'rate_limited'
                  ? 'Unauthenticated GitHub REST requests are temporarily throttled. View live contributions directly on GitHub or retry shortly.'
                  : 'Check your network connection or inspect repositories directly on GitHub.'}
              </p>
            </div>
            <div className="gh-error-actions">
              <button type="button" className="btn-secondary" onClick={() => loadData(true)}>
                <RefreshCw size={13} aria-hidden="true" />
                <span>Retry</span>
              </button>
              <a
                href={PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <span>Open GitHub</span>
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            </div>
          </div>
        )}

        {data && profile && (
          <div className="gh-stack">
            {staleNotice && (
              <div className="gh-stale-banner" role="status">
                <span>Showing cached GitHub snapshot — live refresh unavailable.</span>
                <button
                  type="button"
                  className="gh-stale-retry"
                  onClick={() => loadData(true)}
                  disabled={refreshing}
                >
                  {refreshing ? 'Retrying…' : 'Retry'}
                </button>
              </div>
            )}

            {/* A. Compact GitHub Profile Header */}
            <Motion.div
              className="gh-profile-bar"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="gh-profile-left">
                <img
                  src={profile.avatar_url}
                  alt={`${formatDisplayName(profile.name, profile.login)} GitHub avatar`}
                  className="gh-avatar"
                  width="52"
                  height="52"
                  loading="lazy"
                />
                <div className="gh-profile-identity">
                  <div className="gh-profile-name">
                    {formatDisplayName(profile.name, profile.login)}
                  </div>
                  <a
                    href={profile.html_url || PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gh-profile-handle"
                  >
                    @{profile.login}
                  </a>
                </div>
              </div>

              <div className="gh-profile-right">
                <div className="gh-profile-stats">
                  <div className="gh-stat-item">
                    <span className="gh-stat-val">
                      <CountUpMetric value={Number(profile.public_repos) || 0} durationMs={850} />
                    </span>
                    <span className="gh-stat-label">Public repositories</span>
                  </div>
                  {profile.created_at && (
                    <div className="gh-stat-item">
                      <span className="gh-stat-val">{formatMemberSince(profile.created_at)}</span>
                      <span className="gh-stat-label">Member since</span>
                    </div>
                  )}
                </div>

                <Magnet strength={0.2}>
                  <a
                    href={profile.html_url || PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gh-profile-btn"
                  >
                    <span>View GitHub Profile</span>
                    <ExternalLink size={13} aria-hidden="true" />
                  </a>
                </Magnet>
              </div>
            </Motion.div>

            {/* B. Full-Width 12-Month Contribution Heatmap */}
            <Motion.div
              ref={heatmapCardRef}
              className="gh-heatmap-card"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="gh-heatmap-head">
                <div className="gh-heatmap-summary">
                  <h3 className="gh-block-title">Contribution Calendar</h3>
                  {contributions ? (
                    <p className="gh-contrib-total">
                      <strong>
                        <CountUpMetric value={Number(contributions.totalContributions) || 0} durationMs={1050} />
                      </strong>{' '}
                      contributions in the last 12 months
                    </p>
                  ) : (
                    <p className="gh-contrib-total">Contribution calendar unavailable from browser</p>
                  )}
                </div>

                <div className="gh-heatmap-head-right">
                  <div className="gh-heatmap-readout" aria-live="polite">
                    {hoveredDay ? (
                      <span>
                        <strong>{hoveredDay.count}</strong>{' '}
                        {hoveredDay.count === 1 ? 'contribution' : 'contributions'} on{' '}
                        {formatDateReadable(hoveredDay.date)}
                      </span>
                    ) : (
                      <span className="gh-readout-hint">Hover or tap any day to inspect activity</span>
                    )}
                  </div>

                  {isMobileCal && allWeeks.length > 24 && (
                    <div className="gh-range-toggle" role="group" aria-label="Contribution calendar range">
                      <button
                        type="button"
                        className={`gh-range-btn${mobileRange === '6m' ? ' is-active' : ''}`}
                        onClick={() => setMobileRange('6m')}
                        aria-pressed={mobileRange === '6m'}
                      >
                        6M
                      </button>
                      <button
                        type="button"
                        className={`gh-range-btn${mobileRange === '12m' ? ' is-active' : ''}`}
                        onClick={() => setMobileRange('12m')}
                        aria-pressed={mobileRange === '12m'}
                      >
                        12M
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {contributions && weeks.length > 0 ? (
                <>
                  <div className="gh-heatmap-wrap">
                    <AnimatePresence>
                      {hoveredDay && (
                        <Motion.div
                          key={hoveredDay.date}
                          className="gh-tooltip"
                          style={{ left: `${hoveredDay.xPct}%` }}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 2 }}
                          transition={{ duration: 0.16 }}
                          role="status"
                        >
                          <strong>{hoveredDay.count}</strong>{' '}
                          {hoveredDay.count === 1 ? 'contribution' : 'contributions'} ·{' '}
                          {formatDateReadable(hoveredDay.date)}
                        </Motion.div>
                      )}
                    </AnimatePresence>

                    <div className={`gh-heatmap-scroll${showMobileFit6m ? ' is-mobile-fit' : ' is-mobile-scroll'}`} ref={scrollWrapRef}>
                      <div className={`gh-heatmap-canvas${showMobileFit6m ? ' is-mobile-fit' : ''}`} style={{ '--week-cols': weeks.length }}>
                        <div className="gh-months-row" aria-hidden="true">
                          <span className="gh-day-spacer" />
                          <div className="gh-months-track">
                            {monthLabels.map((m) => (
                              <span
                                key={`${m.label}-${m.colIdx}`}
                                className="gh-month-label"
                                style={{ gridColumnStart: m.colIdx + 1 }}
                              >
                                {m.label}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="gh-calendar-body">
                          <div className="gh-weekdays" aria-hidden="true">
                            <span />
                            <span>Mon</span>
                            <span />
                            <span>Wed</span>
                            <span />
                            <span>Fri</span>
                            <span />
                          </div>

                          <div
                            className={`gh-weeks-grid${gridInView || visible ? ' is-wave-in' : ''}`}
                            role="grid"
                            aria-label="12-month GitHub contribution calendar"
                            onMouseLeave={() => setHoveredDay(null)}
                          >
                            {weeks.map((week, wIdx) => (
                              <div key={wIdx} className="gh-week-col" role="row">
                                {week.map((day, dIdx) => {
                                  if (!day) {
                                    return <span key={`empty-${wIdx}-${dIdx}`} className="gh-cell-empty" aria-hidden="true" />
                                  }
                                  const isSelected = hoveredDay?.date === day.date
                                  const xPct = Math.min(88, Math.max(12, ((wIdx + 0.5) / weeks.length) * 100))
                                  const waveDelay = Math.min(680, wIdx * 10 + dIdx * 18)
                                  return (
                                    <button
                                      key={day.date}
                                      type="button"
                                      role="gridcell"
                                      data-level={day.level}
                                      className={`gh-cell${isSelected ? ' is-active' : ''}`}
                                      style={{ '--cell-delay': `${waveDelay}ms` }}
                                      aria-label={`${day.count} ${day.count === 1 ? 'contribution' : 'contributions'} on ${formatDateReadable(day.date)}`}
                                      onMouseEnter={() => setHoveredDay({ ...day, xPct })}
                                      onFocus={() => setHoveredDay({ ...day, xPct })}
                                      onBlur={() => setHoveredDay((prev) => (prev?.date === day.date ? null : prev))}
                                      onClick={() =>
                                        setHoveredDay((prev) =>
                                          prev?.date === day.date ? null : { ...day, xPct }
                                        )
                                      }
                                    />
                                  )
                                })}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="gh-heatmap-foot">
                    <span className="gh-calendar-note">
                      Source: Public GitHub contribution calendar
                    </span>
                    <div className="gh-legend" aria-label="Contribution intensity legend">
                      <span>Less</span>
                      {[0, 1, 2, 3, 4].map((lvl) => (
                        <span key={lvl} className="gh-legend-box" data-level={lvl} aria-hidden="true" />
                      ))}
                      <span>More</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="gh-contrib-fallback">
                  <p>
                    Live contribution graph data could not be retrieved right now. View the verified contribution calendar on GitHub or enable server-side GraphQL caching.
                  </p>
                  <a
                    href={profile.html_url || PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                  >
                    <span>View Calendar on GitHub</span>
                    <ExternalLink size={13} aria-hidden="true" />
                  </a>
                </div>
              )}
            </Motion.div>

            {/* Selected Repositories (2-column grid, direct external links) */}
            {selectedRepos.length > 0 && (
              <div className="gh-repos-section">
                <div className="gh-repos-head">
                  <h3 className="gh-block-title">Selected Repositories</h3>
                </div>

                <div className="gh-repos-grid">
                  {selectedRepos.map((repo, idx) => (
                    <TiltedGlareCard key={repo.id} maxTilt={5} glareOpacity={0.14}>
                      <Motion.article
                        className="gh-repo-card"
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{
                          duration: 0.45,
                          delay: idx * 0.06,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                      >
                        <div className="gh-repo-top">
                          <div className="gh-repo-title-wrap">
                            <BookMarked size={15} className="gh-repo-icon" aria-hidden="true" />
                            <a
                              href={repo.html_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="gh-repo-name"
                            >
                              {repo.displayName}
                            </a>
                          </div>

                          <a
                            href={repo.html_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="gh-repo-ext"
                            aria-label={`Open ${repo.displayName} on GitHub`}
                          >
                            <ExternalLink size={14} aria-hidden="true" />
                          </a>
                        </div>

                        <p className="gh-repo-desc">{repo.summary}</p>

                        <div className="gh-repo-foot">
                          {repo.language && (
                            <span className="gh-repo-lang">
                              <span
                                className="gh-lang-dot"
                                style={{ backgroundColor: getLangToken(repo.language) }}
                                aria-hidden="true"
                              />
                              {repo.language}
                            </span>
                          )}

                          {repo.stargazers_count > 0 && (
                            <span className="gh-repo-metric">
                              <Star size={12} aria-hidden="true" />
                              {repo.stargazers_count}
                            </span>
                          )}

                          {repo.forks_count > 0 && (
                            <span className="gh-repo-metric">
                              <GitFork size={12} aria-hidden="true" />
                              {repo.forks_count}
                            </span>
                          )}

                          <span className="gh-repo-updated">
                            Updated {formatUpdatedDate(repo.pushed_at || repo.updated_at)}
                          </span>
                        </div>
                      </Motion.article>
                    </TiltedGlareCard>
                  ))}
                </div>
              </div>
            )}

            {/* E. View Full GitHub Profile Footer Action */}
            <div className="gh-footer-cta">
              <a
                href={profile.html_url || PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary gh-full-btn"
              >
                <span>View Full GitHub Profile</span>
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
