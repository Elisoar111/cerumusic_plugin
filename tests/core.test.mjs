import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createHash } from 'node:crypto'
import ts from 'typescript'

const outDir = mkdtempSync(join(tmpdir(), 'ceru-lyric-test-'))
for (const name of ['crypto-lite', 'lyrics', 'match', 'sources', 'cancel', 'settings']) {
  const src = readFileSync(new URL('../src/core/' + name + '.ts', import.meta.url), 'utf8')
  const out = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText.replace(/from '\.\/(lyrics|match|crypto-lite|cancel|settings)'/g, "from './$1.mjs'")
  writeFileSync(join(outDir, name + '.mjs'), out)
}

const load = async name => import(pathToFileURL(join(outDir, name + '.mjs')).href)
const cryptoLite = await load('crypto-lite')
const lyrics = await load('lyrics')
const match = await load('match')
const sources = await load('sources')
const cancel = await load('cancel')
const settings = await load('settings')

test('md5 matches node crypto on ascii and unicode input', () => {
  for (const input of ['', 'abc', 'message digest', '美波 カワキヲアメク963B7AA0D21511ED807EE5846EC87D201730000000000']) {
    assert.equal(cryptoLite.md5(input), createHash('md5').update(input).digest('hex'))
  }
})

test('decodeBase64Utf8 decodes utf8 base64 with whitespace and url-safe chars', () => {
  const text = '\uFEFF[id:$00000000]\n[00:01.34]美波 - カワキヲアメク\n[00:05.09]されど 美しくあれ'
  const b64 = Buffer.from(text, 'utf8').toString('base64')
  assert.equal(cryptoLite.decodeBase64Utf8(b64), text.replace(new RegExp('^' + String.fromCharCode(0xFEFF)), ''))
  const wrapped = b64.slice(0, 20) + '\n' + b64.slice(20)
  assert.equal(cryptoLite.decodeBase64Utf8(wrapped), text.replace(new RegExp('^' + String.fromCharCode(0xFEFF)), ''))
})

test('decodeEntitiesLines preserves line breaks while decoding entities and \\uXXXX', () => {
  const decoded = lyrics.decodeEntitiesLines('&#65;B\n&#x41;\\u4E2D&lt;x&gt;')
  assert.equal(decoded.split('\n').length, 2)
  assert.equal(decoded, 'AB\nA中<x>')
})

test('Kugou-style LRC meta tags do not leak into plainText and timestamps parse', () => {
  const raw = '\uFEFF[id:$00000000]\n[ar:美波]\n[hash:abc123]\n[total:0]\n[offset:0]\n[00:01.34]未熟 無ジョウ\n[00:05.09]されど 美しくあれ\n[00:22.36]No destiny'
  const parsed = lyrics.parseLrc(raw)
  assert.equal(parsed.synced, true)
  assert.equal(parsed.lines.length, 3)
  assert.equal(parsed.lines[1].startTimeMs, 5090)
  assert.ok(!/hash|total|ar:/.test(parsed.plainText || ''))
})

test('plain-only lyric yields zero timed lines but non-empty plainText (plain filter target)', () => {
  const parsed = lyrics.parseLrc('未熟 無ジョウ\nされど 美しくあれ')
  assert.equal(parsed.lines.length, 0)
  assert.ok(parsed.plainText && parsed.plainText.length > 0)
  const doc = lyrics.buildDocument({ providerId: 'netease', id: '123' }, parsed)
  assert.equal(lyrics.lyricLineCount(doc), 0)
  assert.equal(lyrics.isEmptyLyric(doc), false)
})

test('scoreCandidate ranks exact title and artist above loose variants', () => {
  const exact = match.scoreCandidate('カワキヲアメク', ['美波'], { title: 'カワキヲアメク', artist: '美波' })
  const loose = match.scoreCandidate('カワキヲアメク', ['美波'], { title: 'カワキヲアメク (Cover)', artist: '翻唱歌手' })
  assert.ok(exact.titleSim > loose.titleSim || exact.score >= loose.score)
})

test('searchKugou + loadHit parse search and base64 LRC download via mock fetcher', async () => {
  const lrc = '[ti:カワキヲアメク]\n[ar:美波]\n[00:01.34]未熟 無ジョウ\n[00:05.09]されど 美しくあれ\n[00:22.36]No destiny'
  const calls = []
  const fetcher = async (url) => {
    calls.push(url)
    if (url.includes('song_search_v2')) {
      return {
        status: 200,
        text: JSON.stringify({
          data: { lists: [{ SongName: 'カワキヲアメク', SingerName: '美波', AlbumName: 'カワキヲアメク', FileHash: 'b14fab3d417681e960add55cacb59fc1', Duration: 251 }] },
        }),
      }
    }
    if (url.includes('lyrics.kugou.com/search')) {
      return { status: 200, text: JSON.stringify({ candidates: [{ id: '171832824', accesskey: 'KEY123', krctype: 1 }] }) }
    }
    if (url.includes('lyrics.kugou.com/download')) {
      return { status: 200, text: JSON.stringify({ fmt: 'lrc', content: Buffer.from(lrc, 'utf8').toString('base64') }) }
    }
    return { status: 404, text: '' }
  }
  const hits = await sources.searchKugou(fetcher, 'カワキヲアメク', {}, 1000)
  assert.equal(hits.length, 1)
  assert.equal(hits[0].source, 'kugou')
  assert.equal(hits[0].sourceLabel, '酷狗音乐')
  assert.equal(hits[0].artist, '美波')
  assert.equal(hits[0].durationSec, 251)
  const parsed = await sources.loadHit(fetcher, hits[0], {}, 1000)
  assert.ok(parsed && parsed.lines.length === 3)
  assert.equal(parsed.lines[0].text, '未熟 無ジョウ')
  assert.ok(calls.some(u => u.includes('accesskey=KEY123')))
})

test('searchMigu + loadHit fetch lrcUrl and flag plain-only lyric (lines=0)', async () => {
  const fetcher = async (url) => {
    if (url.includes('jadeite.migu.cn/music_search')) {
      return {
        status: 200,
        text: JSON.stringify({
          code: '000000',
          songResultData: {
            resultList: [[
              { name: 'カワキヲアメク', songId: '111', copyrightId: '6005860LK00', singerList: [{ name: '美波' }], duration: 252, lrcUrl: 'https://d.musicapp.migu.cn/lrc1' },
              { name: '纯文本曲', songId: '112', copyrightId: '6005860LK01', singerList: [{ name: '美波' }], duration: '4:12', lrcUrl: 'https://d.musicapp.migu.cn/lrc2' },
            ]],
          },
        }),
      }
    }
    if (url === 'https://d.musicapp.migu.cn/lrc1') {
      return { status: 200, text: '[00:01.34]未熟 無ジョウ\n[00:05.09]されど 美しくあれ\n[00:22.36]No destiny' }
    }
    if (url === 'https://d.musicapp.migu.cn/lrc2') {
      return { status: 200, text: '纯文本第一行没有括号时间戳\n纯文本第二行' }
    }
    return { status: 404, text: '' }
  }
  const hits = await sources.searchMigu(fetcher, '美波', {}, 1000)
  assert.equal(hits.length, 2)
  assert.equal(hits[0].key, 'migu:6005860LK00')
  assert.equal(hits[1].durationSec, 252)
  const synced = await sources.loadHit(fetcher, hits[0], {}, 1000)
  assert.ok(synced && synced.lines.length === 3)
  const plain = await sources.loadHit(fetcher, hits[1], {}, 1000)
  assert.ok(plain && plain.lines.length === 0 && plain.plainText)
})

test('loadHit for QQ preserves multi-line lyric text after entity decoding (B-05)', async () => {
  const qqBody = JSON.stringify({
    lyric: '&#91;00:01.34&#93;未熟 無ジョウ&#10;&#91;00:05.09&#93;されど 美しくあれ&#10;&#91;00:22.36&#93;No destiny',
    trans: '',
  })
  const fetcher = async (url) => {
    if (url.includes('fcg_query_lyric_new')) return { status: 200, text: qqBody }
    return { status: 404, text: '' }
  }
  const hit = { key: 'qq:m1', lyricId: 'm1', source: 'qq', sourceLabel: 'QQ 音乐', title: 't', artist: 'a', album: '', synced: false }
  const parsed = await sources.loadHit(fetcher, hit, {}, 1000)
  assert.ok(parsed && parsed.lines.length === 3, 'expected 3 timed lines from QQ lyric')
  assert.equal(parsed.lines[2].startTimeMs, 22360)
})

test('searchQQ uses BiliPai smartbox first and falls back to client_search_cp when empty', async () => {
  const calls = []
  const fetcher = async url => {
    calls.push(url)
    if (url.includes('smartbox_new.fcg')) {
      return { status: 200, text: JSON.stringify({ code: 0, data: { song: { itemlist: [
        { mid: '003LVSBV0cRZUR', name: 'カワキヲアメク', singer: '美波' },
        { mid: '003LVSBV0cRZUR', name: 'dup', singer: '美波' },
      ] } } }) }
    }
    return { status: 500, text: '' }
  }
  const hits = await sources.searchQQ(fetcher, 'カワキヲアメク', {}, 1000)
  assert.equal(hits.length, 1)
  assert.equal(hits[0].key, 'qq:003LVSBV0cRZUR')
  assert.equal(hits[0].artist, '美波')
  assert.equal(calls.length, 1)
  assert.ok(calls[0].includes('smartbox_new.fcg'))

  const fallbackCalls = []
  const fallbackFetcher = async url => {
    fallbackCalls.push(url)
    if (url.includes('smartbox_new.fcg')) return { status: 200, text: JSON.stringify({ code: 0, data: { song: { itemlist: [] } } }) }
    if (url.includes('client_search_cp')) {
      return { status: 200, text: JSON.stringify({ code: 0, data: { song: { list: [{ songmid: 'm2', songname: 'Title (Live)', singer: [{ name: 'A' }], albumname: 'Alb', interval: 200 }] } } }) }
    }
    return { status: 404, text: '' }
  }
  const fb = await sources.searchQQ(fallbackFetcher, 'Title', {}, 1000)
  assert.equal(fb.length, 1)
  assert.equal(fb[0].lyricId, 'm2')
  assert.equal(fb[0].durationSec, 200)
  assert.equal(fallbackCalls.length, 2)
})

test('loadHit QQ parses JSON with parentheses in title, entities, JSONP wrapper, and base64 fallback', async () => {
  const rawLrc = '[00:01.34]未熟 無ジョウ\n[00:05.09]されど 美しくあれ\n[00:22.36]No destiny'
  const b64 = Buffer.from(rawLrc, 'utf8').toString('base64')
  const bodies = [
    JSON.stringify({ code: 0, lyric: '[ti:カワキヲアメク (声嘶力竭)]\n' + rawLrc, trans: '' }),
    'jsonpCallback(' + JSON.stringify({ code: 0, lyric: '&#91;00:01.34&#93;未熟 無ジョウ&#10;&#91;00:05.09&#93;されど 美しくあれ&#10;&#91;00:22.36&#93;No destiny', trans: '' }) + ')',
    JSON.stringify({ code: 0, lyric: b64, trans: '' }),
  ]
  for (const body of bodies) {
    const fetcher = async () => ({ status: 200, text: body })
    const hit = { key: 'qq:m1', lyricId: 'm1', source: 'qq', sourceLabel: 'QQ 音乐', title: 't', artist: 'a', album: '', synced: false }
    const parsed = await sources.loadHit(fetcher, hit, {}, 1000)
    assert.ok(parsed && parsed.lines.length === 3, 'expected 3 timed lines')
    assert.equal(parsed.lines[2].text, 'No destiny')
  }
})

test('Kugou mobile headers and krcs fallback work when PC search fails or yields no candidates', async () => {
  const lrc = '[00:01.34]未熟 無ジョウ\n[00:05.09]されど 美しくあれ'
  const b64 = Buffer.from(lrc, 'utf8').toString('base64')
  const urls = []
  const fetcher = async (url, req) => {
    urls.push({ url, headers: req.headers })
    if (url.includes('song_search_v2')) {
      if (!url.includes('iscorrection')) {
        assert.equal(req.headers['User-Agent'], 'IPhone-8990-searchSong')
        return { status: 200, text: JSON.stringify({ data: { lists: [{ SongName: 'カワキヲアメク', SingerName: '美波', FileHash: 'abc123', Duration: '4:12' }] } }) }
      }
      return { status: 403, text: '' }
    }
    if (url.includes('lyrics.kugou.com/search')) {
      return { status: 200, text: JSON.stringify({ candidates: [] }) }
    }
    if (url.includes('krcs.kugou.com/search')) {
      assert.ok(url.includes('hash=ABC123') || url.includes('hash=abc123'))
      return { status: 200, text: JSON.stringify({ candidates: [{ id: '171832824', accesskey: 'MOBIKEY' }] }) }
    }
    if (url.includes('lyrics.kugou.com/download')) {
      assert.ok(url.includes('client=mobi'))
      assert.ok(url.includes('accesskey=MOBIKEY'))
      return { status: 200, text: JSON.stringify({ content: b64 }) }
    }
    return { status: 404, text: '' }
  }
  const hits = await sources.searchKugou(fetcher, 'カワキヲアメク', {}, 1000)
  assert.equal(hits.length, 1)
  assert.equal(hits[0].durationSec, 252)
  const parsed = await sources.loadHit(fetcher, hits[0], {}, 1000)
  assert.ok(parsed && parsed.lines.length === 2)
  assert.equal(parsed.lines[0].text, '未熟 無ジョウ')
  assert.ok(urls.some(u => u.url.includes('krcs.kugou.com/search')))
})

test('English credit lines like Lyrics by / Composed by are filtered from timed lyrics', () => {
  const raw = '[00:00.00]Always in my heart\n[00:04.00]Lyrics by: 山田タマル\n[00:09.00]Composed by: 山田タマル\n[00:15.00]You\'ll always be in my heart'
  const p = lyrics.parseLrc(raw)
  assert.equal(p.lines.length, 2)
  assert.equal(p.lines[0].text, 'Always in my heart')
  assert.equal(p.lines[1].text, "You'll always be in my heart")
})

test('TaskHub starts independent operation, replaces same-slot task and aborts previous', () => {
  const hub = new cancel.TaskHub()
  const outer = new AbortController()
  const first = hub.start('picker.search', '搜索歌词', { id: 'hook-op', signal: outer.signal, extra: 42 })
  assert.equal(first.operation.id, 'hook-op:picker.search:1')
  assert.equal(first.operation.extra, 42)
  assert.equal(first.signal.aborted, false)
  assert.equal(hub.isCurrent(first), true)
  const second = hub.start('picker.search', '搜索歌词', { id: 'hook-op', signal: outer.signal })
  assert.equal(first.signal.aborted, true)
  assert.equal(cancel.isAbortError(first.signal.reason), true)
  assert.equal(hub.isCurrent(first), false)
  assert.equal(hub.isCurrent(second), true)
  assert.equal(hub.list().length, 1)
  outer.abort('outer-cancelled')
  assert.equal(second.signal.aborted, true)
  assert.equal(cancel.isAbortError(second.signal.reason), true)
  hub.finish(second)
  assert.equal(hub.hasRunning(), false)
})

test('TaskHub cancelWhere cancels only matching slots and reports count', () => {
  const hub = new cancel.TaskHub()
  const s1 = hub.start('picker.search', '搜索')
  const p1 = hub.start('picker.preview:1', '预览')
  const p2 = hub.start('picker.preview:2', '预览')
  const auto = hub.start('auto.fetch', '自动补词')
  assert.equal(hub.cancelWhere(task => task.slot.startsWith('picker.'), '用户取消'), 3)
  assert.equal(s1.signal.aborted, true)
  assert.equal(p1.signal.aborted, true)
  assert.equal(p2.signal.aborted, true)
  assert.equal(auto.signal.aborted, false)
  assert.equal(hub.list().length, 1)
  hub.cancelAll('停止')
  assert.equal(auto.signal.aborted, true)
  assert.equal(hub.hasRunning(), false)
})

test('raceAbort rejects immediately when aborted while source promise is still pending', async () => {
  const controller = new AbortController()
  let settle
  const never = new Promise(resolve => { settle = resolve })
  const raced = cancel.raceAbort(never, controller.signal)
  controller.abort('stop-now')
  await assert.rejects(raced, err => err instanceof Error && err.name === 'AbortError' && err.message === 'stop-now')
  assert.throws(() => cancel.throwIfAborted(controller.signal), err => err.name === 'AbortError')
  let late = false
  raced.catch(() => {}).then(() => { late = true })
  settle('done')
  assert.equal(late, false)
})

test('settings apply validates timeout range, keeps at least one source and leaves current state untouched on error', () => {
  const base = settings.defaultSettings()
  assert.deepEqual(base.sources, { netease: true, qq: true, kugou: true, migu: true })
  assert.equal(base.timeoutMs, 6500)
  assert.equal(base.filterPlainText, true)

  const partial = settings.applySettingsUpdate(base, { timeoutMs: 3200 })
  assert.equal(partial.error, '')
  assert.equal(partial.settings.timeoutMs, 3200)
  assert.equal(partial.settings.autoFill, base.autoFill)
  assert.deepEqual(partial.settings.sources, base.sources)

  const disabledAll = settings.applySettingsUpdate(base, { sources: { netease: false, qq: false, kugou: false, migu: false } })
  assert.equal(disabledAll.error, '至少保留一个已启用的歌词来源')
  assert.equal(disabledAll.settings.timeoutMs, base.timeoutMs)

  const low = settings.applySettingsUpdate(base, { timeoutMs: 999 })
  assert.equal(low.error, '超时时间需为 1000–20000 毫秒之间的整数')
  const high = settings.applySettingsUpdate(base, { timeoutMs: 20001 })
  assert.ok(high.error)
  const fraction = settings.applySettingsUpdate(base, { timeoutMs: 1500.6 })
  assert.equal(fraction.error, '')
  assert.equal(fraction.settings.timeoutMs, 1501)
  const onlyKugou = settings.applySettingsUpdate(base, { sources: { netease: false, qq: false, kugou: true, migu: false } })
  assert.equal(onlyKugou.error, '')
  assert.deepEqual(settings.enabledSourceIds(onlyKugou.settings), ['kugou'])
  const badFilter = settings.applySettingsUpdate(base, { filterPlainText: false })
  assert.equal(badFilter.settings.filterPlainText, true)
})

test('settings normalize tolerates broken persisted data and legacy shapes', () => {
  const fallback = settings.normalizeSettings(null)
  assert.equal(fallback.timeoutMs, 6500)
  assert.equal(fallback.autoFill, true)
  assert.equal(fallback.sources.migu, true)
  const legacy = settings.normalizeSettings({ autoFill: false, sources: { netease: false, qq: true, kugou: false, migu: false }, timeoutMs: '12000' })
  assert.equal(legacy.autoFill, false)
  assert.equal(legacy.timeoutMs, 12000)
  assert.deepEqual(legacy.sources, { netease: false, qq: true, kugou: false, migu: false })
  assert.deepEqual(settings.enabledSourceIds(legacy), ['qq'])
  const allOff = settings.normalizeSettings({ sources: { netease: false, qq: false, kugou: false, migu: false } })
  assert.deepEqual(allOff.sources, { netease: true, qq: true, kugou: true, migu: true })
  assert.equal(settings.parseTimeoutMs(2500), 2500)
  assert.equal(settings.parseTimeoutMs(''), null)
  assert.equal(settings.parseTimeoutMs('abc'), null)
  assert.equal(settings.parseTimeoutMs(1000), 1000)
  assert.equal(settings.parseTimeoutMs(20000), 20000)
})
