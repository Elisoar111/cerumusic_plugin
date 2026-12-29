<script setup lang="ts">
import { ref } from 'vue'
import { Tooltip } from 'tdesign-vue-next'
import { useAction } from '@shiqianjiang/ceru-plugin-sdk/vue'

const openPicker = useAction('lyric.open')
const busy = ref(false)

// 参考 Iconify / Remix Icon 的 file-search-line（文档 + 放大镜），与宿主自带的「词」图标区分
const LYRIC_SEARCH_ICON_PATH = 'M15 4H5v16h14V8h-4zM3 2.992C3 2.444 3.447 2 3.999 2H16l5 5v13.993A1 1 0 0 1 20.007 22H3.993A1 1 0 0 1 3 21.008zm10.529 11.454a4.001 4.001 0 0 1-4.86-6.274a4 4 0 0 1 6.274 4.86l2.21 2.21l-1.413 1.415zm-.618-2.032a2 2 0 1 0-2.828-2.828a2 2 0 0 0 2.828 2.828'

async function open(): Promise<void> {
  if (busy.value) return
  busy.value = true
  try {
    await openPicker()
  } catch {
    /* 宿主拒绝或页面打开失败时保持静默，避免打断播放 */
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <span class="lyric-entry-wrap">
    <Tooltip content="歌词补全助手" placement="top">
    <button class="lyric-entry" type="button" aria-label="歌词补全助手" @click.stop="open">
      <svg
        class="plugin-lyric-search-icon"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
        width="19"
        height="19"
        aria-hidden="true"
      >
        <path :d="LYRIC_SEARCH_ICON_PATH" fill="currentColor" />
      </svg>
    </button>
    </Tooltip>
  </span>
</template>

<style scoped>
.lyric-entry-wrap {
  display: inline-flex;
  align-items: center;
}

.lyric-entry {
  -webkit-app-region: no-drag;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  min-width: 2.25rem;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: inherit;
  cursor: pointer;
  opacity: 0.88;
  transition: opacity 0.2s ease, background-color 0.2s ease;
}

.lyric-entry svg {
  display: block;
}

.lyric-entry:hover {
  opacity: 1;
  background: rgba(127, 127, 127, 0.16);
}

.lyric-entry:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}
</style>
