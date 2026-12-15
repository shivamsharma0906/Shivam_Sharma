export type PerformanceTier = 'high' | 'mid' | 'low'

/**
 * Computes adaptive animation/WebGL quality tier based on device CPU cores,
 * device memory, data-saver preference, and mobile/touch viewport.
 */
export function getAdaptiveTier(): PerformanceTier {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'mid'
  }

  const nav = navigator as Navigator & {
    deviceMemory?: number
    connection?: { saveData?: boolean; effectiveType?: string }
  }

  if (nav.connection?.saveData || nav.connection?.effectiveType === '2g') {
    return 'low'
  }

  const cores = navigator.hardwareConcurrency || 4
  const mem = nav.deviceMemory || 4
  const isCoarseMobile =
    window.innerWidth <= 768 && window.matchMedia?.('(pointer: coarse)').matches

  if (cores <= 2 || mem <= 2) {
    return 'low'
  }

  if (isCoarseMobile) {
    return cores >= 6 && mem >= 6 ? 'mid' : 'low'
  }

  if (cores <= 4 || mem <= 4) {
    return 'mid'
  }

  return 'high'
}
