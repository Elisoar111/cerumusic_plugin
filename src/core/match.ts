const PUNCTUATION = /[\s\u3000!-\/:-@\[-`{-~、。，！？；：（）【】《》「」『』·—…～"'“”‘’]/g
const VERSION_PATTERNS: { tag: string; pattern: RegExp }[] = [
  { tag: 'live', pattern: /\blive\b|现场|演唱会/i },
  { tag: 'instrumental', pattern: /伴奏|instrumental|off\s*vocal|karaoke|纯音乐/i },
  { tag: 'remix', pattern: /remix|\bdj\b|加速|慢速|降调/i },
  { tag: 'cover', pattern: /\bcover\b|翻唱/i },
  { tag: 'acoustic', pattern: /acoustic|不插电/i },
  { tag: 'demo', pattern: /\bdemo\b/i },
  { tag: 'ringtone', pattern: /铃声|彩铃|ringtone/i },
]

export function normalize(input: string): string {
  return String(input ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(PUNCTUATION, '')
}

export function baseTitle(input: string): string {
  return normalize(String(input ?? '').replace(/[（(\[【].*?[)）\]】]/g, ' '))
}

export function versionTags(input: string): Set<string> {
  const tags = new Set<string>()
  const text = String(input ?? '')
  for (const item of VERSION_PATTERNS) if (item.pattern.test(text)) tags.add(item.tag)
  return tags
}

function bigrams(value: string): Set<string> {
  const out = new Set<string>()
  if (!value) return out
  if (value.length === 1) {
    out.add(value)
    return out
  }
  for (let index = 0; index < value.length - 1; index += 1) out.add(value.slice(index, index + 2))
  return out
}

export function similarity(a: string, b: string): number {
  if (!a || !b) return 0
  if (a === b) return 1
  const left = bigrams(a)
  const right = bigrams(b)
  let shared = 0
  for (const gram of left) if (right.has(gram)) shared += 1
  const dice = (2 * shared) / (left.size + right.size)
  const contains = a.includes(b) || b.includes(a) ? 0.92 : 0
  return Math.max(dice, contains)
}

export function artistScore(artists: string[], candidate: string): number {
  const left = artists.map(normalize).filter(Boolean)
  const right = String(candidate ?? '')
    .split(/[/、,&;]|\bfeat\.?\b|\bft\.?\b/i)
    .map(normalize)
    .filter(Boolean)
  if (!left.length || !right.length) return 0
  let best = 0
  for (const a of left) {
    for (const b of right) {
      if (!a || !b) continue
      if (a === b) best = Math.max(best, 1)
      else if (a.includes(b) || b.includes(a)) best = Math.max(best, 0.75)
      else best = Math.max(best, similarity(a, b) * 0.6)
    }
  }
  return best
}

export type ScoreInput = { title: string; artist: string; durationSec?: number }

export function scoreCandidate(
  title: string,
  artists: string[],
  candidate: ScoreInput,
): { score: number; titleSim: number } {
  const queryTags = versionTags(title)
  const candidateTags = versionTags(candidate.title)
  const titleSim = similarity(baseTitle(title), baseTitle(candidate.title))
  let score = titleSim
  score += artistScore(artists, candidate.artist) * 0.35
  for (const tag of candidateTags) if (!queryTags.has(tag)) score -= 0.6
  for (const tag of queryTags) if (!candidateTags.has(tag)) score -= 0.35
  return { score, titleSim }
}

export function rankCandidates<T extends ScoreInput>(title: string, artists: string[], list: T[]): T[] {
  return list
    .map(item => ({ item, score: scoreCandidate(title, artists, item).score }))
    .sort((a, b) => b.score - a.score)
    .map(entry => entry.item)
}
