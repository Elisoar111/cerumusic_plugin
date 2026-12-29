import { definePlugin } from '@shiqianjiang/ceru-plugin-sdk'
import {
  buildDocument,
  formatMs,
  isEmptyLyric,
  isUsableLyric,
  lyricLineCount,
  toPreviewLines,
} from './core/lyrics'
import { artistScore, baseTitle, scoreCandidate, normalize, versionTags } from './core/match'
import {
  SOURCE_LABELS,
  loadHit,
  searchKugou,
  searchMigu,
  searchNetease,
  searchQQ,
  type Fetcher,
  type SearchHit,
  type SourceId,
} from './core/sources'
import {
  TaskHub,
  abortError,
  isAbortError,
  raceAbort,
  throwIfAborted,
  type CancelTask,
} from './core/cancel'
import {
  DEFAULT_TIMEOUT_MS,
  SOURCE_IDS,
  TIMEOUT_MAX_MS,
  TIMEOUT_MIN_MS,
  applySettingsUpdate,
  cloneSettings,
  defaultSettings,
  enabledSourceIds,
  normalizeSettings,
  type LyricSettings,
} from './core/settings'

type TrackRef = { kind: 'track'; providerId: string; id: string }
type OperationTrack = { ref: TrackRef; title: string; metadata: { artists: string[] } }
type LyricLineDoc = { startTimeMs: number; text: string; translation?: string }
type LyricDoc = {
  format: 'crlyric'
  version: 1
  track: TrackRef
  offsetMs: number
  lines: LyricLineDoc[]
  plainText?: string
}
type StoredSelection = {
  source: SourceId
  lyricId: string
  title: string
  artist: string
  synced: boolean
  savedAt: number
  lines: LyricLineDoc[]
  plainText?: string
}
type AutoEntry = { doc: LyricDoc; savedAt: number; title: string; artist: string }

const STORE_KEY = 'lyric-finder.store.v1'
const AUTO_TTL = 30 * 60 * 1000
const AUTO_RETRY = 3 * 60 * 1000

/** 任务槽位：每个槽位同时只允许一个任务，新任务会立即中止同槽位的旧任务。 */
const PICKER_SEARCH = 'picker.search'
const PICKER_MORE = 'picker.more'
const PICKER_PREVIEW = 'picker.preview'
const PICKER_APPLY = 'picker.apply'
const AUTO_FETCH = 'auto.fetch'

const PICKER_SLOTS = new Set<string>([PICKER_SEARCH, PICKER_MORE, PICKER_PREVIEW, PICKER_APPLY])

function tidy(value: unknown): string {
  return String(value ?? '').replace(/\s+/g, ' ').trim()
}

function trackKey(track: OperationTrack): string {
  const artists = (track.metadata?.artists ?? []).map(tidy).join('/')
  return tidy(track.title) + '|' + artists
}

function reasonText(reason: unknown): string {
  return reason instanceof Error ? reason.message : String(reason ?? '未知错误')
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => {
    setTimeout(resolve, ms)
  })
}

export default definePlugin((ctx) => {
  const tasks = new TaskHub()
  let settings: LyricSettings = defaultSettings()
  const selections = new Map<string, StoredSelection>()
  const autoDocs = new Map<string, AutoEntry>()
  const autoAttempts = new Map<string, number>()
  const originals = new Set<string>()
  const tracks = new Map<string, OperationTrack>()
  const candidates = new Map<string, SearchHit>()
  const previewing = new Set<string>()
  const plainStatus = new WeakMap<SearchHit, boolean>()
  let currentKey = ''
  let searchQuery = ''
  let searching = false
  let moreLoading = false
  let lyricsGranted = false
  let netGranted = false
  let hookReady = false
  let message = ''
  let errorText = ''
  let storePromise: Promise<void> | null = null
  let persistChain: Promise<void> = Promise.resolve()
  let autoInflightKey = ''
  let pickerActive = false
  let offViews: any = null

  const fetcher: Fetcher = async (url, request) => {
    const signal = request.operation?.signal as AbortSignal | undefined
    throwIfAborted(signal)
    try {
      const response = await raceAbort(
        Promise.resolve(
          ctx.http.request({
            url,
            permissionKey: 'net',
            method: 'GET',
            headers: request.headers,
            timeoutMs: request.timeoutMs,
            operation: request.operation,
          }),
        ),
        signal,
      )
      const body = response.body
      return {
        status: Number(response.status) || 0,
        text: typeof body === 'string' ? body : JSON.stringify(body ?? null),
      }
    } catch (reason) {
      if (isAbortError(reason) || signal?.aborted) throw abortError(signal?.reason ?? reason, '网络请求已取消')
      throw reason
    }
  }

  // ---------- 设置 ----------

  function settingsState(extra: Record<string, any> = {}): Record<string, any> {
    return {
      settings: cloneSettings(settings),
      sources: SOURCE_IDS.map(id => ({
        id,
        label: SOURCE_LABELS[id],
        enabled: settings.sources[id],
      })),
      enabledSources: enabledSourceIds(settings).map(id => SOURCE_LABELS[id]),
      limits: { min: TIMEOUT_MIN_MS, max: TIMEOUT_MAX_MS, default: DEFAULT_TIMEOUT_MS },
      filterPlainText: true,
      activeTasks: tasks.list().map(task => ({ slot: task.slot, label: task.label })),
      ...extra,
    }
  }

  // ---------- 存储 ----------

  async function loadStoreInner(): Promise<void> {
    try {
      const raw = await ctx.storage.get(STORE_KEY)
      const value = raw && typeof raw === 'object' ? (raw as Record<string, any>) : null
      settings = normalizeSettings(value?.settings)
      if (Array.isArray(value?.originals)) {
        for (const key of value.originals) if (typeof key === 'string' && key) originals.add(key)
      }
      if (value?.selections && typeof value.selections === 'object') {
        for (const [key, item] of Object.entries(value.selections as Record<string, any>)) {
          if (!item || !Array.isArray(item.lines)) continue
          const source = String(item.source ?? '')
          if (!(source in SOURCE_LABELS)) continue
          selections.set(key, {
            source: source as SourceId,
            lyricId: String(item.lyricId ?? ''),
            title: String(item.title ?? ''),
            artist: String(item.artist ?? ''),
            synced: item.synced === true,
            savedAt: Number(item.savedAt) || 0,
            lines: item.lines
              .filter((line: any) => line && typeof line.text === 'string' && Number.isFinite(Number(line.startTimeMs)))
              .map((line: any) => ({
                startTimeMs: Math.max(0, Math.round(Number(line.startTimeMs))),
                text: String(line.text),
                ...(typeof line.translation === 'string' && line.translation ? { translation: line.translation } : {}),
              })),
            ...(typeof item.plainText === 'string' && item.plainText ? { plainText: item.plainText } : {}),
          })
        }
      }
    } catch (reason) {
      ctx.log.warn('读取歌词选择缓存失败：' + reasonText(reason))
    }
  }

  /** 共享同一次初始化，避免并发触发 handleTransform 时提前读到空设置。 */
  function loadStore(): Promise<void> {
    if (!storePromise) storePromise = loadStoreInner()
    return storePromise
  }

  async function refreshPermissions(): Promise<void> {
    try {
      const result = await ctx.permissions.query({ key: 'lyrics' })
      lyricsGranted = result.status === 'granted'
    } catch {
      lyricsGranted = false
    }
    try {
      const result = await ctx.permissions.query({ key: 'net' })
      netGranted = result.status === 'granted'
    } catch {
      netGranted = false
    }
  }

  function persist(): Promise<void> {
    const ordered = [...selections.entries()].sort((a, b) => b[1].savedAt - a[1].savedAt).slice(0, 30)
    const payload = {
      settings: cloneSettings(settings),
      selections: Object.fromEntries(ordered),
      originals: [...originals].slice(-60),
    }
    const run = async (): Promise<void> => {
      try {
        await ctx.storage.set(STORE_KEY, payload as any)
      } catch (reason) {
        ctx.log.warn('保存歌词选择失败：' + reasonText(reason))
      }
    }
    persistChain = persistChain.then(run, run)
    return persistChain
  }

  function withTrack(doc: LyricDoc, ref: TrackRef): LyricDoc {
    return {
      format: 'crlyric',
      version: 1,
      track: { kind: 'track', providerId: ref.providerId, id: ref.id },
      offsetMs: Number.isFinite(doc.offsetMs) ? doc.offsetMs : 0,
      lines: doc.lines,
      ...(doc.plainText ? { plainText: doc.plainText } : {}),
    }
  }

  function docFromSelection(selection: StoredSelection, ref: TrackRef): LyricDoc {
    return withTrack(
      {
        format: 'crlyric',
        version: 1,
        track: ref,
        offsetMs: 0,
        lines: selection.lines,
        ...(selection.plainText ? { plainText: selection.plainText } : {}),
      },
      ref,
    )
  }

  function emptyDoc(ref: TrackRef): LyricDoc {
    return { format: 'crlyric', version: 1, track: ref, offsetMs: 0, lines: [] }
  }

  function rankAuto(track: OperationTrack, hits: SearchHit[]): SearchHit[] {
    const artists = track.metadata?.artists ?? []
    const wanted = baseTitle(track.title)
    if (!wanted) return []
    const named = artists.some(name => !!tidy(name))
    return hits
      .map(hit => ({ hit, ...scoreCandidate(track.title, artists, hit) }))
      .filter(item => {
        const got = baseTitle(item.hit.title)
        if (!got) return false
        if (got === wanted) return true
        if (item.titleSim < 0.8) return false
        return !named || artistScore(artists, item.hit.artist) >= 0.5
      })
      .sort((a, b) => b.score - a.score)
      .map(item => item.hit)
  }

  function rankAll(track: OperationTrack, hits: SearchHit[]): SearchHit[] {
    const artists = track.metadata?.artists ?? []
    return hits
      .map(hit => ({ hit, ...scoreCandidate(track.title, artists, hit) }))
      .sort((a, b) => b.score - a.score)
      .map(item => item.hit)
  }

  function trimAutoDocs(): void {
    if (autoDocs.size <= 40) return
    const entries = [...autoDocs.entries()].sort((a, b) => b[1].savedAt - a[1].savedAt).slice(0, 40)
    autoDocs.clear()
    for (const [entryKey, entry] of entries) autoDocs.set(entryKey, entry)
  }

  function autoQueryVariants(track: OperationTrack): string[] {
    const artist = track.metadata?.artists?.[0] ?? ''
    const raw = tidy(track.title)
    const clean = tidy(raw.replace(/^\d+[.、\s-]+/, '').replace(/[（(\[【][^\])）\]】]*[)）\]】]/g, ' '))
    const variants = [
      tidy([raw, artist].filter(Boolean).join(' ')),
      ...(clean && clean !== raw ? [tidy([clean, artist].filter(Boolean).join(' '))] : []),
      ...(artist && clean ? [clean] : []),
    ]
    return variants.filter((item, index) => item.length > 0 && variants.indexOf(item) === index).slice(0, 3)
  }

  // ---------- 后台自动补词（可取消） ----------

  async function invalidate(): Promise<void> {
    try {
      await ctx.hooks.invalidate('lyrics.transform')
    } catch (reason) {
      ctx.log.warn('刷新歌词失败：' + reasonText(reason))
    }
  }

  function cancelAuto(reason: string): boolean {
    const cancelled = tasks.cancel(AUTO_FETCH, reason)
    autoInflightKey = ''
    return cancelled
  }

  async function autoLookup(track: OperationTrack, task: CancelTask): Promise<AutoEntry | null> {
    const artists = track.metadata?.artists ?? []
    const queries = autoQueryVariants(track)
    if (!queries.length) return null
    const timeoutMs = settings.timeoutMs
    const deadline = Date.now() + timeoutMs + 500
    for (const query of queries) {
      throwIfAborted(task.signal)
      const leftForSearch = deadline - Date.now()
      if (leftForSearch < 600) break
      const budget = Math.max(800, Math.min(timeoutMs, leftForSearch - 500))
      const enabled = enabledSourceIds(settings)
      const pending: Promise<SearchHit[]>[] = []
      if (enabled.includes('netease')) pending.push(searchNetease(fetcher, query, task.operation, budget))
      if (enabled.includes('qq')) pending.push(searchQQ(fetcher, query, task.operation, budget))
      if (enabled.includes('kugou')) pending.push(searchKugou(fetcher, query, task.operation, budget))
      if (enabled.includes('migu')) pending.push(searchMigu(fetcher, query, task.operation, budget))
      const settled = await Promise.allSettled(pending)
      throwIfAborted(task.signal)
      if (!tasks.isCurrent(task)) throw abortError('自动补词已被新的任务替换')
      const hits: SearchHit[] = []
      for (const item of settled) if (item.status === 'fulfilled') hits.push(...item.value)
      if (!hits.length) continue
      const ordered = rankAuto(track, hits).slice(0, 4)
      for (const hit of ordered) {
        throwIfAborted(task.signal)
        if (!tasks.isCurrent(task)) throw abortError('自动补词已被新的任务替换')
        const left = deadline - Date.now()
        if (left < 500) break
        const parsed = await loadHit(fetcher, hit, task.operation, Math.min(timeoutMs, Math.max(500, left)))
        throwIfAborted(task.signal)
        if (!parsed || !isUsableLyric(parsed)) continue
        if (parsed.lines.length === 0) continue
        const doc = buildDocument(track.ref, parsed) as LyricDoc
        if (!doc.lines.length && !doc.plainText) continue
        return { doc, savedAt: Date.now(), title: hit.title, artist: hit.artist }
      }
      if (deadline - Date.now() < 1000) break
    }
    void artists
    return null
  }

  function startAutoFetch(track: OperationTrack, key: string, parent: any): void {
    if (autoInflightKey === key && tasks.current(AUTO_FETCH)) return
    const task = tasks.start(AUTO_FETCH, '自动补词', parent)
    autoInflightKey = key
    autoAttempts.set(key, Date.now())
    void (async () => {
      try {
        const entry = await autoLookup(track, task)
        if (!entry) return
        if (!tasks.isCurrent(task)) return
        if (currentKey !== key) return
        autoDocs.set(key, entry)
        trimAutoDocs()
        ctx.log.info('自动补全歌词：' + track.title + '（' + entry.doc.lines.length + ' 行）')
        await invalidate()
      } catch (reason) {
        if (isAbortError(reason) || task.signal.aborted || !tasks.isCurrent(task)) {
          ctx.log.info('自动补词已取消：' + reasonText(reason))
          return
        }
        ctx.log.warn('自动补全失败：' + reasonText(reason))
      } finally {
        if (tasks.isCurrent(task) && autoInflightKey === key) autoInflightKey = ''
        tasks.finish(task)
      }
    })()
  }

  // ---------- 歌词钩子 ----------

  async function handleTransform(op: any): Promise<any> {
    const signal = op?.operation?.signal as AbortSignal | undefined
    const track = op?.input?.track as OperationTrack | undefined
    if (!track || typeof track.title !== 'string' || !track.ref?.id) return undefined
    throwIfAborted(signal)
    const key = trackKey(track)
    const switched = key !== currentKey
    currentKey = key
    tracks.set(key, track)
    if (tracks.size > 80) {
      const oldest = tracks.keys().next().value
      if (typeof oldest === 'string' && oldest !== key) tracks.delete(oldest)
    }
    if (switched) {
      // 切歌：取消上一首歌遗留的自动补词与选择器请求，避免旧结果回写
      cancelPickerTasks('已切换歌曲', { clearCandidates: true })
      cancelAuto('已切换歌曲')
      searchQuery = ''
      message = ''
      errorText = ''
      if (pickerActive) void push()
    }
    try {
      await raceAbort(loadStore(), signal)
    } catch (reason) {
      if (isAbortError(reason) || signal?.aborted) return undefined
    }
    throwIfAborted(signal)
    const selection = selections.get(key)
    const original = op?.input?.lyric
    const originalTimed = lyricLineCount(original) > 0
    if (selection) {
      return selection.lines.length > 0 ? docFromSelection(selection, track.ref) : emptyDoc(track.ref)
    }
    if (originals.has(key)) {
      return originalTimed ? undefined : emptyDoc(track.ref)
    }
    if (originalTimed && !isEmptyLyric(original)) return undefined
    if (!settings.autoFill) return emptyDoc(track.ref)
    const cached = autoDocs.get(key)
    if (cached && Date.now() - cached.savedAt < AUTO_TTL && cached.doc.lines.length > 0) {
      return withTrack(cached.doc, track.ref)
    }
    const attempted = autoAttempts.get(key)
    if (attempted && Date.now() - attempted < AUTO_RETRY) return emptyDoc(track.ref)
    if (!lyricsGranted || !netGranted) {
      void refreshPermissions()
      return emptyDoc(track.ref)
    }
    startAutoFetch(track, key, op?.operation)
    return emptyDoc(track.ref)
  }

  try {
    ctx.hooks.on('lyrics.transform', (async (op: any) => {
      try {
        return await handleTransform(op)
      } catch (reason) {
        if (isAbortError(reason) || op?.operation?.signal?.aborted) return undefined
        ctx.log.warn('歌词补全失败：' + reasonText(reason))
        return undefined
      }
    }) as any)
    hookReady = true
  } catch (reason) {
    hookReady = false
    ctx.log.warn('注册歌词钩子失败：' + reasonText(reason))
  }

  // ---------- 选择器状态 ----------

  function sourceLabel(): string {
    if (!currentKey) return '原歌词'
    const selection = selections.get(currentKey)
    if (selection) {
      const label = SOURCE_LABELS[selection.source] ?? selection.source
      return label + (selection.synced ? ' · 逐行' : ' · 纯文本')
    }
    if (autoDocs.has(currentKey)) return '自动补全 · 逐行'
    return '原歌词'
  }

  function isPlainHit(hit: SearchHit): boolean {
    const known = plainStatus.get(hit)
    if (typeof known === 'boolean') return known
    if (hit.parsed) return hit.parsed.lines.length === 0
    return false
  }

  function buildState(): Record<string, any> {
    const track = tracks.get(currentKey) ?? null
    const selection = currentKey ? selections.get(currentKey) : undefined
    const sourceKind = selection ? 'manual' : autoDocs.has(currentKey) ? 'auto' : 'original'
    const all = [...candidates.values()]
    // 纯文本（无时间戳）歌词一律不展示、不提供开关切回
    const visible = all.filter(hit => hit.parsed && hit.parsed.lines.length > 0)
    const items = visible.map(hit => ({
      key: hit.key,
      source: hit.source,
      sourceLabel: hit.sourceLabel,
      title: hit.title,
      artist: hit.artist,
      album: hit.album,
      duration: hit.durationSec ? formatMs(hit.durationSec * 1000) : '',
      synced: true,
      lyricType: 'synced' as const,
      preview: toPreviewLines(hit.parsed!, 6),
      using: !!selection && selection.source === hit.source && selection.lyricId === hit.lyricId,
      loading: previewing.has(hit.key),
    }))
    const activeTask = tasks.current(PICKER_SEARCH) ?? tasks.current(PICKER_MORE) ?? tasks.current(PICKER_PREVIEW) ?? tasks.current(PICKER_APPLY)
    const anyPreviewLoading = items.some(item => item.loading)
    return {
      track: track ? { title: track.title, artists: track.metadata?.artists ?? [] } : null,
      sourceKind,
      sourceLabel: sourceLabel(),
      autoSuppressed: currentKey ? originals.has(currentKey) : false,
      autoFill: settings.autoFill,
      hookReady: hookReady && lyricsGranted,
      query: searchQuery,
      searching,
      moreLoading,
      cancelable: searching || moreLoading || anyPreviewLoading || !!activeTask,
      activeLabel: searching ? '正在搜索歌词…' : moreLoading ? '正在换一批…' : anyPreviewLoading ? '正在读取歌词…' : '',
      enabledSources: enabledSourceIds(settings).map(id => SOURCE_LABELS[id]),
      timeoutMs: settings.timeoutMs,
      message,
      error: errorText,
      candidates: items,
    }
  }

  async function push(): Promise<void> {
    try {
      await ctx.ui.views.setState('picker', buildState())
    } catch {
      /* 抽屉未打开时宿主可能忽略，属于正常情况 */
    }
  }

  /** 取消选择器相关的在途任务（搜索/换一批/预览/应用歌词）。 */
  function cancelPickerTasks(
    reason: string,
    options: { clearCandidates?: boolean; clearMessage?: boolean } = {},
  ): number {
    const cancelled = tasks.cancelWhere(task => PICKER_SLOTS.has(task.slot), reason)
    const hadPreview = previewing.size > 0
    previewing.clear()
    searching = false
    moreLoading = false
    if (options.clearCandidates) candidates.clear()
    if (options.clearMessage) message = ''
    return cancelled || hadPreview ? Math.max(cancelled, hadPreview ? 1 : 0) : 0
  }

  function handlePickerClosed(): void {
    pickerActive = false
    if (cancelPickerTasks('已关闭歌词选择')) {
      message = ''
      errorText = ''
    }
    // 关闭选择器时不需要更新已卸载的视图状态
  }

  function onUnmounted(info: any): void {
    if (info?.viewId === 'picker') handlePickerClosed()
  }

  if (typeof (ctx.ui as any)?.views?.on === 'function') {
    try {
      offViews = (ctx.ui as any).views.on('unmounted', onUnmounted)
    } catch (reason) {
      offViews = null
      ctx.log.warn('订阅歌词选择器关闭事件失败：' + reasonText(reason))
    }
  }

  // ---------- 候选检索 ----------

  async function collectHits(query: string, operation: any, timeout: number, signal?: AbortSignal): Promise<SearchHit[]> {
    throwIfAborted(signal)
    const enabled = enabledSourceIds(settings)
    const pending: Promise<SearchHit[]>[] = []
    if (enabled.includes('netease')) pending.push(searchNetease(fetcher, query, operation, timeout))
    if (enabled.includes('qq')) pending.push(searchQQ(fetcher, query, operation, timeout))
    if (enabled.includes('kugou')) pending.push(searchKugou(fetcher, query, operation, timeout))
    if (enabled.includes('migu')) pending.push(searchMigu(fetcher, query, operation, timeout))
    if (!pending.length) return []
    const settled = await Promise.allSettled(pending)
    throwIfAborted(signal)
    const hits: SearchHit[] = []
    for (const item of settled) if (item.status === 'fulfilled') hits.push(...item.value)
    const seen = new Set<string>()
    const unique: SearchHit[] = []
    for (const hit of hits) {
      if (seen.has(hit.key)) continue
      seen.add(hit.key)
      unique.push(hit)
    }
    const track = tracks.get(currentKey)
    if (!track) return unique.slice(0, 12)
    const artists = track.metadata?.artists ?? []
    const ranked = rankAll(track, unique)
    const base = baseTitle(track.title)
    const relevant = base.length >= 2
      ? ranked.filter(hit => scoreCandidate(track.title, artists, hit).titleSim >= 0.35)
      : ranked
    const pool = relevant.length ? relevant : ranked.slice(0, 5)
    const trackTags = versionTags(track.title)
    const versionFiltered = pool.filter(hit => {
      const tags = versionTags(hit.title)
      for (const tag of ['instrumental', 'ringtone', 'demo']) {
        if (tags.has(tag) && !trackTags.has(tag)) return false
      }
      return true
    })
    const finalPool = versionFiltered.length >= 3 ? versionFiltered : pool
    const perSourceCount = new Map<string, number>()
    const capped: SearchHit[] = []
    for (const hit of finalPool) {
      const count = perSourceCount.get(hit.source) ?? 0
      if (count >= 5) continue
      perSourceCount.set(hit.source, count + 1)
      capped.push(hit)
    }
    return capped
  }

  async function hydratePreviews(list: SearchHit[], task: CancelTask): Promise<number> {
    const targets = list.filter(hit => !hit.parsed).slice(0, 12)
    if (!targets.length) return 0
    throwIfAborted(task.signal)
    for (const hit of targets) previewing.add(hit.key)
    if (tasks.isCurrent(task)) await push()
    let removed = 0
    try {
      await Promise.allSettled(
        targets.map(async hit => {
          throwIfAborted(task.signal)
          const parsed = await loadHit(fetcher, hit, task.operation, settings.timeoutMs)
          throwIfAborted(task.signal)
          if (!tasks.isCurrent(task)) throw abortError('任务已被替换')
          if (parsed && parsed.lines.length > 0) {
            hit.parsed = parsed
            hit.synced = true
            plainStatus.set(hit, false)
          } else {
            plainStatus.set(hit, true)
            candidates.delete(hit.key)
            removed += 1
          }
        }),
      )
      throwIfAborted(task.signal)
    } finally {
      if (tasks.isCurrent(task)) previewing.clear()
    }
    return removed
  }

  function pruneUnusableCandidates(): void {
    for (const key of [...candidates.keys()]) {
      const hit = candidates.get(key)!
      if (!hit.parsed || hit.parsed.lines.length === 0) candidates.delete(key)
    }
  }

  function fallbackQuery(): string {
    const track = tracks.get(currentKey)
    if (!track) return ''
    const artists = track.metadata?.artists ?? []
    return tidy([track.title, artists[0] ?? ''].filter(Boolean).join(' '))
  }

  // ---------- 动作：选择器 ----------

  ctx.actions.register('lyric.open', async () => {
    await loadStore()
    await refreshPermissions()
    cancelPickerTasks('重新打开歌词选择', { clearCandidates: false })
    message = ''
    errorText = ''
    pickerActive = true
    await push()
    await ctx.ui.pages.open('picker')
    return buildState()
  })

  ctx.actions.register('lyric.sync', async () => {
    await loadStore()
    await refreshPermissions()
    await push()
    return buildState()
  })

  ctx.actions.register('lyric.search', async (input: any, operation: any) => {
    await loadStore()
    cancelPickerTasks('开始新的搜索', { clearCandidates: true })
    const task = tasks.start(PICKER_SEARCH, '搜索歌词', operation)
    const signal = task.signal
    try {
      throwIfAborted(signal)
      if (!netGranted) {
        try {
          const result = await raceAbort(
            Promise.resolve(ctx.permissions.request({ key: 'net', intent: operation?.userIntent })),
            signal,
          )
          netGranted = result.status === 'granted'
        } catch (reason) {
          if (isAbortError(reason) || signal.aborted) throw abortError(reason)
          netGranted = false
        }
      }
      throwIfAborted(signal)
      const track = tracks.get(currentKey)
      if (!track) {
        errorText = '还没有正在播放的歌曲，先放一首歌再来选词'
        await push()
        return buildState()
      }
      const artists = track.metadata?.artists ?? []
      const fallback = tidy([track.title, artists[0] ?? ''].filter(Boolean).join(' '))
      const typed = typeof input?.query === 'string' ? tidy(input.query).slice(0, 120) : ''
      searchQuery = typed || fallback
      searching = true
      errorText = ''
      message = ''
      candidates.clear()
      await push()
      const hits = await collectHits(searchQuery, task.operation, settings.timeoutMs, signal)
      if (!tasks.isCurrent(task)) return buildState()
      const initial = hits.slice(0, 14)
      for (const hit of initial) {
        if (hit.parsed) plainStatus.set(hit, hit.parsed.lines.length === 0)
        candidates.set(hit.key, hit)
      }
      await hydratePreviews(initial.slice(0, 12), task)
      if (!tasks.isCurrent(task)) return buildState()
      const kept: string[] = []
      for (const key of candidates.keys()) {
        const hit = candidates.get(key)!
        if (hit.parsed && hit.parsed.lines.length === 0) {
          candidates.delete(key)
          continue
        }
        if (hit.parsed && hit.parsed.lines.length > 0) kept.push(key)
      }
      const finalKeys = [...kept]
      if (finalKeys.length < 5) {
        for (const key of candidates.keys()) {
          if (finalKeys.length >= 5) break
          if (!finalKeys.includes(key)) finalKeys.push(key)
        }
      }
      for (const key of [...candidates.keys()]) if (!finalKeys.includes(key)) candidates.delete(key)
      if (!candidates.size) message = '没有找到匹配的歌词，试试用「歌手 歌名」再搜一次'
      else message = '已检索' + enabledSourceIds(settings).map(id => SOURCE_LABELS[id]).join('、') + '，找到 ' + kept.length + ' 个带时间戳的歌词版本（纯文本版本已自动去除）'
      searching = false
      await push()
    } catch (reason) {
      if (isAbortError(reason) || signal.aborted || !tasks.isCurrent(task)) {
        // 被取消或被新任务取代：状态由取消方/新任务维护
        return buildState()
      }
      errorText = '搜索失败：' + reasonText(reason)
    } finally {
      if (tasks.isCurrent(task)) {
        searching = false
        tasks.finish(task)
        await push()
      } else {
        tasks.finish(task)
      }
    }
    return buildState()
  })

  ctx.actions.register('lyric.more', async (input: any, operation: any) => {
    if (searching || moreLoading) return buildState()
    const query = ((input?.query || searchQuery || fallbackQuery()) || '').trim()
    if (!query) {
      message = '请先输入歌名和歌手再换一批'
      await push()
      return buildState()
    }
    if (!netGranted) await refreshPermissions()
    if (!netGranted) {
      errorText = '网络权限未开启，请先在插件设置中允许网络请求'
      await push()
      return buildState()
    }
    tasks.cancel(PICKER_PREVIEW, '开始换一批')
    previewing.clear()
    const task = tasks.start(PICKER_MORE, '换一批候选', operation)
    const signal = task.signal
    moreLoading = true
    errorText = ''
    message = '正在从其余国内音源换一批候选…'
    try {
      throwIfAborted(signal)
      await push()
      const hits = await collectHits(query, task.operation, settings.timeoutMs, signal)
      if (!tasks.isCurrent(task)) return buildState()
      const existing = new Set(candidates.keys())
      let fresh = hits.filter(hit => !existing.has(hit.key) && !isPlainHit(hit))
      if (!fresh.length) {
        // 第二轮把搜索关键词去掉括号副标题再试一次，补充更多版本
        const simpleQuery = query.replace(/[（(【\[][^）)\]】]*[）)\]】]/g, '').replace(/\s+/g, ' ').trim()
        if (simpleQuery && simpleQuery !== query) {
          const extra = await collectHits(simpleQuery, task.operation, settings.timeoutMs, signal)
          if (!tasks.isCurrent(task)) return buildState()
          fresh = extra.filter(hit => !candidates.has(hit.key) && !isPlainHit(hit))
        }
      }
      const batch = fresh.slice(0, 12)
      for (const hit of batch) candidates.set(hit.key, hit)
      await hydratePreviews(batch, task)
      if (!tasks.isCurrent(task)) return buildState()
      pruneUnusableCandidates()
      message = candidates.size ? '已换上一批带时间戳的歌词版本（当前 ' + candidates.size + ' 个候选）' : '暂时没有更多带时间戳的候选了'
    } catch (reason) {
      if (isAbortError(reason) || signal.aborted || !tasks.isCurrent(task)) return buildState()
      message = '换一批失败：' + reasonText(reason)
    } finally {
      if (tasks.isCurrent(task)) {
        moreLoading = false
        tasks.finish(task)
        await push()
      } else {
        tasks.finish(task)
      }
    }
    return buildState()
  })

  ctx.actions.register('lyric.preview', async (input: any, operation: any) => {
    const key = typeof input?.key === 'string' ? input.key : ''
    const hit = candidates.get(key)
    if (!hit || (hit.parsed && hit.parsed.lines.length > 0)) return buildState()
    tasks.cancel(PICKER_PREVIEW, '开始新的预览')
    const task = tasks.start(PICKER_PREVIEW, '预览歌词', operation)
    const signal = task.signal
    previewing.clear()
    previewing.add(key)
    try {
      throwIfAborted(signal)
      await push()
      const parsed = await loadHit(fetcher, hit, task.operation, settings.timeoutMs)
      if (!tasks.isCurrent(task)) return buildState()
      throwIfAborted(signal)
      if (parsed && parsed.lines.length > 0) {
        hit.parsed = parsed
        hit.synced = true
        plainStatus.set(hit, false)
        errorText = ''
      } else {
        errorText = parsed && parsed.plainText ? '该版本是无时间戳的纯文本歌词，已自动去除' : '该版本暂无可用逐行歌词，已从列表移除'
        candidates.delete(key)
      }
    } catch (reason) {
      if (isAbortError(reason) || signal.aborted || !tasks.isCurrent(task)) return buildState()
      errorText = '读取歌词失败：' + reasonText(reason)
    } finally {
      if (tasks.isCurrent(task)) {
        previewing.delete(key)
        tasks.finish(task)
        await push()
      } else {
        tasks.finish(task)
      }
    }
    return buildState()
  })

  ctx.actions.register('lyric.apply', async (input: any, operation: any) => {
    await loadStore()
    const key = typeof input?.key === 'string' ? input.key : ''
    const applyKey = currentKey
    const track = applyKey ? tracks.get(applyKey) : undefined
    const hit = candidates.get(key)
    if (!hit || !track) {
      errorText = '候选已失效，请重新搜索'
      await push()
      return buildState()
    }
    cancelPickerTasks('已选择新的歌词', { clearCandidates: false })
    cancelAuto('已手动选择歌词')
    const task = tasks.start(PICKER_APPLY, '应用歌词', operation)
    const signal = task.signal
    try {
      throwIfAborted(signal)
      const parsed = hit.parsed && isUsableLyric(hit.parsed)
        ? hit.parsed
        : await loadHit(fetcher, hit, task.operation, settings.timeoutMs)
      if (!tasks.isCurrent(task) || signal.aborted) return buildState()
      throwIfAborted(signal)
      if (!parsed || !isUsableLyric(parsed)) {
        errorText = '这个版本取不到歌词，换一个试试'
        return buildState()
      }
      hit.parsed = parsed
      plainStatus.set(hit, parsed.lines.length === 0)
      const doc = buildDocument(track.ref, parsed) as LyricDoc
      if (!doc.lines.length) {
        candidates.delete(key)
        errorText = '该版本是无时间戳的纯文本歌词，已自动去除'
        return buildState()
      }
      if (currentKey !== applyKey) return buildState()
      selections.set(applyKey, {
        source: hit.source,
        lyricId: hit.lyricId,
        title: hit.title,
        artist: hit.artist,
        synced: doc.lines.length > 0,
        savedAt: Date.now(),
        lines: doc.lines,
        ...(doc.plainText ? { plainText: doc.plainText } : {}),
      })
      autoDocs.delete(applyKey)
      originals.delete(applyKey)
      await persist()
      throwIfAborted(signal)
      if (currentKey === applyKey) {
        message = '已切换到「' + hit.sourceLabel + '」的歌词'
        errorText = ''
        await push()
        await invalidate()
        await ctx.ui.toast({ message: '歌词已切换', level: 'success' })
      }
    } catch (reason) {
      if (isAbortError(reason) || signal.aborted || !tasks.isCurrent(task)) return buildState()
      errorText = '切换歌词失败：' + reasonText(reason)
    } finally {
      if (tasks.isCurrent(task)) {
        tasks.finish(task)
        await push()
      } else {
        tasks.finish(task)
      }
    }
    return buildState()
  })

  ctx.actions.register('lyric.original', async () => {
    await loadStore()
    const key = currentKey
    if (!key) return buildState()
    cancelPickerTasks('已切回原歌词', { clearCandidates: false })
    cancelAuto('已切回原歌词')
    selections.delete(key)
    autoDocs.delete(key)
    autoAttempts.delete(key)
    originals.add(key)
    await persist()
    if (currentKey !== key) return buildState()
    message = '已切回原歌词'
    errorText = ''
    await push()
    await invalidate()
    return buildState()
  })

  ctx.actions.register('lyric.auto', async (input: any) => {
    await loadStore()
    const enabled = input?.enabled !== false
    settings.autoFill = enabled
    if (!enabled) {
      cancelAuto('已关闭自动补词')
      autoDocs.clear()
    } else {
      originals.clear()
      autoAttempts.delete(currentKey)
    }
    await persist()
    message = enabled ? '已开启自动补词' : '已关闭自动补词'
    errorText = ''
    await push()
    await invalidate()
    return buildState()
  })

  ctx.actions.register('lyric.cancel', async (input: any, operation?: any) => {
    const scope = typeof input?.scope === 'string' ? input.scope : 'picker'
    let cancelled = 0
    if (scope === 'picker' || scope === 'all') {
      const wasSearching = searching
      cancelled += cancelPickerTasks('用户取消', { clearCandidates: wasSearching })
    }
    if (scope === 'auto' || scope === 'all') {
      if (cancelAuto('用户取消')) cancelled += 1
    }
    if (scope === 'all' && !cancelled) {
      // 没有运行中的任务
    }
    if (cancelled > 0) {
      message = '已取消正在进行的请求'
      errorText = ''
    }
    void operation
    await push()
    return { ...buildState(), cancelled }
  })

  // ---------- 动作：设置页 ----------

  ctx.actions.register('lyric.settings.open', async () => {
    pickerActive = false
    cancelPickerTasks('正在打开设置', { clearCandidates: false })
    try {
      await ctx.ui.pages.close('picker')
    } catch {
      /* 选择器未打开时忽略 */
    }
    await ctx.ui.pages.open('settings')
    return { ok: true }
  })

  ctx.actions.register('lyric.settings.back', async () => {
    try {
      await ctx.ui.pages.close('settings')
    } catch {
      /* 设置页未打开时忽略 */
    }
    await loadStore()
    await refreshPermissions()
    cancelPickerTasks('返回歌词选择', { clearCandidates: false })
    message = ''
    errorText = ''
    pickerActive = true
    await push()
    await ctx.ui.pages.open('picker')
    return { ok: true }
  })

  ctx.actions.register('lyric.settings.get', async () => {
    await loadStore()
    return settingsState({ ok: true, error: '' })
  })

  ctx.actions.register('lyric.settings.save', async (input: any) => {
    await loadStore()
    const previous = cloneSettings(settings)
    const result = applySettingsUpdate(settings, input)
    if (result.error) {
      return settingsState({ ok: false, error: result.error })
    }
    const next = result.settings
    settings = next
    const autoChanged = previous.autoFill !== next.autoFill
    const sourcesChanged = SOURCE_IDS.some(id => previous.sources[id] !== next.sources[id])
    const timeoutChanged = previous.timeoutMs !== next.timeoutMs
    if (autoChanged) {
      if (!next.autoFill) {
        cancelAuto('已关闭自动补词')
        autoDocs.clear()
      } else {
        originals.clear()
        autoAttempts.delete(currentKey)
      }
    }
    if (sourcesChanged) {
      cancelAuto('音源设置已更新')
      autoDocs.clear()
      autoAttempts.delete(currentKey)
    } else if (timeoutChanged) {
      cancelAuto('超时设置已更新')
      autoAttempts.delete(currentKey)
    }
    await persist()
    if (next.autoFill && (autoChanged || sourcesChanged || timeoutChanged)) {
      void invalidate()
    } else if (!next.autoFill && autoChanged) {
      void invalidate()
    }
    if (pickerActive) {
      message = '设置已保存'
      errorText = ''
      await push()
    }
    return settingsState({ ok: true, error: '' })
  })

  ctx.actions.register('lyric.settings.reset', async () => {
    await loadStore()
    const previous = settings
    settings = defaultSettings()
    const changed = previous.autoFill !== settings.autoFill
      || previous.timeoutMs !== settings.timeoutMs
      || SOURCE_IDS.some(id => previous.sources[id] !== settings.sources[id])
    if (changed || tasks.current(AUTO_FETCH)) {
      cancelAuto('恢复默认设置')
      autoDocs.clear()
      autoAttempts.delete(currentKey)
      if (settings.autoFill) originals.clear()
    }
    await persist()
    if (changed) void invalidate()
    if (pickerActive) {
      message = '已恢复默认设置'
      errorText = ''
      await push()
    }
    return settingsState({ ok: true, error: '' })
  })

  void loadStore().then(refreshPermissions)

  return () => {
    tasks.cancelAll('插件已停止')
    autoInflightKey = ''
    if (typeof offViews === 'function') {
      try {
        void offViews()
      } catch {
        /* ignore */
      }
    } else if (offViews && typeof offViews.dispose === 'function') {
      try {
        void offViews.dispose()
      } catch {
        /* ignore */
      }
    }
    offViews = null
  }
})
