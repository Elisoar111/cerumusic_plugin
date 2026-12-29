export interface LyricLine {
  startTimeMs: number
  text: string
  translation?: string
}

export interface ParsedLyric {
  lines: LyricLine[]
  plainText?: string
  synced: boolean
}

const TIME_TAG = /^\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/
const META_TAG = /^\[(?:ti|ar|al|by|au|re|ve|length|offset|kana|language|id|hash|sign|qq|total)\b[^\]]*\]/i
const HEAD_CREDIT = /^(?:歌曲名|歌手名|歌名|专辑名)\s+/
const CREDIT = /^[\[(（]?(作词|作曲|编曲|制作人|监制|混音|母带|录音|和声|出品|发行|统筹|吉他|贝斯|鼓|键盘|弦乐|人声|词|曲|(lyrics?|composed?|arranged?|written|produced?|words|music)\s+by)[\])）]?\s*[:：]/i

export function decodeEntities(input: string): string {
  return String(input ?? '')
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, code: string) => String.fromCharCode(parseInt(code, 16)))
    .replace(/\s+/g, ' ')
    .trim()
}

export function stripHtml(input: string): string {
  return decodeEntities(String(input ?? '').replace(/<[^>]*>/g, ''))
}

function fractionToMs(fraction: string | undefined): number {
  if (!fraction) return 0
  if (fraction.length === 1) return Number(fraction) * 100
  if (fraction.length === 2) return Number(fraction) * 10
  return Number(fraction.slice(0, 3))
}

function leadingTags(line: string): { times: number[]; rest: string } {
  const times: number[] = []
  let rest = line
  let match = TIME_TAG.exec(rest)
  while (match) {
    const minutes = Number(match[1])
    const seconds = Number(match[2])
    if (Number.isFinite(minutes) && Number.isFinite(seconds)) {
      times.push(minutes * 60000 + seconds * 1000 + fractionToMs(match[3]))
    }
    rest = rest.slice(match[0].length)
    match = TIME_TAG.exec(rest)
  }
  return { times, rest }
}

function readOffset(text: string): number {
  const match = /\[offset:\s*([+-]?\d+)\s*\]/i.exec(text)
  const value = match ? Number(match[1]) : 0
  return Number.isFinite(value) ? value : 0
}

function cleanLineText(input: string): string {
  return input
    .replace(/<\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function readTimed(text: string, offset: number): LyricLine[] {
  const lines: LyricLine[] = []
  for (const raw of text.split('\n')) {
    const { times, rest } = leadingTags(raw.trim())
    if (!times.length) continue
    const content = cleanLineText(rest)
    if (!content) continue
    if (CREDIT.test(content)) continue
    if (times.some(time => time + offset <= 5000) && HEAD_CREDIT.test(content)) continue
    for (const time of times) lines.push({ startTimeMs: Math.max(0, Math.round(time + offset)), text: content })
    if (times.length > 1) continue
  }
  return lines
}

export function cleanPlainText(text: string): string {
  const kept = text
    .split('\n')
    .map(line => cleanLineText(line))
    .filter(line => !!line && !META_TAG.test(line) && !(CREDIT.test(line) || HEAD_CREDIT.test(line)))
  return kept.join('\n').trim()
}

export function isInstrumentalPlaceholder(text: string): boolean {
  const value = String(text ?? '').trim()
  if (!value) return false
  if (value.length > 160) return false
  return /纯音乐|没有填词的纯音乐|请欣赏|instrumental/i.test(value)
}

export function parseLrc(raw: string, translationRaw?: string): ParsedLyric {
  const text = String(raw ?? '').replace(/\r\n?/g, '\n')
  if (!text.trim()) return { lines: [], synced: false }
  const offset = readOffset(text)
  const main = readTimed(text, offset)
  if (!main.length) {
    const plain = cleanPlainText(text)
    return plain ? { lines: [], plainText: plain, synced: false } : { lines: [], synced: false }
  }
  const translation = readTimed(String(translationRaw ?? '').replace(/\r\n?/g, '\n'), offset)
  const byTime = new Map<number, string>()
  for (const item of translation) if (item.text) byTime.set(item.startTimeMs, item.text)
  const aligned = translation.length && translation.length <= main.length ? translation : []
  const merged: LyricLine[] = []
  const index = new Map<number, number>()
  main.forEach((line, position) => {
    if (byTime.has(line.startTimeMs)) {
      line.translation = byTime.get(line.startTimeMs)
    } else if (aligned.length && aligned.length === main.length && aligned[position]) {
      line.translation = aligned[position].text
    }
    const seen = index.get(line.startTimeMs)
    if (seen !== undefined) {
      const existing = merged[seen]
      if (existing.text === line.text) return
      if (!existing.translation) {
        existing.translation = line.text
        return
      }
    }
    index.set(line.startTimeMs, merged.length)
    merged.push(line)
  })
  merged.sort((a, b) => a.startTimeMs - b.startTimeMs)
  return { lines: merged, synced: true }
}

export function parseKuwoLyric(payload: unknown): ParsedLyric {
  const data = payload as Record<string, any> | null
  const list = data?.data?.lrclist ?? data?.lrclist ?? data?.data?.data?.lrclist
  if (!Array.isArray(list)) return { lines: [], synced: false }
  const lines: LyricLine[] = []
  for (const item of list) {
    const seconds = Number((item as any)?.time)
    const text = decodeEntities(String((item as any)?.lineLyric ?? ''))
    if (!Number.isFinite(seconds) || !text) continue
    if (/^[/\s]+$/.test(text)) continue
    lines.push({ startTimeMs: Math.max(0, Math.round(seconds * 1000)), text })
  }
  lines.sort((a, b) => a.startTimeMs - b.startTimeMs)
  return { lines, synced: lines.length > 0 }
}

export function lyricLineCount(lyric: unknown): number {
  if (!lyric || typeof lyric !== 'object') return 0
  const lines = (lyric as Record<string, any>).lines
  if (!Array.isArray(lines)) return 0
  return lines.filter((line: any) => typeof line?.text === 'string' && line.text.trim()).length
}

export function isEmptyLyric(lyric: unknown): boolean {
  if (!lyric || typeof lyric !== 'object') return true
  const value = lyric as Record<string, any>
  if (lyricLineCount(lyric) > 0) return false
  const plain = typeof value.plainText === 'string' ? value.plainText.trim() : ''
  if (plain && !isInstrumentalPlaceholder(plain)) return false
  return true
}

export function isUsableLyric(parsed: ParsedLyric | null | undefined): boolean {
  if (!parsed) return false
  if (parsed.lines.length >= 3) return true
  if (parsed.lines.length > 0) return true
  if (parsed.plainText && parsed.plainText.length >= 12 && !isInstrumentalPlaceholder(parsed.plainText)) return true
  return false
}

export function buildDocument(ref: { providerId: string; id: string }, parsed: ParsedLyric): Record<string, unknown> {
  const lines = parsed.lines
    .filter(line => !!line.text.trim())
    .map(line => ({
      startTimeMs: Math.round(Math.max(0, line.startTimeMs)),
      text: line.text.trim().slice(0, 60000),
      ...(line.translation && line.translation.trim() ? { translation: line.translation.trim().slice(0, 60000) } : {}),
    }))
  lines.sort((a, b) => a.startTimeMs - b.startTimeMs)
  const plainText = parsed.plainText?.trim()
  return {
    format: 'crlyric',
    version: 1,
    track: { kind: 'track', providerId: ref.providerId, id: ref.id },
    offsetMs: 0,
    lines,
    ...(!lines.length && plainText ? { plainText: plainText.slice(0, 200000) } : {}),
  }
}

export function toPreviewLines(parsed: ParsedLyric, limit = 80): { time: string; text: string }[] {
  if (parsed.lines.length) {
    return parsed.lines.slice(0, limit).map(line => ({ time: formatMs(line.startTimeMs), text: line.text }))
  }
  if (parsed.plainText) {
    return parsed.plainText.split('\n').slice(0, limit).map(text => ({ time: '', text }))
  }
  return []
}

export function formatMs(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return minutes + ':' + String(seconds).padStart(2, '0')
}
export function decodeEntitiesLines(input: string): string {
  const expanded = String(input || '')
    .replace(/&#0*13;|&#x0*[dD];/g, '')
    .replace(/&#0*10;|&#x0*[aA];/g, '\n')
  return expanded
    .split(/\r?\n/)
    .map(line => decodeEntities(line).trim())
    .filter((line, index, arr) => line.length > 0 || (index > 0 && index < arr.length - 1))
    .join('\n')
}

