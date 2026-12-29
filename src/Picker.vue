<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useAction, useView, useViewState } from '@shiqianjiang/ceru-plugin-sdk/vue'

interface PreviewLine {
  time: string
  text: string
}

interface Candidate {
  key: string
  source: string
  sourceLabel: string
  title: string
  artist: string
  album: string
  duration: string
  synced: boolean
  lyricType?: 'synced' | 'plain' | 'unknown'
  preview: PreviewLine[]
  using: boolean
  loading: boolean
}

type PickerState = Record<string, any> & {
  track?: { title: string; artists: string[] } | null
  sourceKind?: 'manual' | 'auto' | 'original'
  sourceLabel?: string
  autoFill?: boolean
  plainFiltered?: number
  plainFilteredCount?: number
  hookReady?: boolean
  cancelable?: boolean
  activeLabel?: string
  enabledSources?: string[]
  timeoutMs?: number
  query?: string
  searching?: boolean
  moreLoading?: boolean
  message?: string
  error?: string
  candidates?: Candidate[]
}

const view = useView()
const state = useViewState<PickerState>()
const search = useAction<{ query: string }>('lyric.search')
const more = useAction<{ query: string }>('lyric.more')
const apply = useAction<{ key: string }>('lyric.apply')
const restore = useAction('lyric.original')
const auto = useAction<{ enabled: boolean }>('lyric.auto')
const preview = useAction<{ key: string }>('lyric.preview')
const sync = useAction('lyric.sync')
const cancel = useAction<{ scope?: string }>('lyric.cancel')
const openSettings = useAction('lyric.settings.open')

const pickerEl = ref<HTMLElement | null>(null)
const scrollEl = ref<HTMLElement | null>(null)
const keyword = ref('')
const busyKey = ref('')
const cancelling = ref(false)
const settingsBusy = ref(false)
const localError = ref('')
const expandedKeys = ref<string[]>([])

const track = computed(() => state.value.track ?? null)
const candidates = computed(() => (state.value.candidates ?? []).filter(item => item.lyricType !== 'plain'))
const sourceKind = computed(() => state.value.sourceKind ?? 'original')
const autoFill = computed(() => state.value.autoFill !== false)
const plainFiltered = computed(() => Number(state.value.plainFiltered ?? state.value.plainFilteredCount ?? 0))
const searching = computed(() => state.value.searching === true)
const moreLoading = computed(() => state.value.moreLoading === true)
const message = computed(() => state.value.message || '')
const error = computed(() => localError.value || state.value.error || '')
const hint = computed(() => {
  if (state.value.hookReady === false) return '歌词权限未开启，自动补词暂不生效，可在插件设置中允许“读取和处理当前歌曲的歌词”。'
  return ''
})
const cancelable = computed(() => {
  if (state.value.cancelable === true) return true
  return searching.value || moreLoading.value || candidates.value.some(item => item.loading) || !!busyKey.value
})
const activeLabel = computed(() => {
  if (state.value.activeLabel) return state.value.activeLabel
  if (searching.value) return '正在搜索歌词…'
  if (moreLoading.value) return '正在换一批…'
  if (candidates.value.some(item => item.loading)) return '正在读取歌词…'
  if (busyKey.value) return '正在应用歌词…'
  return ''
})
const sourcesText = computed(() => {
  const list = state.value.enabledSources ?? []
  return list.length ? list.join('、') : '网易云、QQ 音乐、酷狗、咪咕'
})

watch(
  () => track.value,
  () => {
    keyword.value = defaultKeyword()
    expandedKeys.value = []
  },
)

function defaultKeyword(): string {
  const item = track.value
  if (!item) return ''
  return [item.title, (item.artists ?? [])[0] ?? ''].filter(Boolean).join(' ')
}

async function run(task: () => Promise<unknown>): Promise<void> {
  localError.value = ''
  try {
    await task()
  } catch (reason) {
    localError.value = reason instanceof Error ? reason.message : String(reason)
  }
}

async function doSearch(): Promise<void> {
  expandedKeys.value = []
  if (scrollEl.value) scrollEl.value.scrollTop = 0
  await run(() => search({ query: keyword.value.trim() }))
}

async function doMore(): Promise<void> {
  await run(() => more({ query: keyword.value.trim() }))
}

async function useCandidate(key: string): Promise<void> {
  if (busyKey.value) return
  busyKey.value = key
  await run(async () => {
    await apply({ key })
  })
  busyKey.value = ''
}

async function loadPreview(key: string): Promise<void> {
  await run(() => preview({ key }))
}

function isExpanded(key: string): boolean {
  return expandedKeys.value.includes(key)
}

async function toggleExpand(item: Candidate): Promise<void> {
  if (isExpanded(item.key)) {
    expandedKeys.value = expandedKeys.value.filter(k => k !== item.key)
    return
  }
  expandedKeys.value = [...expandedKeys.value, item.key]
  if (item.preview.length < 10) await loadPreview(item.key)
}

async function useOriginal(): Promise<void> {
  await run(async () => {
    await restore()
  })
}

async function toggleAuto(): Promise<void> {
  await run(async () => {
    await auto({ enabled: !autoFill.value })
  })
}

async function doCancel(): Promise<void> {
  if (cancelling.value) return
  cancelling.value = true
  await run(async () => {
    await cancel({ scope: 'picker' })
  })
  busyKey.value = ''
  cancelling.value = false
}

async function doOpenSettings(): Promise<void> {
  if (settingsBusy.value) return
  settingsBusy.value = true
  try {
    await openSettings({})
  } catch (reason) {
    localError.value = reason instanceof Error ? reason.message : String(reason)
  } finally {
    settingsBusy.value = false
  }
}

function fixHeightChain(): void {
  const host = (view.root as ShadowRoot | undefined)?.host as HTMLElement | undefined
  if (host) {
    host.style.boxSizing = 'border-box'
    host.style.height = '100%'
    host.style.minHeight = '0'
    host.style.overflow = 'hidden'
  }
  let node = pickerEl.value?.parentNode ?? null
  while (node && node !== view.root && node.nodeType === 1) {
    const el = node as HTMLElement
    el.style.boxSizing = 'border-box'
    el.style.height = '100%'
    el.style.minHeight = '0'
    el.style.overflow = 'hidden'
    node = el.parentNode
  }
}

onMounted(() => {
  fixHeightChain()
  void nextTick(fixHeightChain)
  keyword.value = defaultKeyword()
  void run(async () => {
    await sync()
    if (!candidates.value.length && track.value) await search({ query: keyword.value.trim() })
  })
})
</script>

<template>
  <div ref="pickerEl" class="picker">
    <header class="summary">
      <p class="title">{{ track ? track.title : '当前没有正在播放的歌曲' }}</p>
      <p v-if="track && track.artists && track.artists.length" class="sub">{{ track.artists.join(' / ') }}</p>
    </header>

    <div class="bar">
      <span class="tag" :class="sourceKind">当前：{{ state.sourceLabel || '原歌词' }}</span>
      <button v-if="sourceKind !== 'original'" class="ghost small" type="button" @click="useOriginal">切回原歌词</button>
      <div class="bar-right">
        <span class="plain-note">仅展示逐行歌词</span>
        <label class="switch">
          <input type="checkbox" :checked="autoFill" @change="toggleAuto" />
          <span>缺词时自动补全</span>
        </label>
        <button class="ghost small" type="button" :disabled="settingsBusy" @click="doOpenSettings">设置</button>
      </div>
    </div>

    <div v-if="cancelable" class="activity" role="status">
      <span class="spinner" aria-hidden="true"></span>
      <span class="activity-text">{{ activeLabel || '正在处理…' }}</span>
      <button class="ghost small" type="button" :disabled="cancelling" @click="doCancel">
        {{ cancelling ? '取消中…' : '取消' }}
      </button>
    </div>

    <div class="search">
      <input
        v-model="keyword"
        class="input"
        type="search"
        placeholder="歌名 歌手，可自行修改后搜索"
        @keyup.enter="doSearch"
      />
      <button class="primary" type="button" :disabled="searching" @click="doSearch">
        {{ searching ? '搜索中…' : '搜索歌词' }}
      </button>
      <button class="ghost" type="button" :disabled="moreLoading" @click="doMore">
        {{ moreLoading ? '加载中…' : '换一批' }}
      </button>
    </div>

    <div ref="scrollEl" class="scroll" tabindex="0">
      <p v-if="error" class="notice error">{{ error }}</p>
      <p v-else-if="message" class="notice">{{ message }}</p>
      <p v-if="plainFiltered > 0" class="notice muted">已自动去除 {{ plainFiltered }} 个无时间戳的纯文本版本</p>
      <p v-if="hint" class="notice warn">{{ hint }}</p>

      <p v-if="searching && !candidates.length" class="empty">正在从{{ sourcesText }}检索逐行歌词…</p>
      <p v-else-if="!candidates.length" class="empty">
        暂无逐行歌词候选{{ plainFiltered > 0 ? '（纯文本版本已自动去除）' : '' }}。点「搜索歌词」检索{{ sourcesText }}，或点「换一批」查看更多候选。
      </p>

      <article
        v-for="item in candidates"
        :key="item.key"
        class="card"
        :class="{ active: item.using }"
      >
        <div class="card-head">
          <div class="card-title">
            <strong class="name" :title="item.title">{{ item.title }}</strong>
            <span class="badge">{{ item.sourceLabel }}</span>
            <span v-if="item.lyricType === 'synced' || item.synced" class="badge ok">逐行</span>
            <span v-else class="badge pending">{{ item.loading ? '读取中…' : '待预览' }}</span>
            <span v-if="item.using" class="badge using">正在使用</span>
          </div>
          <button class="primary small action-btn" type="button" :disabled="!!busyKey" @click="useCandidate(item.key)">
            {{ item.using ? '重新应用' : busyKey === item.key ? '切换中…' : '使用此歌词' }}
          </button>
        </div>

        <div class="card-sub">
          <p class="card-meta">
            {{ item.artist || '未知歌手' }}
            <span v-if="item.album"> · {{ item.album }}</span>
            <span v-if="item.duration"> · {{ item.duration }}</span>
          </p>
          <button
            v-if="item.preview.length"
            class="text-btn"
            type="button"
            @click="toggleExpand(item)"
          >
            {{ isExpanded(item.key) ? '收起' : item.preview.length > 3 ? '展开 ' + item.preview.length + ' 行' : '预览 ' + item.preview.length + ' 行' }}
          </button>
          <button v-else class="text-btn" type="button" :disabled="item.loading" @click="loadPreview(item.key)">
            {{ item.loading ? '读取中…' : '加载预览' }}
          </button>
        </div>

        <ol v-if="item.preview.length" class="preview" :class="{ expanded: isExpanded(item.key) }">
          <li v-for="(line, index) in (isExpanded(item.key) ? item.preview : item.preview.slice(0, 3))" :key="index" class="preview-line">
            <span class="time">{{ line.time || '--:--' }}</span>
            <span class="line-text">{{ line.text }}</span>
          </li>
        </ol>
      </article>
    </div>
  </div>
</template>

<style scoped>
.picker {
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 12px 14px 12px;
  box-sizing: border-box;
  height: 100%;
  min-height: 0;
  max-height: 100%;
  overflow: hidden;
  color: var(--td-text-color-primary, #1f1f1f);
  background: var(--td-bg-color-container, #fff);
  font-size: 14px;
}

.summary {
  flex: 0 0 auto;
}

.summary .title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.4;
}

.summary .sub {
  margin: 1px 0 0;
  font-size: 12px;
  line-height: 1.4;
  color: var(--td-text-color-secondary, #666);
}

.bar {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 9px;
  background: var(--td-bg-color-secondarycontainer, #f5f5f5);
}

.bar-right {
  margin-left: auto;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.plain-note {
  font-size: 12px;
  color: var(--td-text-color-secondary, #777);
}

.tag {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 12px;
  background: var(--td-bg-color-container, #fff);
  color: var(--td-text-color-secondary, #666);
}

.tag.manual {
  color: var(--td-brand-color, #0052d9);
  background: var(--td-brand-color-light, #e3f0ff);
}

.tag.auto {
  color: #0f7b46;
  background: rgba(15, 123, 70, 0.12);
}

.switch {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--td-text-color-secondary, #666);
  cursor: pointer;
}

.activity {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 10px;
  border-radius: 8px;
  font-size: 12px;
  color: var(--td-brand-color, #0052d9);
  background: var(--td-brand-color-light, #e3f0ff);
}

.activity-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.spinner {
  flex: 0 0 auto;
  width: 11px;
  height: 11px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: lyric-spin 0.8s linear infinite;
}

@keyframes lyric-spin {
  to {
    transform: rotate(360deg);
  }
}

.search {
  flex: 0 0 auto;
  display: flex;
  gap: 8px;
}

.input {
  flex: 1;
  min-width: 0;
  padding: 7px 10px;
  border: 1px solid var(--td-component-border, #dcdcdc);
  border-radius: 8px;
  font-size: 13px;
  color: inherit;
  background: var(--td-bg-color-container, #fff);
  outline: none;
}

.input:focus {
  border-color: var(--td-brand-color, #0052d9);
}

button {
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
  transition: opacity 0.2s ease, background-color 0.2s ease;
}

button:disabled {
  opacity: 0.6;
  cursor: default;
}

.primary {
  padding: 7px 14px;
  color: #fff;
  background: var(--td-brand-color, #0052d9);
}

.ghost {
  padding: 7px 12px;
  color: var(--td-text-color-secondary, #666);
  background: var(--td-bg-color-secondarycontainer, #f0f0f0);
}

.small {
  padding: 4px 10px;
  font-size: 12px;
  white-space: nowrap;
}

.action-btn {
  flex: 0 0 auto;
  align-self: center;
}

.scroll {
  flex: 1 1 0;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  overflow-anchor: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-right: 4px;
  scrollbar-width: thin;
  scrollbar-color: rgba(127, 127, 127, 0.45) transparent;
  outline: none;
}

.scroll::-webkit-scrollbar {
  width: 6px;
}

.scroll::-webkit-scrollbar-track {
  background: transparent;
}

.scroll::-webkit-scrollbar-thumb {
  background: rgba(127, 127, 127, 0.4);
  border-radius: 3px;
}

.notice {
  margin: 0;
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--td-text-color-secondary, #666);
  background: var(--td-bg-color-secondarycontainer, #f5f5f5);
}

.notice.muted {
  background: transparent;
  color: var(--td-text-color-placeholder, #999);
  padding: 0 2px;
}

.notice.error {
  color: #b3261e;
  background: rgba(179, 38, 30, 0.1);
}

.notice.warn {
  color: #8a5a00;
  background: rgba(214, 147, 0, 0.12);
}

.empty {
  margin: 0;
  padding: 18px 6px;
  text-align: center;
  color: var(--td-text-color-placeholder, #999);
  font-size: 12px;
  line-height: 1.6;
}

.card {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 9px 12px 8px;
  border: 1px solid var(--td-component-border, #e6e6e6);
  border-radius: 10px;
  background: var(--td-bg-color-container, #fff);
}

.card.active {
  border-color: var(--td-brand-color, #0052d9);
  box-shadow: 0 0 0 1px var(--td-brand-color, #0052d9) inset;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.card-title {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}

.name {
  font-size: 13px;
  line-height: 1.4;
  word-break: break-word;
}

.badge {
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 11px;
  line-height: 1.4;
  white-space: nowrap;
  color: var(--td-text-color-secondary, #666);
  background: var(--td-bg-color-secondarycontainer, #f0f0f0);
}

.badge.ok {
  color: #0f7b46;
  background: rgba(15, 123, 70, 0.12);
}

.badge.pending {
  color: #666;
  background: rgba(127, 127, 127, 0.12);
}

.badge.using {
  color: #fff;
  background: var(--td-brand-color, #0052d9);
}

.card-sub {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.card-meta {
  margin: 0;
  font-size: 12px;
  line-height: 1.45;
  color: var(--td-text-color-secondary, #666);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

.text-btn {
  flex: 0 0 auto;
  padding: 0 4px;
  font-size: 12px;
  color: var(--td-brand-color, #0052d9);
  background: transparent;
}

.text-btn:hover {
  text-decoration: underline;
}

.preview {
  margin: 2px 0 0;
  padding: 5px 8px;
  list-style: none;
  border-radius: 6px;
  background: var(--td-bg-color-secondarycontainer, #f7f8fa);
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 12px;
}

.preview.expanded {
  max-height: 210px;
  overflow-y: auto;
  scrollbar-width: thin;
}

.preview-line {
  display: flex;
  align-items: baseline;
  gap: 8px;
  line-height: 1.5;
  white-space: nowrap;
}

.preview .time {
  flex: 0 0 34px;
  color: var(--td-text-color-placeholder, #999);
  font-family: Consolas, Monaco, monospace;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

.preview .line-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--td-text-color-primary, #333);
}
</style>
