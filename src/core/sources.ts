import type { OperationContext } from '@shiqianjiang/ceru-plugin-sdk'
import { decodeEntities, decodeEntitiesLines, isUsableLyric, parseLrc, type ParsedLyric } from './lyrics'
import { decodeBase64Utf8, md5 } from './crypto-lite'
import { isAbortError, throwIfAborted } from './cancel'

export type SourceId = 'netease' | 'qq' | 'kugou' | 'migu'

export const SOURCE_LABELS: Record<SourceId, string> = {
  netease: '网易云音乐',
  qq: 'QQ 音乐',
  kugou: '酷狗音乐',
  migu: '咪咕音乐',
}

export interface SearchHit {
  key: string
  lyricId: string
  source: SourceId
  sourceLabel: string
  title: string
  artist: string
  album: string
  durationSec?: number
  synced: boolean
  parsed?: ParsedLyric
  lrcUrl?: string
  mrcUrl?: string
}

export interface FetcherRequest {
  headers?: Record<string, string>
  timeoutMs?: number
  operation: OperationContext
}

export type Fetcher = (url: string, request: FetcherRequest) => Promise<{ status: number; text: string }>

const NET_HEADERS = { Referer: 'https://music.163.com/' }
const QQ_HEADERS = { Referer: 'https://y.qq.com/' }
const KG_HEADERS = { Referer: 'https://www.kugou.com/' }
const KG_LYRIC_HEADERS = {
  'KG-RC': '1',
  'KG-THash': 'expand_search_manager.cpp:852736169:451',
  'User-Agent': 'KuGou2012-9020-ExpandSearchManager',
}
const KG_MOBILE_HEADERS = {
  'User-Agent': 'IPhone-8990-searchSong',
  'UNI-UserAgent': 'iOS11.4-Phone8990-1009-0-WiFi',
}
const MG_DEVICE_ID = "963B7AA0D21511ED807EE5846EC87D20"
const MG_MD5_SALT = "6cdc72a439cef99a3418d2a78aa28c73"
const MG_SECRET_KEY = "yyapp2d16148780a1dcc7408e06336b98cfd50"
const MG_SEARCH_SWITCH = "{\"song\":1,\"album\":0,\"singer\":0,\"tagSong\":1,\"mvSong\":0,\"bestShow\":1,\"songlist\":0,\"lyricSong\":0}"
const MG_LYRIC_HEADERS = {
  Referer: 'https://app.c.nf.migu.cn/',
  channel: '0146921',
  'User-Agent': 'Mozilla/5.0 (Linux; Android 5.1.1; Nexus 6 Build/LYZ28E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/59.0.3071.115 Mobile Safari/537.36',
}

function tryJson<T = any>(text: string): T | null {
  try {
    return JSON.parse(text) as T
  } catch {
    return null
  }
}

function tryLyricJson(text: string): any | null {
  const direct = tryJson<any>(text)
  if (direct && typeof direct === 'object') return direct
  const trimmed = String(text ?? '').trim()
  const wrappedMatch = /^[A-Za-z_$][\w$.]*\s*\(([\s\S]*)\)\s*;?$/.exec(trimmed)
  if (wrappedMatch) {
    const inner = tryJson<any>(wrappedMatch[1])
    if (inner && typeof inner === 'object') return inner
  }
  return null
}

function parseDurationSec(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) return Math.round(value)
  const text = String(value ?? '').trim()
  if (!text) return undefined
  if (text.includes(':')) {
    const parts = text.split(':').map(part => Number(part))
    if (parts.length === 2 && parts.every(n => Number.isFinite(n) && n >= 0)) return Math.round(parts[0] * 60 + parts[1])
  }
  const num = Number(text)
  return Number.isFinite(num) && num > 0 ? Math.round(num) : undefined
}

export async function searchNetease(fetcher: Fetcher, query: string, operation: OperationContext, timeoutMs = 2200): Promise<SearchHit[]> {
  throwIfAborted(operation?.signal)
  const url = 'https://music.163.com/api/search/get/web?s=' + encodeURIComponent(query) + '&type=1&limit=8&offset=0'
  const response = await fetcher(url, { operation, timeoutMs, headers: NET_HEADERS })
  throwIfAborted(operation?.signal)
  const json = tryJson<any>(response.text)
  const songs = json && json.result && Array.isArray(json.result.songs) ? json.result.songs : []
  const hits: SearchHit[] = []
  for (const song of songs) {
    const id = song && song.id !== undefined ? String(song.id) : ''
    if (!id) continue
    const artists = Array.isArray(song.artists) ? song.artists.map((item: any) => String(item && item.name ? item.name : '')) : []
    const duration = Number(song.duration)
    hits.push({
      key: 'netease:' + id,
      lyricId: id,
      source: 'netease',
      sourceLabel: SOURCE_LABELS.netease,
      title: String(song.name ?? '').slice(0, 200),
      artist: artists.filter(Boolean).join(' / ').slice(0, 120),
      album: String(song.album && song.album.name ? song.album.name : '').slice(0, 120),
      durationSec: Number.isFinite(duration) && duration > 0 ? Math.round(duration / 1000) : undefined,
      synced: false,
    })
  }
  return hits
}

function parseQqSmartbox(text: string): SearchHit[] {
  const json = tryJson<any>(text)
  if (!json || (json.code !== undefined && Number(json.code) !== 0)) return []
  const list = json.data && json.data.song && Array.isArray(json.data.song.itemlist) ? json.data.song.itemlist : []
  const hits: SearchHit[] = []
  const seen = new Set<string>()
  for (const song of list) {
    const mid = song && song.mid ? String(song.mid) : ''
    if (!mid || seen.has(mid)) continue
    seen.add(mid)
    const singers = Array.isArray(song.singer)
      ? song.singer.map((item: any) => String(typeof item === 'string' ? item : item?.name ?? '')).filter(Boolean)
      : [String(song?.singer ?? '').trim()].filter(Boolean)
    hits.push({
      key: 'qq:' + mid,
      lyricId: mid,
      source: 'qq',
      sourceLabel: SOURCE_LABELS.qq,
      title: decodeEntities(String(song?.name ?? song?.title ?? '')).slice(0, 200),
      artist: decodeEntities(singers.join(' / ')).slice(0, 120),
      album: '',
      synced: false,
    })
  }
  return hits
}

export async function searchQQ(fetcher: Fetcher, query: string, operation: OperationContext, timeoutMs = 2200): Promise<SearchHit[]> {
  throwIfAborted(operation?.signal)
  try {
    const smartUrl = 'https://c.y.qq.com/splcloud/fcgi-bin/smartbox_new.fcg?key=' + encodeURIComponent(query) + '&format=json'
    const response = await fetcher(smartUrl, { operation, timeoutMs, headers: QQ_HEADERS })
    throwIfAborted(operation?.signal)
    if (response.status === 200 && response.text) {
      const hits = parseQqSmartbox(response.text)
      if (hits.length) return hits
    }
  } catch (reason) {
    if (isAbortError(reason) || operation?.signal?.aborted) throw reason
    /* fall back to client_search_cp */
  }
  throwIfAborted(operation?.signal)
  const url = 'https://c.y.qq.com/soso/fcgi-bin/client_search_cp?w=' + encodeURIComponent(query) + '&format=json&n=8&p=1'
  const response = await fetcher(url, { operation, timeoutMs, headers: QQ_HEADERS })
  throwIfAborted(operation?.signal)
  const json = tryJson<any>(response.text)
  if (json && json.code !== undefined && Number(json.code) !== 0) return []
  const list = json && json.data && json.data.song && Array.isArray(json.data.song.list) ? json.data.song.list : []
  const hits: SearchHit[] = []
  const seen = new Set<string>()
  for (const song of list) {
    const mid = song && song.songmid ? String(song.songmid) : ''
    if (!mid || seen.has(mid)) continue
    seen.add(mid)
    const singers = Array.isArray(song.singer) ? song.singer.map((item: any) => String(item && item.name ? item.name : '')) : []
    const interval = Number(song.interval)
    hits.push({
      key: 'qq:' + mid,
      lyricId: mid,
      source: 'qq',
      sourceLabel: SOURCE_LABELS.qq,
      title: decodeEntities(String(song.songname ?? '')).slice(0, 200),
      artist: decodeEntities(singers.filter(Boolean).join(' / ')).slice(0, 120),
      album: decodeEntities(String(song.albumname ?? '')).slice(0, 120),
      durationSec: Number.isFinite(interval) && interval > 0 ? interval : undefined,
      synced: false,
    })
  }
  return hits
}

export async function searchKugou(fetcher: Fetcher, query: string, operation: OperationContext, timeoutMs = 2500): Promise<SearchHit[]> {
  const attempts = [
    {
      url: 'https://songsearch.kugou.com/song_search_v2?keyword=' + encodeURIComponent(query) + '&page=1&pagesize=10&platform=WebFilter&filter=2&iscorrection=1&privilege_filter=0',
      headers: KG_HEADERS,
    },
    {
      url: 'https://songsearch.kugou.com/song_search_v2?keyword=' + encodeURIComponent(query) + '&page=1&pagesize=10&platform=WebFilter',
      headers: KG_MOBILE_HEADERS,
    },
  ]
  throwIfAborted(operation?.signal)
  for (const attempt of attempts) {
    try {
      const response = await fetcher(attempt.url, { operation, timeoutMs, headers: attempt.headers })
      throwIfAborted(operation?.signal)
      if (response.status !== 200 || !response.text) continue
      const json = tryJson<any>(response.text)
      const list = json?.data && Array.isArray(json.data.lists) ? json.data.lists : []
      const hits: SearchHit[] = []
      const seen = new Set<string>()
      for (const item of list) {
        const hash = String(item?.FileHash ?? '').toUpperCase()
        if (!hash || seen.has(hash)) continue
        seen.add(hash)
        const singers = Array.isArray(item?.Singers) ? item.Singers.map((s: any) => String(s?.name ?? '')).filter(Boolean) : []
        const artist = String(item?.SingerName ?? '') || singers.join(' / ')
        const durationSec = parseDurationSec(item?.Duration)
        hits.push({
          key: 'kugou:' + hash,
          lyricId: hash,
          source: 'kugou',
          sourceLabel: SOURCE_LABELS.kugou,
          title: decodeEntities(String(item?.SongName ?? '')).slice(0, 200),
          artist: decodeEntities(artist).slice(0, 120),
          album: decodeEntities(String(item?.AlbumName ?? '')).slice(0, 120),
          ...(durationSec ? { durationSec } : {}),
          synced: false,
        })
      }
      if (hits.length) return hits
    } catch (reason) {
      if (isAbortError(reason) || operation?.signal?.aborted) throw reason
      /* try mobile header attempt */
    }
  }
  throwIfAborted(operation?.signal)
  return []
}

export async function searchMigu(fetcher: Fetcher, query: string, operation: OperationContext, timeoutMs = 2500): Promise<SearchHit[]> {
  throwIfAborted(operation?.signal)
  const timestamp = String(Date.now())
  const sign = md5(query + MG_MD5_SALT + MG_SECRET_KEY + MG_DEVICE_ID + timestamp)
  const params = [
    'isCorrect=0',
    'isCopyright=1',
    'searchSwitch=' + encodeURIComponent(MG_SEARCH_SWITCH),
    'pageSize=10',
    'text=' + encodeURIComponent(query),
    'pageNo=1',
    'sort=0',
    'sid=USS',
  ]
  const url = 'https://jadeite.migu.cn/music_search/v3/search/searchAll?' + params.join('&')
  const response = await fetcher(url, {
    operation,
    timeoutMs,
    headers: {
      uiVersion: 'A_music_3.6.1',
      deviceId: MG_DEVICE_ID,
      timestamp,
      sign,
      channel: '0146921',
      'User-Agent': 'Mozilla/5.0 (Linux; U; Android 11.0.0; zh-cn; MI 11 Build/OPR1.170623.032) AppleWebKit/534.30 (KHTML, like Gecko) Version/4.0 Mobile Safari/534.30',
    },
  })
  throwIfAborted(operation?.signal)
  if (response.status !== 200 || !response.text) return []
  const json = tryJson<any>(response.text)
  if (!json || json.code !== '000000') return []
  const groups = Array.isArray(json.songResultData?.resultList) ? json.songResultData.resultList : []
  const flat: any[] = []
  for (const group of groups) {
    if (Array.isArray(group)) flat.push(...group)
    else if (group && typeof group === 'object') flat.push(group)
  }
  const hits: SearchHit[] = []
  const seen = new Set<string>()
  for (const item of flat) {
    const songId = String(item?.songId ?? '')
    const copyrightId = String(item?.copyrightId ?? '')
    if (!songId || !copyrightId || seen.has(copyrightId)) continue
    seen.add(copyrightId)
    const singers = Array.isArray(item.singerList) ? item.singerList.map((s: any) => String(s?.name ?? '')).filter(Boolean) : []
    const album = typeof item.album === 'string' ? item.album : String(item.album?.name ?? '')
    const durationSec = parseDurationSec(item.duration)
    hits.push({
      key: 'migu:' + copyrightId,
      lyricId: copyrightId,
      source: 'migu',
      sourceLabel: SOURCE_LABELS.migu,
      title: decodeEntities(String(item.name ?? '')).slice(0, 200),
      artist: decodeEntities(singers.join(' / ')).slice(0, 120),
      album: decodeEntities(album).slice(0, 120),
      ...(durationSec ? { durationSec } : {}),
      synced: false,
      ...(typeof item.lrcUrl === 'string' && item.lrcUrl ? { lrcUrl: item.lrcUrl } : {}),
      ...(typeof item.mrcurl === 'string' && item.mrcurl ? { mrcUrl: item.mrcurl } : {}),
    })
  }
  return hits
}

function pickKugouCandidate(candidates: unknown, preferKrctype: boolean): any | null {
  if (!Array.isArray(candidates)) return null
  const valid = candidates.filter((c: any) => c && c.id && c.accesskey)
  if (preferKrctype) {
    const typed = valid.find((c: any) => Number(c.krctype) === 1)
    if (typed) return typed
  }
  return valid[0] || null
}

async function downloadKugouText(
  fetcher: Fetcher,
  id: string,
  accessKey: string,
  client: string,
  headers: Record<string, string>,
  operation: OperationContext,
  timeoutMs: number,
): Promise<string> {
  throwIfAborted(operation?.signal)
  const dlUrl = 'https://lyrics.kugou.com/download?ver=1&client=' + client + '&id=' + encodeURIComponent(id) + '&accesskey=' + encodeURIComponent(accessKey) + '&fmt=lrc&charset=utf8'
  const dlRes = await fetcher(dlUrl, { operation, headers, timeoutMs })
  throwIfAborted(operation?.signal)
  const dJson = tryLyricJson(dlRes.text)
  const b64 = dJson && typeof dJson.content === 'string' ? dJson.content : ''
  if (!b64) return ''
  try {
    return decodeBase64Utf8(b64).replace(/^\uFEFF/, '')
  } catch {
    return ''
  }
}

export async function loadHit(fetcher: Fetcher, hit: SearchHit, operation: OperationContext, timeoutMs = 2500): Promise<ParsedLyric | null> {
  if (hit.parsed && isUsableLyric(hit.parsed)) return hit.parsed
  throwIfAborted(operation?.signal)
  try {
    if (hit.source === 'netease') {
      const url = 'https://music.163.com/api/song/lyric?id=' + encodeURIComponent(hit.lyricId) + '&lv=1&kv=1&tv=-1'
      const response = await fetcher(url, { operation, headers: NET_HEADERS, timeoutMs })
      throwIfAborted(operation?.signal)
      const json = tryJson<any>(response.text)
      const main = json && json.lrc && typeof json.lrc.lyric === 'string' ? json.lrc.lyric : ''
      const trans = json && json.tlyric && typeof json.tlyric.lyric === 'string' ? json.tlyric.lyric : ''
      return parseLrc(main, trans)
    }
    if (hit.source === 'qq') {
      const url = 'https://i.y.qq.com/lyric/fcgi-bin/fcg_query_lyric_new.fcg?songmid=' + encodeURIComponent(hit.lyricId) + '&g_tk=5381&format=json&inCharset=utf8&outCharset=utf-8&nobase64=1'
      const response = await fetcher(url, { operation, headers: QQ_HEADERS, timeoutMs })
      throwIfAborted(operation?.signal)
      const json = tryLyricJson(response.text)
      if (!json || (json.code !== undefined && Number(json.code) !== 0)) return null
      const rawLyric = typeof json.lyric === 'string' ? json.lyric : ''
      let lyric = decodeEntitiesLines(rawLyric)
      if (!lyric.trim() || lyric.trim().charAt(0) !== '[') {
        const decoded = decodeBase64Utf8(rawLyric.replace(/\s+/g, '')).replace(/^\uFEFF/, '')
        if (decoded.trim().charAt(0) === '[') lyric = decodeEntitiesLines(decoded)
      }
      if (!lyric.trim() || lyric.trim().charAt(0) !== '[') return null
      const rawTrans = typeof json.trans === 'string' ? json.trans : ''
      const trans = rawTrans.trim() ? decodeEntitiesLines(rawTrans) : ''
      return parseLrc(lyric, trans)
    }
    if (hit.source === 'kugou') {
      let text = ''
      try {
        const searchUrl = 'https://lyrics.kugou.com/search?ver=1&man=yes&client=pc&keyword=' + encodeURIComponent(hit.title) + '&hash=' + encodeURIComponent(hit.lyricId) + '&timelength=' + Math.round((hit.durationSec || 0) * 1000) + '&lrctxt=1'
        const searchRes = await fetcher(searchUrl, { operation, headers: KG_LYRIC_HEADERS, timeoutMs })
        throwIfAborted(operation?.signal)
        const chosen = pickKugouCandidate(tryLyricJson(searchRes.text)?.candidates, true)
        if (chosen) text = await downloadKugouText(fetcher, String(chosen.id), String(chosen.accesskey), 'pc', KG_LYRIC_HEADERS, operation, timeoutMs)
      } catch (reason) {
        if (isAbortError(reason) || operation?.signal?.aborted) throw reason
        /* fall back to BiliPai mobile krcs flow */
      }
      throwIfAborted(operation?.signal)
      if (!text.trim() || !text.includes('[')) {
        try {
          const krcUrl = 'https://krcs.kugou.com/search?keyword=%20-%20&ver=1&hash=' + encodeURIComponent(hit.lyricId) + '&client=mobi&man=yes'
          const krcRes = await fetcher(krcUrl, { operation, headers: KG_MOBILE_HEADERS, timeoutMs })
          throwIfAborted(operation?.signal)
          const chosen = pickKugouCandidate(tryLyricJson(krcRes.text)?.candidates, false)
          if (chosen) {
            text = await downloadKugouText(fetcher, String(chosen.id), String(chosen.accesskey), 'mobi', KG_MOBILE_HEADERS, operation, timeoutMs)
          }
        } catch (reason) {
          if (isAbortError(reason) || operation?.signal?.aborted) throw reason
          /* ignore fallback errors */
        }
        throwIfAborted(operation?.signal)
      }
      if (!text.trim() || !text.includes('[')) return null
      return parseLrc(text)
    }
    if (hit.source === 'migu') {
      if (!hit.lrcUrl) return null
      const response = await fetcher(hit.lrcUrl, { operation, headers: MG_LYRIC_HEADERS, timeoutMs })
      throwIfAborted(operation?.signal)
      if (response.status !== 200 || !response.text) return null
      return parseLrc(response.text.replace(/^\uFEFF/, ''))
    }
  } catch (reason) {
    if (isAbortError(reason) || operation?.signal?.aborted) throw reason
    return null
  }
  return null
}
