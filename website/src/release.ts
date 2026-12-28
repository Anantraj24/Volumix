import { repo } from './site.ts'

export const releaseApi = 'https://api.github.com/repos/Anantraj24/Volumix/releases/latest'
export type Release = { tag: string; bytes: number; url: string }

export const fallback: Release = {
  tag: 'v2.0',
  bytes: 74_405_809,
  url: `${repo}/releases/download/v2.0/Volumix_V2.0_Stable.apk`,
}

const object = (value: unknown): Record<string, unknown> | null =>
  typeof value === 'object' && value !== null ? value as Record<string, unknown> : null
const validTag = (tag: unknown): tag is string =>
  typeof tag === 'string' && /^[a-z\d._-]{1,80}$/i.test(tag) && !/^\.{1,2}$/.test(tag)
const validAsset = (name: unknown): name is string =>
  typeof name === 'string' && /^[a-z\d][a-z\d._-]*\.apk$/i.test(name) && !/(?:^|[-_.])(debug|beta|alpha|nightly|unsigned|preview|test|canary|snapshot|rc\d*)(?:[-_.]|$)/i.test(name)
const validSize = (n: unknown): n is number =>
  typeof n === 'number' && Number.isSafeInteger(n) && n > 0

export function parseRelease(data: unknown): Release | null {
  const raw = object(data)
  if (!raw || raw.draft !== false || raw.prerelease !== false || !validTag(raw.tag_name) || !Array.isArray(raw.assets)) return null
  const tag = raw.tag_name
  const options = raw.assets.flatMap(value => {
    const asset = object(value)
    if (!asset || !validAsset(asset.name) || !validSize(asset.size)) return []
    if (asset.state && asset.state !== 'uploaded') return []
    const url = `${repo}/releases/download/${tag}/${asset.name}`
    if (asset.browser_download_url !== url) return []
    const universal = /(?:^|[-_.])(universal|all|fat)(?:[-_.]|$)/i.test(asset.name)
    const split = /arm64|armeabi|x86|(?:^|[-_.])split(?:[-_.]|$)/i.test(asset.name)
    if (split) return []
    return [{ tag, bytes: asset.size, url, rank: universal ? 0 : 1 }]
  }).sort((a, b) => a.rank - b.rank || a.url.localeCompare(b.url))
  const choice = options[0]
  return choice ? { tag: choice.tag, bytes: choice.bytes, url: choice.url } : null
}

export const releaseLabel = (release: Release) =>
  `${release.tag.replace(/^v/i, 'v').replace(/[-_.]stable$/i, '')} stable`
export const releaseSize = (release: Release) =>
  `${new Intl.NumberFormat('en', { maximumFractionDigits: 1 }).format(release.bytes / 1_000_000)} MB`

const cacheKey = 'volumix:stable-release:v1'
const ttl = 12 * 60 * 60 * 1_000
const backoffKey = 'volumix:stable-release:retry'
const readCache = () => {
  try {
    const value = object(JSON.parse(localStorage.getItem(cacheKey) ?? 'null'))
    if (!value || typeof value.at !== 'number' || Date.now() - value.at > ttl || value.at > Date.now()) return null
    return parseRelease(value.source)
  } catch { return null }
}

export async function latestRelease(signal: AbortSignal): Promise<Release> {
  const cached = readCache()
  if (cached) return cached
  try {
    if (Number(localStorage.getItem(backoffKey)) > Date.now()) return fallback
  } catch { /* storage is optional */ }
  const request = new AbortController()
  const cancel = () => request.abort()
  if (signal.aborted) return fallback
  signal.addEventListener('abort', cancel, { once: true })
  const deadline = setTimeout(cancel, 4500)
  try {
    const res = await fetch(releaseApi, {
      signal: request.signal,
      headers: { Accept: 'application/vnd.github+json' },
      credentials: 'omit',
    })
    if (res.status === 403 || res.status === 429) {
      const reset = Number(res.headers.get('x-ratelimit-reset')) * 1000
      const retry = Number(res.headers.get('retry-after')) * 1000
      const deadline = Math.min(Date.now() + ttl, Math.max(reset || 0, Date.now() + (retry || 30 * 60 * 1000)))
      try { localStorage.setItem(backoffKey, String(deadline)) } catch { /* storage is optional */ }
    }
    if (!res.ok) return fallback
    const source: unknown = await res.json()
    const release = parseRelease(source)
    if (!release) return fallback
    try { localStorage.setItem(cacheKey, JSON.stringify({ at: Date.now(), source })) } catch { /* storage is optional */ }
    return release
  } catch { return fallback } finally {
    clearTimeout(deadline)
    signal.removeEventListener('abort', cancel)
  }
}
