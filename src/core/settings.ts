import type { SourceId } from './sources'

export const SOURCE_IDS: SourceId[] = ['netease', 'qq', 'kugou', 'migu']

export const TIMEOUT_MIN_MS = 1000
export const TIMEOUT_MAX_MS = 20000
export const DEFAULT_TIMEOUT_MS = 6500

export type SourceToggles = Record<SourceId, boolean>

export interface LyricSettings {
  autoFill: boolean
  filterPlainText: boolean
  sources: SourceToggles
  timeoutMs: number
}

export interface SettingsUpdateResult {
  settings: LyricSettings
  error: string
}

export function defaultSettings(): LyricSettings {
  return {
    autoFill: true,
    filterPlainText: true,
    sources: { netease: true, qq: true, kugou: true, migu: true },
    timeoutMs: DEFAULT_TIMEOUT_MS,
  }
}

export function cloneSettings(value: LyricSettings): LyricSettings {
  return {
    autoFill: value.autoFill !== false,
    filterPlainText: true,
    sources: {
      netease: value.sources?.netease !== false,
      qq: value.sources?.qq !== false,
      kugou: value.sources?.kugou !== false,
      migu: value.sources?.migu !== false,
    },
    timeoutMs: value.timeoutMs,
  }
}

export function parseTimeoutMs(value: unknown): number | null {
  let num: number
  if (typeof value === 'number') num = value
  else if (typeof value === 'string' && value.trim() !== '') num = Number(value.trim())
  else return null
  if (!Number.isFinite(num)) return null
  const rounded = Math.round(num)
  if (rounded < TIMEOUT_MIN_MS || rounded > TIMEOUT_MAX_MS) return null
  return rounded
}

/** 规范化本地缓存/旧版本数据：缺失或非法字段回退默认值，过滤器始终开启。 */
export function normalizeSettings(raw: unknown): LyricSettings {
  const settings = defaultSettings()
  if (!raw || typeof raw !== 'object') return settings
  const source = raw as Record<string, any>
  if (typeof source.autoFill === 'boolean') settings.autoFill = source.autoFill
  settings.filterPlainText = true
  if (source.sources && typeof source.sources === 'object') {
    for (const id of SOURCE_IDS) {
      if (typeof source.sources[id] === 'boolean') settings.sources[id] = source.sources[id]
    }
  }
  if (!SOURCE_IDS.some(id => settings.sources[id])) settings.sources = defaultSettings().sources
  const timeout = parseTimeoutMs(source.timeoutMs)
  if (timeout !== null) settings.timeoutMs = timeout
  return settings
}

/** 校验并合并设置页提交：任一项非法则整体拒绝，返回的新对象不改动 current。 */
export function applySettingsUpdate(current: LyricSettings, input: unknown): SettingsUpdateResult {
  const next = cloneSettings(current)
  if (!input || typeof input !== 'object') return { settings: next, error: '设置数据无效' }
  const patch = input as Record<string, any>
  if (patch.autoFill !== undefined) {
    if (typeof patch.autoFill !== 'boolean') return { settings: next, error: '自动补词开关无效' }
    next.autoFill = patch.autoFill
  }
  if (patch.sources !== undefined) {
    if (!patch.sources || typeof patch.sources !== 'object') return { settings: next, error: '音源开关数据无效' }
    for (const id of SOURCE_IDS) {
      if (patch.sources[id] === undefined) continue
      if (typeof patch.sources[id] !== 'boolean') return { settings: next, error: '音源开关数据无效' }
      next.sources[id] = patch.sources[id]
    }
    if (!SOURCE_IDS.some(id => next.sources[id])) return { settings: next, error: '至少保留一个已启用的歌词来源' }
  }
  if (patch.timeoutMs !== undefined) {
    const timeout = parseTimeoutMs(patch.timeoutMs)
    if (timeout === null) {
      return { settings: next, error: '超时时间需为 ' + TIMEOUT_MIN_MS + '–' + TIMEOUT_MAX_MS + ' 毫秒之间的整数' }
    }
    next.timeoutMs = timeout
  }
  next.filterPlainText = true
  return { settings: next, error: '' }
}

export function enabledSourceIds(settings: LyricSettings): SourceId[] {
  return SOURCE_IDS.filter(id => settings.sources[id])
}
