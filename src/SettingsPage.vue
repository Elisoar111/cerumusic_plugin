<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useAction } from '@shiqianjiang/ceru-plugin-sdk/vue'

interface SourceDef {
  id: string
  label: string
}

interface SettingsForm {
  autoFill: boolean
  sources: Record<string, boolean>
  timeoutMs: number
}

interface SettingsResult {
  ok?: boolean
  error?: string
  settings?: {
    autoFill?: boolean
    sources?: Record<string, boolean>
    timeoutMs?: number
  }
  sources?: Array<{ id: string; label: string; enabled?: boolean }>
  limits?: { min?: number; max?: number; default?: number }
  [key: string]: any
}

const DEFAULT_SOURCES: SourceDef[] = [
  { id: 'netease', label: '网易云音乐' },
  { id: 'qq', label: 'QQ 音乐' },
  { id: 'kugou', label: '酷狗音乐' },
  { id: 'migu', label: '咪咕音乐' },
]

const PRESETS = [3000, 5000, 6500, 10000, 15000]

const getSettings = useAction<Record<string, never>>('lyric.settings.get')
const saveSettings = useAction<Partial<SettingsForm>>('lyric.settings.save')
const resetSettings = useAction<Record<string, never>>('lyric.settings.reset')
const backToPicker = useAction<Record<string, never>>('lyric.settings.back')

const loading = ref(true)
const saving = ref(false)
const resetting = ref(false)
const leaving = ref(false)
const error = ref('')
const notice = ref('')

const limits = reactive({ min: 1000, max: 20000, default: 6500 })
const sourceDefs = ref<SourceDef[]>(DEFAULT_SOURCES.map(item => ({ ...item })))
const form = reactive<SettingsForm>({
  autoFill: true,
  sources: { netease: true, qq: true, kugou: true, migu: true },
  timeoutMs: 6500,
})
const timeoutInput = ref('6500')
let baseline = ''

function serialize(): string {
  const sources: Record<string, boolean> = {}
  for (const item of sourceDefs.value) sources[item.id] = !!form.sources[item.id]
  const timeout = parseTimeout(timeoutInput.value)
  return JSON.stringify({
    autoFill: !!form.autoFill,
    sources,
    timeoutMs: timeout === null ? 'invalid:' + String(timeoutInput.value) : timeout,
  })
}

function parseTimeout(value: string | number): number | null {
  const text = String(value ?? '').trim()
  if (!/^\d+$/.test(text)) return null
  const num = Number(text)
  if (!Number.isInteger(num) || num < limits.min || num > limits.max) return null
  return num
}

const timeoutValue = computed(() => parseTimeout(timeoutInput.value))
const timeoutError = computed(() => {
  if (timeoutValue.value !== null) return ''
  return '超时时间需为 ' + limits.min + '–' + limits.max + ' 毫秒之间的整数'
})
const enabledCount = computed(() => sourceDefs.value.filter(item => form.sources[item.id]).length)
const hasChanges = computed(() => baseline !== '' && serialize() !== baseline)
const canSave = computed(() => !saving.value && !resetting.value && hasChanges.value && enabledCount.value > 0 && timeoutValue.value !== null)

function messageOf(reason: unknown): string {
  return reason instanceof Error ? reason.message : String(reason)
}

function applyResult(result: SettingsResult | undefined): void {
  if (!result) return
  if (Array.isArray(result.sources) && result.sources.length) {
    const merged = sourceDefs.value.map(item => {
      const found = result.sources?.find(entry => entry.id === item.id)
      return { id: item.id, label: found?.label || item.label }
    })
    for (const item of result.sources) {
      if (item?.id && !merged.some(entry => entry.id === item.id)) merged.push({ id: item.id, label: item.label || item.id })
    }
    sourceDefs.value = merged
  }
  if (result.limits) {
    const min = Number(result.limits.min)
    const max = Number(result.limits.max)
    const def = Number(result.limits.default)
    if (Number.isFinite(min) && min > 0) limits.min = min
    if (Number.isFinite(max) && max > 0) limits.max = max
    if (Number.isFinite(def) && def > 0) limits.default = def
  }
  const next = result.settings
  if (next) {
    form.autoFill = next.autoFill !== false
    const nextSources = next.sources ?? {}
    for (const item of sourceDefs.value) form.sources[item.id] = nextSources[item.id] !== false
    const timeout = Number(next.timeoutMs)
    if (Number.isFinite(timeout)) {
      form.timeoutMs = timeout
      timeoutInput.value = String(timeout)
    }
  }
  baseline = serialize()
}

async function load(): Promise<void> {
  loading.value = true
  error.value = ''
  notice.value = ''
  try {
    const result = (await getSettings({})) as SettingsResult | undefined
    if (result?.ok === false) {
      error.value = result.error || '读取设置失败'
    } else {
      applyResult(result)
    }
  } catch (reason) {
    error.value = '读取设置失败：' + messageOf(reason)
  } finally {
    loading.value = false
  }
}

function onToggleSource(id: string, event: Event): void {
  const input = event.target as HTMLInputElement
  const currently = !!form.sources[id]
  if (currently && enabledCount.value <= 1) {
    input.checked = true
    error.value = '至少保留一个已启用的歌词来源'
    return
  }
  form.sources[id] = input.checked
  error.value = ''
  notice.value = ''
}

function setPreset(ms: number): void {
  timeoutInput.value = String(ms)
  error.value = ''
  notice.value = ''
}

function onTimeoutInput(): void {
  error.value = ''
  notice.value = ''
}

async function save(): Promise<void> {
  if (!canSave.value || timeoutValue.value === null) return
  saving.value = true
  error.value = ''
  notice.value = ''
  try {
    const sources: Record<string, boolean> = {}
    for (const item of sourceDefs.value) sources[item.id] = !!form.sources[item.id]
    const result = (await saveSettings({
      autoFill: !!form.autoFill,
      sources,
      timeoutMs: timeoutValue.value,
    })) as SettingsResult | undefined
    if (result?.ok === false) {
      // 校验未通过：保留用户输入，只显示后端错误，不用服务端旧设置覆盖表单
      error.value = result.error || '设置保存失败'
      return
    }
    applyResult(result)
    notice.value = '设置已保存'
  } catch (reason) {
    error.value = '设置保存失败：' + messageOf(reason)
  } finally {
    saving.value = false
  }
}

async function goBack(): Promise<void> {
  if (leaving.value || saving.value || resetting.value) return
  leaving.value = true
  error.value = ''
  try {
    await backToPicker({})
  } catch (reason) {
    error.value = '返回歌词选择失败：' + messageOf(reason)
    leaving.value = false
  }
}

async function reset(): Promise<void> {
  if (saving.value || resetting.value) return
  resetting.value = true
  error.value = ''
  notice.value = ''
  try {
    const result = (await resetSettings({})) as SettingsResult | undefined
    if (result?.ok === false) {
      error.value = result.error || '恢复默认设置失败'
      return
    }
    applyResult(result)
    notice.value = '已恢复默认设置'
  } catch (reason) {
    error.value = '恢复默认设置失败：' + messageOf(reason)
  } finally {
    resetting.value = false
  }
}

onMounted(() => {
  void load()
})
</script>

<template>
  <div class="settings-page">
    <header class="head">
      <button class="back-btn" type="button" :disabled="leaving || saving || resetting" @click="goBack">
        <svg class="back-icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <span>{{ leaving ? '返回中…' : '返回' }}</span>
      </button>
      <p class="sub">管理歌词来源、超时时间和自动补词行为，保存后立即生效。</p>
    </header>

    <div class="body">
      <p v-if="loading" class="notice">正在读取设置…</p>

      <template v-else>
      <p v-if="error" class="notice error" role="alert">
        <span>{{ error }}</span>
        <button v-if="baseline === ''" class="link-btn" type="button" @click="load">重试</button>
      </p>
      <p v-else-if="notice" class="notice ok" role="status">{{ notice }}</p>

      <section class="section">
        <div class="section-head">
          <h3>歌词来源</h3>
          <span class="count">已启用 {{ enabledCount }} / {{ sourceDefs.length }}</span>
        </div>
        <p class="desc">搜索和自动补词只使用已启用的来源，至少保留一个。</p>
        <div class="source-grid">
          <label
            v-for="item in sourceDefs"
            :key="item.id"
            class="source-card"
            :class="{ active: !!form.sources[item.id] }"
          >
            <input
              type="checkbox"
              :checked="!!form.sources[item.id]"
              @change="onToggleSource(item.id, $event)"
            />
            <span class="source-name">{{ item.label }}</span>
            <span class="source-state">{{ form.sources[item.id] ? '已启用' : '已关闭' }}</span>
          </label>
        </div>
      </section>

      <section class="section">
        <h3>请求超时</h3>
        <p class="desc">单个来源每次请求的最长等待时间，范围 {{ limits.min }}–{{ limits.max }} 毫秒，默认 {{ limits.default }} 毫秒。</p>
        <div class="timeout-row">
          <input
            v-model="timeoutInput"
            class="input number"
            type="number"
            inputmode="numeric"
            :min="limits.min"
            :max="limits.max"
            step="500"
            @input="onTimeoutInput"
          />
          <span class="unit">毫秒</span>
        </div>
        <div class="presets">
          <button
            v-for="preset in PRESETS"
            :key="preset"
            type="button"
            class="chip"
            :class="{ active: timeoutValue === preset }"
            @click="setPreset(preset)"
          >
            {{ preset }} ms
          </button>
        </div>
        <p v-if="timeoutError" class="field-error">{{ timeoutError }}</p>
        <p v-else class="field-hint">当前：{{ timeoutValue }} 毫秒</p>
      </section>

      <section class="section">
        <h3>自动补词</h3>
        <label class="switch-row">
          <input v-model="form.autoFill" type="checkbox" />
          <span class="switch-text">
            <strong>缺词时自动补全</strong>
            <small>当前歌曲没有逐行歌词时，按已启用来源自动搜索并应用最佳结果。</small>
          </span>
        </label>
        <p class="desc small-note">无时间戳的纯文本歌词版本始终会被过滤，避免出现不能逐行滚动的版本（此项固定开启）。</p>
      </section>
      </template>
    </div>

    <footer v-if="!loading" class="footer">
        <span class="dirty" :class="{ changed: hasChanges }">{{ hasChanges ? '有未保存的更改' : '当前设置已保存' }}</span>
        <div class="buttons">
          <button class="ghost" type="button" :disabled="saving || resetting" @click="reset">
            {{ resetting ? '恢复中…' : '恢复默认' }}
          </button>
          <button class="primary" type="button" :disabled="!canSave" @click="save">
            {{ saving ? '保存中…' : '保存设置' }}
          </button>
        </div>
    </footer>
  </div>
</template>

<style scoped>
.settings-page {
  box-sizing: border-box;
  height: auto;
  overflow: visible;
  padding: 10px 20px 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: var(--td-text-color-primary, #1f1f1f);
  background: var(--td-bg-color-container, #fff);
  font-size: 14px;
}

.head {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 10px;
}

.back-btn {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 4px 9px 4px 6px;
  border: 1px solid var(--td-component-border, #dcdcdc);
  border-radius: 8px;
  background: var(--td-bg-color-secondarycontainer, #f5f5f5);
  color: var(--td-text-color-primary, #333);
  font-size: 12px;
  line-height: 1.4;
  cursor: pointer;
  transition: border-color 0.2s ease, background-color 0.2s ease, color 0.2s ease;
}

.back-btn:hover:not(:disabled) {
  border-color: var(--td-brand-color, #0052d9);
  color: var(--td-brand-color, #0052d9);
  background: var(--td-brand-color-light, #e3f0ff);
}

.back-btn:disabled {
  opacity: 0.55;
  cursor: default;
}

.back-icon {
  flex: 0 0 auto;
}

.head .sub {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--td-text-color-secondary, #666);
}

.body {
  flex: 0 0 auto;
  overflow: visible;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.body::-webkit-scrollbar {
  width: 6px;
}

.body::-webkit-scrollbar-track {
  background: transparent;
}

.body::-webkit-scrollbar-thumb {
  background: rgba(127, 127, 127, 0.4);
  border-radius: 3px;
}

.notice {
  margin: 0;
  padding: 7px 11px;
  border-radius: 8px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--td-text-color-secondary, #666);
  background: var(--td-bg-color-secondarycontainer, #f5f5f5);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.notice.error {
  color: #b3261e;
  background: rgba(179, 38, 30, 0.1);
}

.notice.ok {
  color: #0f7b46;
  background: rgba(15, 123, 70, 0.12);
}

.link-btn {
  border: none;
  background: transparent;
  color: inherit;
  font-size: 12px;
  cursor: pointer;
  text-decoration: underline;
  padding: 0;
}

.section {
  flex: 0 0 auto;
  padding: 10px 12px;
  border: 1px solid var(--td-component-border, #e6e6e6);
  border-radius: 10px;
  background: var(--td-bg-color-container, #fff);
}

.section h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.5;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.count {
  font-size: 12px;
  color: var(--td-text-color-secondary, #666);
}

.desc {
  margin: 2px 0 8px;
  font-size: 12px;
  line-height: 1.55;
  color: var(--td-text-color-secondary, #666);
}

.desc.small-note {
  margin: 10px 0 0;
  color: var(--td-text-color-placeholder, #8a8a8a);
}

.source-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.source-card {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 10px;
  border: 1px solid var(--td-component-border, #e6e6e6);
  border-radius: 8px;
  cursor: pointer;
  user-select: none;
  background: var(--td-bg-color-container, #fff);
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.source-card.active {
  border-color: var(--td-brand-color, #0052d9);
  background: var(--td-brand-color-light, #e3f0ff);
}

.source-card input {
  margin: 0;
  accent-color: var(--td-brand-color, #0052d9);
}

.source-name {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.source-state {
  font-size: 11px;
  white-space: nowrap;
  color: var(--td-text-color-secondary, #666);
}

.source-card.active .source-state {
  color: var(--td-brand-color, #0052d9);
}

.timeout-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.input.number {
  width: 150px;
  box-sizing: border-box;
  padding: 7px 10px;
  border: 1px solid var(--td-component-border, #dcdcdc);
  border-radius: 8px;
  font-size: 13px;
  color: inherit;
  background: var(--td-bg-color-container, #fff);
  outline: none;
}

.input.number:focus {
  border-color: var(--td-brand-color, #0052d9);
}

.unit {
  font-size: 12px;
  color: var(--td-text-color-secondary, #666);
}

.presets {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 9px;
}

.chip {
  padding: 3px 10px;
  border: 1px solid var(--td-component-border, #dcdcdc);
  border-radius: 999px;
  background: var(--td-bg-color-secondarycontainer, #f5f5f5);
  color: var(--td-text-color-secondary, #666);
  font-size: 12px;
  line-height: 1.5;
  cursor: pointer;
  transition: all 0.2s ease;
}

.chip.active {
  border-color: var(--td-brand-color, #0052d9);
  color: var(--td-brand-color, #0052d9);
  background: var(--td-brand-color-light, #e3f0ff);
}

.field-hint,
.field-error {
  margin: 8px 0 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--td-text-color-secondary, #666);
}

.field-error {
  color: #b3261e;
}

.switch-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  cursor: pointer;
  user-select: none;
}

.switch-row input {
  margin: 2px 0 0;
  accent-color: var(--td-brand-color, #0052d9);
}

.switch-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.switch-text strong {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.45;
}

.switch-text small {
  font-size: 12px;
  line-height: 1.5;
  color: var(--td-text-color-secondary, #666);
}

.footer {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 8px;
  border-top: 1px solid var(--td-component-border, #ececec);
  background: var(--td-bg-color-container, #fff);
}

.dirty {
  font-size: 12px;
  color: var(--td-text-color-placeholder, #8a8a8a);
}

.dirty.changed {
  color: #8a5a00;
}

.buttons {
  display: flex;
  gap: 8px;
}

button {
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
  transition: opacity 0.2s ease, background-color 0.2s ease;
}

button:disabled {
  opacity: 0.55;
  cursor: default;
}

.primary {
  padding: 7px 16px;
  color: #fff;
  background: var(--td-brand-color, #0052d9);
}

.ghost {
  padding: 7px 14px;
  color: var(--td-text-color-secondary, #666);
  background: var(--td-bg-color-secondarycontainer, #f0f0f0);
}
</style>
