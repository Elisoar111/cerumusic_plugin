exports.manifest = {
  manifestVersion: 3,
  id: "local.ceru-lyric-finder",
  name: "歌词补全助手",
  version: "0.3.1",
  description: "音源播放成功却没有歌词时自动补全；支持手动搜索与预览逐行歌词、切回原歌词、主动取消请求，以及配置歌词来源、超时和自动补词。",
  author: "Elisoar",
  dataSchemas: {
    config: 1,
    state: 1
  },
  engines: {
    hostApi: "^3.0.0",
    logicRuntime: "ceru-js@1"
  },
  entry: {
    logic: {
      module: "logic.main"
    },
    views: [
      {
        id: "menu",
        kind: "component",
        module: "view.menu"
      },
      {
        id: "picker",
        kind: "component",
        module: "view.picker",
        title: "歌词选择",
        presentation: {
          kind: "drawer",
          placement: "right",
          size: 660
        }
      },
      {
        id: "settings",
        kind: "component",
        module: "view.settings",
        title: "歌词补全设置",
        presentation: {
          kind: "drawer",
          placement: "right",
          size: 520
        }
      }
    ]
  },
  provides: {
    actions: [
      {
        id: "lyric.open",
        title: "打开歌词选择"
      },
      {
        id: "lyric.sync",
        title: "同步选词状态"
      },
      {
        id: "lyric.search",
        title: "搜索候选歌词"
      },
      {
        id: "lyric.more",
        title: "换一批候选歌词"
      },
      {
        id: "lyric.preview",
        title: "预览歌词"
      },
      {
        id: "lyric.apply",
        title: "使用此歌词"
      },
      {
        id: "lyric.original",
        title: "切回原歌词"
      },
      {
        id: "lyric.auto",
        title: "自动补词开关"
      },
      {
        id: "lyric.cancel",
        title: "取消进行中的歌词请求"
      },
      {
        id: "lyric.settings.open",
        title: "打开歌词补全设置"
      },
      {
        id: "lyric.settings.get",
        title: "读取歌词补全设置"
      },
      {
        id: "lyric.settings.save",
        title: "保存歌词补全设置"
      },
      {
        id: "lyric.settings.reset",
        title: "恢复默认歌词补全设置"
      },
      {
        id: "lyric.settings.back",
        title: "返回歌词选择"
      }
    ]
  },
  uses: {
    permissions: [
      {
        key: "lyrics",
        name: "lyrics.intercept",
        reason: "读取当前歌曲歌词，在缺少歌词时补全，并按你的选择替换歌词"
      },
      {
        key: "net",
        name: "network.request",
        reason: "从网易云音乐、酷狗、QQ 音乐、咪咕等国内公开歌词服务检索逐行歌词"
      }
    ]
  },
  ui: {
    slots: [
      {
        id: "lyric-menu",
        slot: "player.actions",
        mode: "append",
        view: "menu",
        order: 20
      }
    ],
    pages: [
      {
        id: "settings",
        title: "歌词补全设置",
        mount: "settings",
        view: "settings"
      }
    ]
  }
};
exports.package = {
  formatVersion: 2,
  syntax: "js",
  signature: {
    mode: "single@1",
    algorithm: "ed25519",
    keyId: "sha256:184ffa0ebe747d39a2b8e2c2a57a048a60263f0d1aa6218a5fe27f11285fcc9a",
    publicKey: "MCowBQYDK2VwAyEAktJuG652v9vqY4eh8Z23Rb+tnaKcynrX2LnzmMjQU+w=",
    value: "Lfmn5HGwesL77XozoWIyZIyW4CA4mEQ263Q+AGeabgvKfQCK/vWTO0ZoHPBGKWlReGlDQWDgNzSKOnYkMl/JBQ=="
  }
};
// Invisible plugin logic
const LogicMain = /* @ceru-self-contained */ async function LogicMain(ctx) {
"use strict";
const __ceru_entry = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/index.ts
  var index_exports = {};
  __export(index_exports, {
    default: () => index_default
  });

  // node_modules/@shiqianjiang/ceru-plugin-sdk/dist/lifecycle.js
  var LIFECYCLE_NAMES = ["onAppReady", "onInstall", "onUninstall", "onEnable", "onDisable", "onUpdate", "onOnline", "onOffline", "onLocaleChange", "onBeforeQuit", "onWindowShow", "onWindowHide", "onWindowFocus", "onWindowBlur", "onSuspend", "onResume", "onLock", "onUnlock", "onThemeChange", "onConfigChange", "onPermissionChange"];

  // node_modules/@shiqianjiang/ceru-plugin-sdk/dist/index.js
  function definePlugin(entry) {
    if (typeof entry === "function")
      return entry;
    return (ctx) => {
      const single = ctx.lifecycleOnly;
      if (single) {
        if (single === "onUpdate" && entry.onUpdate)
          ctx.lifecycle.onUpdate((update) => entry.onUpdate(ctx, update));
        else if (single !== "onUpdate" && entry[single])
          ctx.lifecycle[single](() => entry[single](ctx));
        return;
      }
      for (const name of LIFECYCLE_NAMES) {
        const handler = entry[name];
        if (!handler)
          continue;
        if (name === "onThemeChange")
          ctx.lifecycle.onThemeChange((theme) => entry.onThemeChange(ctx, theme));
        else if (name === "onUpdate")
          ctx.lifecycle.onUpdate((update) => entry.onUpdate(ctx, update));
        else if (name === "onLocaleChange")
          ctx.lifecycle.onLocaleChange((locale) => entry.onLocaleChange(ctx, locale));
        else if (name === "onConfigChange" || name === "onPermissionChange")
          ctx.lifecycle[name]((keys) => entry[name](ctx, keys));
        else
          ctx.lifecycle[name](() => entry[name](ctx));
      }
      if (entry.onIdle) {
        const { milliseconds, handler } = entry.onIdle;
        ctx.lifecycle.onIdle(milliseconds, () => handler(ctx));
      }
      return entry.setup(ctx);
    };
  }

  // src/core/lyrics.ts
  var TIME_TAG = /^\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/;
  var META_TAG = /^\[(?:ti|ar|al|by|au|re|ve|length|offset|kana|language|id|hash|sign|qq|total)\b[^\]]*\]/i;
  var HEAD_CREDIT = /^(?:歌曲名|歌手名|歌名|专辑名)\s+/;
  var CREDIT = /^[\[(（]?(作词|作曲|编曲|制作人|监制|混音|母带|录音|和声|出品|发行|统筹|吉他|贝斯|鼓|键盘|弦乐|人声|词|曲|(lyrics?|composed?|arranged?|written|produced?|words|music)\s+by)[\])）]?\s*[:：]/i;
  function decodeEntities(input) {
    return String(input ?? "").replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16))).replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code))).replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&").replace(/\\u([0-9a-fA-F]{4})/g, (_, code) => String.fromCharCode(parseInt(code, 16))).replace(/\s+/g, " ").trim();
  }
  function fractionToMs(fraction) {
    if (!fraction) return 0;
    if (fraction.length === 1) return Number(fraction) * 100;
    if (fraction.length === 2) return Number(fraction) * 10;
    return Number(fraction.slice(0, 3));
  }
  function leadingTags(line) {
    const times = [];
    let rest = line;
    let match = TIME_TAG.exec(rest);
    while (match) {
      const minutes = Number(match[1]);
      const seconds = Number(match[2]);
      if (Number.isFinite(minutes) && Number.isFinite(seconds)) {
        times.push(minutes * 6e4 + seconds * 1e3 + fractionToMs(match[3]));
      }
      rest = rest.slice(match[0].length);
      match = TIME_TAG.exec(rest);
    }
    return { times, rest };
  }
  function readOffset(text) {
    const match = /\[offset:\s*([+-]?\d+)\s*\]/i.exec(text);
    const value = match ? Number(match[1]) : 0;
    return Number.isFinite(value) ? value : 0;
  }
  function cleanLineText(input) {
    return input.replace(/<\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?>/g, "").replace(/\s+/g, " ").trim();
  }
  function readTimed(text, offset) {
    const lines = [];
    for (const raw of text.split("\n")) {
      const { times, rest } = leadingTags(raw.trim());
      if (!times.length) continue;
      const content = cleanLineText(rest);
      if (!content) continue;
      if (CREDIT.test(content)) continue;
      if (times.some((time) => time + offset <= 5e3) && HEAD_CREDIT.test(content)) continue;
      for (const time of times) lines.push({ startTimeMs: Math.max(0, Math.round(time + offset)), text: content });
      if (times.length > 1) continue;
    }
    return lines;
  }
  function cleanPlainText(text) {
    const kept = text.split("\n").map((line) => cleanLineText(line)).filter((line) => !!line && !META_TAG.test(line) && !(CREDIT.test(line) || HEAD_CREDIT.test(line)));
    return kept.join("\n").trim();
  }
  function isInstrumentalPlaceholder(text) {
    const value = String(text ?? "").trim();
    if (!value) return false;
    if (value.length > 160) return false;
    return /纯音乐|没有填词的纯音乐|请欣赏|instrumental/i.test(value);
  }
  function parseLrc(raw, translationRaw) {
    const text = String(raw ?? "").replace(/\r\n?/g, "\n");
    if (!text.trim()) return { lines: [], synced: false };
    const offset = readOffset(text);
    const main = readTimed(text, offset);
    if (!main.length) {
      const plain = cleanPlainText(text);
      return plain ? { lines: [], plainText: plain, synced: false } : { lines: [], synced: false };
    }
    const translation = readTimed(String(translationRaw ?? "").replace(/\r\n?/g, "\n"), offset);
    const byTime = /* @__PURE__ */ new Map();
    for (const item of translation) if (item.text) byTime.set(item.startTimeMs, item.text);
    const aligned = translation.length && translation.length <= main.length ? translation : [];
    const merged = [];
    const index = /* @__PURE__ */ new Map();
    main.forEach((line, position) => {
      if (byTime.has(line.startTimeMs)) {
        line.translation = byTime.get(line.startTimeMs);
      } else if (aligned.length && aligned.length === main.length && aligned[position]) {
        line.translation = aligned[position].text;
      }
      const seen = index.get(line.startTimeMs);
      if (seen !== void 0) {
        const existing = merged[seen];
        if (existing.text === line.text) return;
        if (!existing.translation) {
          existing.translation = line.text;
          return;
        }
      }
      index.set(line.startTimeMs, merged.length);
      merged.push(line);
    });
    merged.sort((a, b) => a.startTimeMs - b.startTimeMs);
    return { lines: merged, synced: true };
  }
  function lyricLineCount(lyric) {
    if (!lyric || typeof lyric !== "object") return 0;
    const lines = lyric.lines;
    if (!Array.isArray(lines)) return 0;
    return lines.filter((line) => typeof line?.text === "string" && line.text.trim()).length;
  }
  function isEmptyLyric(lyric) {
    if (!lyric || typeof lyric !== "object") return true;
    const value = lyric;
    if (lyricLineCount(lyric) > 0) return false;
    const plain = typeof value.plainText === "string" ? value.plainText.trim() : "";
    if (plain && !isInstrumentalPlaceholder(plain)) return false;
    return true;
  }
  function isUsableLyric(parsed) {
    if (!parsed) return false;
    if (parsed.lines.length >= 3) return true;
    if (parsed.lines.length > 0) return true;
    if (parsed.plainText && parsed.plainText.length >= 12 && !isInstrumentalPlaceholder(parsed.plainText)) return true;
    return false;
  }
  function buildDocument(ref, parsed) {
    const lines = parsed.lines.filter((line) => !!line.text.trim()).map((line) => ({
      startTimeMs: Math.round(Math.max(0, line.startTimeMs)),
      text: line.text.trim().slice(0, 6e4),
      ...line.translation && line.translation.trim() ? { translation: line.translation.trim().slice(0, 6e4) } : {}
    }));
    lines.sort((a, b) => a.startTimeMs - b.startTimeMs);
    const plainText = parsed.plainText?.trim();
    return {
      format: "crlyric",
      version: 1,
      track: { kind: "track", providerId: ref.providerId, id: ref.id },
      offsetMs: 0,
      lines,
      ...!lines.length && plainText ? { plainText: plainText.slice(0, 2e5) } : {}
    };
  }
  function toPreviewLines(parsed, limit = 80) {
    if (parsed.lines.length) {
      return parsed.lines.slice(0, limit).map((line) => ({ time: formatMs(line.startTimeMs), text: line.text }));
    }
    if (parsed.plainText) {
      return parsed.plainText.split("\n").slice(0, limit).map((text) => ({ time: "", text }));
    }
    return [];
  }
  function formatMs(ms) {
    const total = Math.max(0, Math.round(ms / 1e3));
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    return minutes + ":" + String(seconds).padStart(2, "0");
  }
  function decodeEntitiesLines(input) {
    const expanded = String(input || "").replace(/&#0*13;|&#x0*[dD];/g, "").replace(/&#0*10;|&#x0*[aA];/g, "\n");
    return expanded.split(/\r?\n/).map((line) => decodeEntities(line).trim()).filter((line, index, arr) => line.length > 0 || index > 0 && index < arr.length - 1).join("\n");
  }

  // src/core/match.ts
  var PUNCTUATION = /[\s\u3000!-\/:-@\[-`{-~、。，！？；：（）【】《》「」『』·—…～"'“”‘’]/g;
  var VERSION_PATTERNS = [
    { tag: "live", pattern: /\blive\b|现场|演唱会/i },
    { tag: "instrumental", pattern: /伴奏|instrumental|off\s*vocal|karaoke|纯音乐/i },
    { tag: "remix", pattern: /remix|\bdj\b|加速|慢速|降调/i },
    { tag: "cover", pattern: /\bcover\b|翻唱/i },
    { tag: "acoustic", pattern: /acoustic|不插电/i },
    { tag: "demo", pattern: /\bdemo\b/i },
    { tag: "ringtone", pattern: /铃声|彩铃|ringtone/i }
  ];
  function normalize(input) {
    return String(input ?? "").normalize("NFKC").toLowerCase().replace(PUNCTUATION, "");
  }
  function baseTitle(input) {
    return normalize(String(input ?? "").replace(/[（(\[【].*?[)）\]】]/g, " "));
  }
  function versionTags(input) {
    const tags = /* @__PURE__ */ new Set();
    const text = String(input ?? "");
    for (const item of VERSION_PATTERNS) if (item.pattern.test(text)) tags.add(item.tag);
    return tags;
  }
  function bigrams(value) {
    const out = /* @__PURE__ */ new Set();
    if (!value) return out;
    if (value.length === 1) {
      out.add(value);
      return out;
    }
    for (let index = 0; index < value.length - 1; index += 1) out.add(value.slice(index, index + 2));
    return out;
  }
  function similarity(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 1;
    const left = bigrams(a);
    const right = bigrams(b);
    let shared = 0;
    for (const gram of left) if (right.has(gram)) shared += 1;
    const dice = 2 * shared / (left.size + right.size);
    const contains = a.includes(b) || b.includes(a) ? 0.92 : 0;
    return Math.max(dice, contains);
  }
  function artistScore(artists, candidate) {
    const left = artists.map(normalize).filter(Boolean);
    const right = String(candidate ?? "").split(/[/、,&;]|\bfeat\.?\b|\bft\.?\b/i).map(normalize).filter(Boolean);
    if (!left.length || !right.length) return 0;
    let best = 0;
    for (const a of left) {
      for (const b of right) {
        if (!a || !b) continue;
        if (a === b) best = Math.max(best, 1);
        else if (a.includes(b) || b.includes(a)) best = Math.max(best, 0.75);
        else best = Math.max(best, similarity(a, b) * 0.6);
      }
    }
    return best;
  }
  function scoreCandidate(title, artists, candidate) {
    const queryTags = versionTags(title);
    const candidateTags = versionTags(candidate.title);
    const titleSim = similarity(baseTitle(title), baseTitle(candidate.title));
    let score = titleSim;
    score += artistScore(artists, candidate.artist) * 0.35;
    for (const tag of candidateTags) if (!queryTags.has(tag)) score -= 0.6;
    for (const tag of queryTags) if (!candidateTags.has(tag)) score -= 0.35;
    return { score, titleSim };
  }

  // src/core/crypto-lite.ts
  var S = [
    7,
    12,
    17,
    22,
    7,
    12,
    17,
    22,
    7,
    12,
    17,
    22,
    7,
    12,
    17,
    22,
    5,
    9,
    14,
    20,
    5,
    9,
    14,
    20,
    5,
    9,
    14,
    20,
    5,
    9,
    14,
    20,
    4,
    11,
    16,
    23,
    4,
    11,
    16,
    23,
    4,
    11,
    16,
    23,
    4,
    11,
    16,
    23,
    6,
    10,
    15,
    21,
    6,
    10,
    15,
    21,
    6,
    10,
    15,
    21,
    6,
    10,
    15,
    21
  ];
  var K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0);
  function rotl(x, c) {
    return x << c | x >>> 32 - c;
  }
  function md5(input) {
    const bytes = new TextEncoder().encode(String(input ?? ""));
    const totalLen = (bytes.length + 8 >>> 6) + 1 << 6;
    const buf = new Uint8Array(totalLen);
    buf.set(bytes);
    buf[bytes.length] = 128;
    const view = new DataView(buf.buffer);
    view.setUint32(totalLen - 8, bytes.length << 3 >>> 0, true);
    view.setUint32(totalLen - 4, Math.floor(bytes.length / 536870912), true);
    let a0 = 1732584193;
    let b0 = 4023233417;
    let c0 = 2562383102;
    let d0 = 271733878;
    const M = new Uint32Array(16);
    for (let off = 0; off < totalLen; off += 64) {
      for (let j = 0; j < 16; j += 1) M[j] = view.getUint32(off + j * 4, true);
      let a = a0;
      let b = b0;
      let c = c0;
      let d = d0;
      for (let i = 0; i < 64; i += 1) {
        let f = 0;
        let g = 0;
        if (i < 16) {
          f = b & c | ~b & d;
          g = i;
        } else if (i < 32) {
          f = d & b | ~d & c;
          g = (5 * i + 1) % 16;
        } else if (i < 48) {
          f = b ^ c ^ d;
          g = (3 * i + 5) % 16;
        } else {
          f = c ^ (b | ~d);
          g = 7 * i % 16;
        }
        const temp = d;
        d = c;
        c = b;
        b = b + rotl(a + f + K[i] + M[g] | 0, S[i]) | 0;
        a = temp;
      }
      a0 = a0 + a | 0;
      b0 = b0 + b | 0;
      c0 = c0 + c | 0;
      d0 = d0 + d | 0;
    }
    const out = new Uint8Array(16);
    const outView = new DataView(out.buffer);
    outView.setUint32(0, a0 >>> 0, true);
    outView.setUint32(4, b0 >>> 0, true);
    outView.setUint32(8, c0 >>> 0, true);
    outView.setUint32(12, d0 >>> 0, true);
    return Array.from(out, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  var B64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function decodeBase64Utf8(base64) {
    const clean = String(base64 ?? "").replace(/[\s]/g, "").replace(/-/g, "+").replace(/_/g, "/");
    const bytes = [];
    let buffer = 0;
    let bits = 0;
    for (const ch of clean) {
      if (ch === "=") break;
      const value = B64_CHARS.indexOf(ch);
      if (value < 0) continue;
      buffer = buffer << 6 | value;
      bits += 6;
      if (bits >= 8) {
        bits -= 8;
        bytes.push(buffer >>> bits & 255);
      }
    }
    return new TextDecoder("utf-8", { fatal: false }).decode(new Uint8Array(bytes));
  }

  // src/core/cancel.ts
  function isAbortError(reason) {
    const value = reason;
    return !!value && (value.name === "AbortError" || value.code === "ABORT_ERR");
  }
  function abortError(reason, fallback = "请求已取消") {
    if (reason instanceof Error && reason.name === "AbortError") return reason;
    let message = fallback;
    if (typeof reason === "string" && reason.trim()) message = reason;
    else if (reason && typeof reason === "object" && typeof reason.message === "string") {
      const text = String(reason.message).trim();
      if (text) message = text;
    }
    const error = new Error(message);
    error.name = "AbortError";
    return error;
  }
  function throwIfAborted(signal) {
    if (signal?.aborted) throw abortError(signal.reason);
  }
  function raceAbort(promise, signal) {
    if (!signal) return promise;
    throwIfAborted(signal);
    return new Promise((resolve, reject) => {
      let settled = false;
      const onAbort = () => {
        if (settled) return;
        settled = true;
        reject(abortError(signal.reason));
      };
      signal.addEventListener("abort", onAbort, { once: true });
      promise.then(
        (value) => {
          if (settled) return;
          settled = true;
          signal.removeEventListener("abort", onAbort);
          resolve(value);
        },
        (reason) => {
          if (settled) return;
          settled = true;
          signal.removeEventListener("abort", onAbort);
          reject(reason);
        }
      );
    });
  }
  var TaskHub = class {
    sequence = 0;
    tasks = /* @__PURE__ */ new Map();
    start(slot, label, parent) {
      this.cancel(slot, "已被新的请求取代");
      const controller = new AbortController();
      const id = ++this.sequence;
      const parentSignal = parent && parent.signal && typeof parent.signal.addEventListener === "function" ? parent.signal : null;
      let detach = () => {
      };
      if (parentSignal) {
        if (parentSignal.aborted) {
          controller.abort(abortError(parentSignal.reason, "操作已取消"));
        } else {
          const onParentAbort = () => controller.abort(abortError(parentSignal.reason, "操作已取消"));
          parentSignal.addEventListener("abort", onParentAbort, { once: true });
          detach = () => parentSignal.removeEventListener("abort", onParentAbort);
        }
      }
      const operation = {
        ...parent && typeof parent === "object" ? parent : {},
        id: String(parent?.id ?? "lyric") + ":" + slot + ":" + id,
        signal: controller.signal
      };
      let disposed = false;
      const task = {
        id,
        slot,
        label,
        controller,
        signal: controller.signal,
        operation,
        dispose: () => {
          if (disposed) return;
          disposed = true;
          detach();
          if (this.tasks.get(slot) === task) this.tasks.delete(slot);
        }
      };
      this.tasks.set(slot, task);
      return task;
    }
    /** 中止并移除指定 slot 的任务。 */
    cancel(slot, reason = "请求已取消") {
      const task = this.tasks.get(slot);
      if (!task) return false;
      this.tasks.delete(slot);
      task.dispose();
      if (!task.controller.signal.aborted) task.controller.abort(abortError(reason));
      return true;
    }
    /** 中止满足条件的所有任务（例如所有预览任务）。 */
    cancelWhere(predicate, reason = "请求已取消") {
      let count = 0;
      for (const [slot, task] of [...this.tasks]) {
        if (!predicate(task)) continue;
        this.cancel(slot, reason);
        count += 1;
      }
      return count;
    }
    cancelAll(reason = "请求已取消") {
      for (const slot of [...this.tasks.keys()]) this.cancel(slot, reason);
    }
    /** 当前仍在运行的任务列表（供设置页/选择器展示）。 */
    list() {
      return [...this.tasks.values()].map((task) => ({ slot: task.slot, label: task.label }));
    }
    /** 是否存在任何正在运行的任务。 */
    hasRunning() {
      return this.tasks.size > 0;
    }
    current(slot) {
      return this.tasks.get(slot);
    }
    isCurrent(task) {
      return this.tasks.get(task.slot) === task && !task.signal.aborted;
    }
    /** 任务结束时释放监听与登记；不会误删同 slot 后续启动的新任务。 */
    finish(task) {
      if (this.tasks.get(task.slot) === task) this.tasks.delete(task.slot);
      task.dispose();
    }
  };

  // src/core/sources.ts
  var SOURCE_LABELS = {
    netease: "网易云音乐",
    qq: "QQ 音乐",
    kugou: "酷狗音乐",
    migu: "咪咕音乐"
  };
  var NET_HEADERS = { Referer: "https://music.163.com/" };
  var QQ_HEADERS = { Referer: "https://y.qq.com/" };
  var KG_HEADERS = { Referer: "https://www.kugou.com/" };
  var KG_LYRIC_HEADERS = {
    "KG-RC": "1",
    "KG-THash": "expand_search_manager.cpp:852736169:451",
    "User-Agent": "KuGou2012-9020-ExpandSearchManager"
  };
  var KG_MOBILE_HEADERS = {
    "User-Agent": "IPhone-8990-searchSong",
    "UNI-UserAgent": "iOS11.4-Phone8990-1009-0-WiFi"
  };
  var MG_DEVICE_ID = "963B7AA0D21511ED807EE5846EC87D20";
  var MG_MD5_SALT = "6cdc72a439cef99a3418d2a78aa28c73";
  var MG_SECRET_KEY = "yyapp2d16148780a1dcc7408e06336b98cfd50";
  var MG_SEARCH_SWITCH = '{"song":1,"album":0,"singer":0,"tagSong":1,"mvSong":0,"bestShow":1,"songlist":0,"lyricSong":0}';
  var MG_LYRIC_HEADERS = {
    Referer: "https://app.c.nf.migu.cn/",
    channel: "0146921",
    "User-Agent": "Mozilla/5.0 (Linux; Android 5.1.1; Nexus 6 Build/LYZ28E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/59.0.3071.115 Mobile Safari/537.36"
  };
  function tryJson(text) {
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  }
  function tryLyricJson(text) {
    const direct = tryJson(text);
    if (direct && typeof direct === "object") return direct;
    const trimmed = String(text ?? "").trim();
    const wrappedMatch = /^[A-Za-z_$][\w$.]*\s*\(([\s\S]*)\)\s*;?$/.exec(trimmed);
    if (wrappedMatch) {
      const inner = tryJson(wrappedMatch[1]);
      if (inner && typeof inner === "object") return inner;
    }
    return null;
  }
  function parseDurationSec(value) {
    if (typeof value === "number" && Number.isFinite(value) && value > 0) return Math.round(value);
    const text = String(value ?? "").trim();
    if (!text) return void 0;
    if (text.includes(":")) {
      const parts = text.split(":").map((part) => Number(part));
      if (parts.length === 2 && parts.every((n) => Number.isFinite(n) && n >= 0)) return Math.round(parts[0] * 60 + parts[1]);
    }
    const num = Number(text);
    return Number.isFinite(num) && num > 0 ? Math.round(num) : void 0;
  }
  async function searchNetease(fetcher, query, operation, timeoutMs = 2200) {
    throwIfAborted(operation?.signal);
    const url = "https://music.163.com/api/search/get/web?s=" + encodeURIComponent(query) + "&type=1&limit=8&offset=0";
    const response = await fetcher(url, { operation, timeoutMs, headers: NET_HEADERS });
    throwIfAborted(operation?.signal);
    const json = tryJson(response.text);
    const songs = json && json.result && Array.isArray(json.result.songs) ? json.result.songs : [];
    const hits = [];
    for (const song of songs) {
      const id = song && song.id !== void 0 ? String(song.id) : "";
      if (!id) continue;
      const artists = Array.isArray(song.artists) ? song.artists.map((item) => String(item && item.name ? item.name : "")) : [];
      const duration = Number(song.duration);
      hits.push({
        key: "netease:" + id,
        lyricId: id,
        source: "netease",
        sourceLabel: SOURCE_LABELS.netease,
        title: String(song.name ?? "").slice(0, 200),
        artist: artists.filter(Boolean).join(" / ").slice(0, 120),
        album: String(song.album && song.album.name ? song.album.name : "").slice(0, 120),
        durationSec: Number.isFinite(duration) && duration > 0 ? Math.round(duration / 1e3) : void 0,
        synced: false
      });
    }
    return hits;
  }
  function parseQqSmartbox(text) {
    const json = tryJson(text);
    if (!json || json.code !== void 0 && Number(json.code) !== 0) return [];
    const list = json.data && json.data.song && Array.isArray(json.data.song.itemlist) ? json.data.song.itemlist : [];
    const hits = [];
    const seen = /* @__PURE__ */ new Set();
    for (const song of list) {
      const mid = song && song.mid ? String(song.mid) : "";
      if (!mid || seen.has(mid)) continue;
      seen.add(mid);
      const singers = Array.isArray(song.singer) ? song.singer.map((item) => String(typeof item === "string" ? item : item?.name ?? "")).filter(Boolean) : [String(song?.singer ?? "").trim()].filter(Boolean);
      hits.push({
        key: "qq:" + mid,
        lyricId: mid,
        source: "qq",
        sourceLabel: SOURCE_LABELS.qq,
        title: decodeEntities(String(song?.name ?? song?.title ?? "")).slice(0, 200),
        artist: decodeEntities(singers.join(" / ")).slice(0, 120),
        album: "",
        synced: false
      });
    }
    return hits;
  }
  async function searchQQ(fetcher, query, operation, timeoutMs = 2200) {
    throwIfAborted(operation?.signal);
    try {
      const smartUrl = "https://c.y.qq.com/splcloud/fcgi-bin/smartbox_new.fcg?key=" + encodeURIComponent(query) + "&format=json";
      const response2 = await fetcher(smartUrl, { operation, timeoutMs, headers: QQ_HEADERS });
      throwIfAborted(operation?.signal);
      if (response2.status === 200 && response2.text) {
        const hits2 = parseQqSmartbox(response2.text);
        if (hits2.length) return hits2;
      }
    } catch (reason) {
      if (isAbortError(reason) || operation?.signal?.aborted) throw reason;
    }
    throwIfAborted(operation?.signal);
    const url = "https://c.y.qq.com/soso/fcgi-bin/client_search_cp?w=" + encodeURIComponent(query) + "&format=json&n=8&p=1";
    const response = await fetcher(url, { operation, timeoutMs, headers: QQ_HEADERS });
    throwIfAborted(operation?.signal);
    const json = tryJson(response.text);
    if (json && json.code !== void 0 && Number(json.code) !== 0) return [];
    const list = json && json.data && json.data.song && Array.isArray(json.data.song.list) ? json.data.song.list : [];
    const hits = [];
    const seen = /* @__PURE__ */ new Set();
    for (const song of list) {
      const mid = song && song.songmid ? String(song.songmid) : "";
      if (!mid || seen.has(mid)) continue;
      seen.add(mid);
      const singers = Array.isArray(song.singer) ? song.singer.map((item) => String(item && item.name ? item.name : "")) : [];
      const interval = Number(song.interval);
      hits.push({
        key: "qq:" + mid,
        lyricId: mid,
        source: "qq",
        sourceLabel: SOURCE_LABELS.qq,
        title: decodeEntities(String(song.songname ?? "")).slice(0, 200),
        artist: decodeEntities(singers.filter(Boolean).join(" / ")).slice(0, 120),
        album: decodeEntities(String(song.albumname ?? "")).slice(0, 120),
        durationSec: Number.isFinite(interval) && interval > 0 ? interval : void 0,
        synced: false
      });
    }
    return hits;
  }
  async function searchKugou(fetcher, query, operation, timeoutMs = 2500) {
    const attempts = [
      {
        url: "https://songsearch.kugou.com/song_search_v2?keyword=" + encodeURIComponent(query) + "&page=1&pagesize=10&platform=WebFilter&filter=2&iscorrection=1&privilege_filter=0",
        headers: KG_HEADERS
      },
      {
        url: "https://songsearch.kugou.com/song_search_v2?keyword=" + encodeURIComponent(query) + "&page=1&pagesize=10&platform=WebFilter",
        headers: KG_MOBILE_HEADERS
      }
    ];
    throwIfAborted(operation?.signal);
    for (const attempt of attempts) {
      try {
        const response = await fetcher(attempt.url, { operation, timeoutMs, headers: attempt.headers });
        throwIfAborted(operation?.signal);
        if (response.status !== 200 || !response.text) continue;
        const json = tryJson(response.text);
        const list = json?.data && Array.isArray(json.data.lists) ? json.data.lists : [];
        const hits = [];
        const seen = /* @__PURE__ */ new Set();
        for (const item of list) {
          const hash = String(item?.FileHash ?? "").toUpperCase();
          if (!hash || seen.has(hash)) continue;
          seen.add(hash);
          const singers = Array.isArray(item?.Singers) ? item.Singers.map((s) => String(s?.name ?? "")).filter(Boolean) : [];
          const artist = String(item?.SingerName ?? "") || singers.join(" / ");
          const durationSec = parseDurationSec(item?.Duration);
          hits.push({
            key: "kugou:" + hash,
            lyricId: hash,
            source: "kugou",
            sourceLabel: SOURCE_LABELS.kugou,
            title: decodeEntities(String(item?.SongName ?? "")).slice(0, 200),
            artist: decodeEntities(artist).slice(0, 120),
            album: decodeEntities(String(item?.AlbumName ?? "")).slice(0, 120),
            ...durationSec ? { durationSec } : {},
            synced: false
          });
        }
        if (hits.length) return hits;
      } catch (reason) {
        if (isAbortError(reason) || operation?.signal?.aborted) throw reason;
      }
    }
    throwIfAborted(operation?.signal);
    return [];
  }
  async function searchMigu(fetcher, query, operation, timeoutMs = 2500) {
    throwIfAborted(operation?.signal);
    const timestamp = String(Date.now());
    const sign = md5(query + MG_MD5_SALT + MG_SECRET_KEY + MG_DEVICE_ID + timestamp);
    const params = [
      "isCorrect=0",
      "isCopyright=1",
      "searchSwitch=" + encodeURIComponent(MG_SEARCH_SWITCH),
      "pageSize=10",
      "text=" + encodeURIComponent(query),
      "pageNo=1",
      "sort=0",
      "sid=USS"
    ];
    const url = "https://jadeite.migu.cn/music_search/v3/search/searchAll?" + params.join("&");
    const response = await fetcher(url, {
      operation,
      timeoutMs,
      headers: {
        uiVersion: "A_music_3.6.1",
        deviceId: MG_DEVICE_ID,
        timestamp,
        sign,
        channel: "0146921",
        "User-Agent": "Mozilla/5.0 (Linux; U; Android 11.0.0; zh-cn; MI 11 Build/OPR1.170623.032) AppleWebKit/534.30 (KHTML, like Gecko) Version/4.0 Mobile Safari/534.30"
      }
    });
    throwIfAborted(operation?.signal);
    if (response.status !== 200 || !response.text) return [];
    const json = tryJson(response.text);
    if (!json || json.code !== "000000") return [];
    const groups = Array.isArray(json.songResultData?.resultList) ? json.songResultData.resultList : [];
    const flat = [];
    for (const group of groups) {
      if (Array.isArray(group)) flat.push(...group);
      else if (group && typeof group === "object") flat.push(group);
    }
    const hits = [];
    const seen = /* @__PURE__ */ new Set();
    for (const item of flat) {
      const songId = String(item?.songId ?? "");
      const copyrightId = String(item?.copyrightId ?? "");
      if (!songId || !copyrightId || seen.has(copyrightId)) continue;
      seen.add(copyrightId);
      const singers = Array.isArray(item.singerList) ? item.singerList.map((s) => String(s?.name ?? "")).filter(Boolean) : [];
      const album = typeof item.album === "string" ? item.album : String(item.album?.name ?? "");
      const durationSec = parseDurationSec(item.duration);
      hits.push({
        key: "migu:" + copyrightId,
        lyricId: copyrightId,
        source: "migu",
        sourceLabel: SOURCE_LABELS.migu,
        title: decodeEntities(String(item.name ?? "")).slice(0, 200),
        artist: decodeEntities(singers.join(" / ")).slice(0, 120),
        album: decodeEntities(album).slice(0, 120),
        ...durationSec ? { durationSec } : {},
        synced: false,
        ...typeof item.lrcUrl === "string" && item.lrcUrl ? { lrcUrl: item.lrcUrl } : {},
        ...typeof item.mrcurl === "string" && item.mrcurl ? { mrcUrl: item.mrcurl } : {}
      });
    }
    return hits;
  }
  function pickKugouCandidate(candidates, preferKrctype) {
    if (!Array.isArray(candidates)) return null;
    const valid = candidates.filter((c) => c && c.id && c.accesskey);
    if (preferKrctype) {
      const typed = valid.find((c) => Number(c.krctype) === 1);
      if (typed) return typed;
    }
    return valid[0] || null;
  }
  async function downloadKugouText(fetcher, id, accessKey, client, headers, operation, timeoutMs) {
    throwIfAborted(operation?.signal);
    const dlUrl = "https://lyrics.kugou.com/download?ver=1&client=" + client + "&id=" + encodeURIComponent(id) + "&accesskey=" + encodeURIComponent(accessKey) + "&fmt=lrc&charset=utf8";
    const dlRes = await fetcher(dlUrl, { operation, headers, timeoutMs });
    throwIfAborted(operation?.signal);
    const dJson = tryLyricJson(dlRes.text);
    const b64 = dJson && typeof dJson.content === "string" ? dJson.content : "";
    if (!b64) return "";
    try {
      return decodeBase64Utf8(b64).replace(/^\uFEFF/, "");
    } catch {
      return "";
    }
  }
  async function loadHit(fetcher, hit, operation, timeoutMs = 2500) {
    if (hit.parsed && isUsableLyric(hit.parsed)) return hit.parsed;
    throwIfAborted(operation?.signal);
    try {
      if (hit.source === "netease") {
        const url = "https://music.163.com/api/song/lyric?id=" + encodeURIComponent(hit.lyricId) + "&lv=1&kv=1&tv=-1";
        const response = await fetcher(url, { operation, headers: NET_HEADERS, timeoutMs });
        throwIfAborted(operation?.signal);
        const json = tryJson(response.text);
        const main = json && json.lrc && typeof json.lrc.lyric === "string" ? json.lrc.lyric : "";
        const trans = json && json.tlyric && typeof json.tlyric.lyric === "string" ? json.tlyric.lyric : "";
        return parseLrc(main, trans);
      }
      if (hit.source === "qq") {
        const url = "https://i.y.qq.com/lyric/fcgi-bin/fcg_query_lyric_new.fcg?songmid=" + encodeURIComponent(hit.lyricId) + "&g_tk=5381&format=json&inCharset=utf8&outCharset=utf-8&nobase64=1";
        const response = await fetcher(url, { operation, headers: QQ_HEADERS, timeoutMs });
        throwIfAborted(operation?.signal);
        const json = tryLyricJson(response.text);
        if (!json || json.code !== void 0 && Number(json.code) !== 0) return null;
        const rawLyric = typeof json.lyric === "string" ? json.lyric : "";
        let lyric = decodeEntitiesLines(rawLyric);
        if (!lyric.trim() || lyric.trim().charAt(0) !== "[") {
          const decoded = decodeBase64Utf8(rawLyric.replace(/\s+/g, "")).replace(/^\uFEFF/, "");
          if (decoded.trim().charAt(0) === "[") lyric = decodeEntitiesLines(decoded);
        }
        if (!lyric.trim() || lyric.trim().charAt(0) !== "[") return null;
        const rawTrans = typeof json.trans === "string" ? json.trans : "";
        const trans = rawTrans.trim() ? decodeEntitiesLines(rawTrans) : "";
        return parseLrc(lyric, trans);
      }
      if (hit.source === "kugou") {
        let text = "";
        try {
          const searchUrl = "https://lyrics.kugou.com/search?ver=1&man=yes&client=pc&keyword=" + encodeURIComponent(hit.title) + "&hash=" + encodeURIComponent(hit.lyricId) + "&timelength=" + Math.round((hit.durationSec || 0) * 1e3) + "&lrctxt=1";
          const searchRes = await fetcher(searchUrl, { operation, headers: KG_LYRIC_HEADERS, timeoutMs });
          throwIfAborted(operation?.signal);
          const chosen = pickKugouCandidate(tryLyricJson(searchRes.text)?.candidates, true);
          if (chosen) text = await downloadKugouText(fetcher, String(chosen.id), String(chosen.accesskey), "pc", KG_LYRIC_HEADERS, operation, timeoutMs);
        } catch (reason) {
          if (isAbortError(reason) || operation?.signal?.aborted) throw reason;
        }
        throwIfAborted(operation?.signal);
        if (!text.trim() || !text.includes("[")) {
          try {
            const krcUrl = "https://krcs.kugou.com/search?keyword=%20-%20&ver=1&hash=" + encodeURIComponent(hit.lyricId) + "&client=mobi&man=yes";
            const krcRes = await fetcher(krcUrl, { operation, headers: KG_MOBILE_HEADERS, timeoutMs });
            throwIfAborted(operation?.signal);
            const chosen = pickKugouCandidate(tryLyricJson(krcRes.text)?.candidates, false);
            if (chosen) {
              text = await downloadKugouText(fetcher, String(chosen.id), String(chosen.accesskey), "mobi", KG_MOBILE_HEADERS, operation, timeoutMs);
            }
          } catch (reason) {
            if (isAbortError(reason) || operation?.signal?.aborted) throw reason;
          }
          throwIfAborted(operation?.signal);
        }
        if (!text.trim() || !text.includes("[")) return null;
        return parseLrc(text);
      }
      if (hit.source === "migu") {
        if (!hit.lrcUrl) return null;
        const response = await fetcher(hit.lrcUrl, { operation, headers: MG_LYRIC_HEADERS, timeoutMs });
        throwIfAborted(operation?.signal);
        if (response.status !== 200 || !response.text) return null;
        return parseLrc(response.text.replace(/^\uFEFF/, ""));
      }
    } catch (reason) {
      if (isAbortError(reason) || operation?.signal?.aborted) throw reason;
      return null;
    }
    return null;
  }

  // src/core/settings.ts
  var SOURCE_IDS = ["netease", "qq", "kugou", "migu"];
  var TIMEOUT_MIN_MS = 1e3;
  var TIMEOUT_MAX_MS = 2e4;
  var DEFAULT_TIMEOUT_MS = 6500;
  function defaultSettings() {
    return {
      autoFill: true,
      filterPlainText: true,
      sources: { netease: true, qq: true, kugou: true, migu: true },
      timeoutMs: DEFAULT_TIMEOUT_MS
    };
  }
  function cloneSettings(value) {
    return {
      autoFill: value.autoFill !== false,
      filterPlainText: true,
      sources: {
        netease: value.sources?.netease !== false,
        qq: value.sources?.qq !== false,
        kugou: value.sources?.kugou !== false,
        migu: value.sources?.migu !== false
      },
      timeoutMs: value.timeoutMs
    };
  }
  function parseTimeoutMs(value) {
    let num;
    if (typeof value === "number") num = value;
    else if (typeof value === "string" && value.trim() !== "") num = Number(value.trim());
    else return null;
    if (!Number.isFinite(num)) return null;
    const rounded = Math.round(num);
    if (rounded < TIMEOUT_MIN_MS || rounded > TIMEOUT_MAX_MS) return null;
    return rounded;
  }
  function normalizeSettings(raw) {
    const settings = defaultSettings();
    if (!raw || typeof raw !== "object") return settings;
    const source = raw;
    if (typeof source.autoFill === "boolean") settings.autoFill = source.autoFill;
    settings.filterPlainText = true;
    if (source.sources && typeof source.sources === "object") {
      for (const id of SOURCE_IDS) {
        if (typeof source.sources[id] === "boolean") settings.sources[id] = source.sources[id];
      }
    }
    if (!SOURCE_IDS.some((id) => settings.sources[id])) settings.sources = defaultSettings().sources;
    const timeout = parseTimeoutMs(source.timeoutMs);
    if (timeout !== null) settings.timeoutMs = timeout;
    return settings;
  }
  function applySettingsUpdate(current, input) {
    const next = cloneSettings(current);
    if (!input || typeof input !== "object") return { settings: next, error: "设置数据无效" };
    const patch = input;
    if (patch.autoFill !== void 0) {
      if (typeof patch.autoFill !== "boolean") return { settings: next, error: "自动补词开关无效" };
      next.autoFill = patch.autoFill;
    }
    if (patch.sources !== void 0) {
      if (!patch.sources || typeof patch.sources !== "object") return { settings: next, error: "音源开关数据无效" };
      for (const id of SOURCE_IDS) {
        if (patch.sources[id] === void 0) continue;
        if (typeof patch.sources[id] !== "boolean") return { settings: next, error: "音源开关数据无效" };
        next.sources[id] = patch.sources[id];
      }
      if (!SOURCE_IDS.some((id) => next.sources[id])) return { settings: next, error: "至少保留一个已启用的歌词来源" };
    }
    if (patch.timeoutMs !== void 0) {
      const timeout = parseTimeoutMs(patch.timeoutMs);
      if (timeout === null) {
        return { settings: next, error: "超时时间需为 " + TIMEOUT_MIN_MS + "–" + TIMEOUT_MAX_MS + " 毫秒之间的整数" };
      }
      next.timeoutMs = timeout;
    }
    next.filterPlainText = true;
    return { settings: next, error: "" };
  }
  function enabledSourceIds(settings) {
    return SOURCE_IDS.filter((id) => settings.sources[id]);
  }

  // src/index.ts
  var STORE_KEY = "lyric-finder.store.v1";
  var AUTO_TTL = 30 * 60 * 1e3;
  var AUTO_RETRY = 3 * 60 * 1e3;
  var PICKER_SEARCH = "picker.search";
  var PICKER_MORE = "picker.more";
  var PICKER_PREVIEW = "picker.preview";
  var PICKER_APPLY = "picker.apply";
  var AUTO_FETCH = "auto.fetch";
  var PICKER_SLOTS = /* @__PURE__ */ new Set([PICKER_SEARCH, PICKER_MORE, PICKER_PREVIEW, PICKER_APPLY]);
  function tidy(value) {
    return String(value ?? "").replace(/\s+/g, " ").trim();
  }
  function trackKey(track) {
    const artists = (track.metadata?.artists ?? []).map(tidy).join("/");
    return tidy(track.title) + "|" + artists;
  }
  function reasonText(reason) {
    return reason instanceof Error ? reason.message : String(reason ?? "未知错误");
  }
  var index_default = definePlugin((ctx) => {
    const tasks = new TaskHub();
    let settings = defaultSettings();
    const selections = /* @__PURE__ */ new Map();
    const autoDocs = /* @__PURE__ */ new Map();
    const autoAttempts = /* @__PURE__ */ new Map();
    const originals = /* @__PURE__ */ new Set();
    const tracks = /* @__PURE__ */ new Map();
    const candidates = /* @__PURE__ */ new Map();
    const previewing = /* @__PURE__ */ new Set();
    const plainStatus = /* @__PURE__ */ new WeakMap();
    let currentKey = "";
    let searchQuery = "";
    let searching = false;
    let moreLoading = false;
    let lyricsGranted = false;
    let netGranted = false;
    let hookReady = false;
    let message = "";
    let errorText = "";
    let storePromise = null;
    let persistChain = Promise.resolve();
    let autoInflightKey = "";
    let pickerActive = false;
    let offViews = null;
    const fetcher = async (url, request) => {
      const signal = request.operation?.signal;
      throwIfAborted(signal);
      try {
        const response = await raceAbort(
          Promise.resolve(
            ctx.http.request({
              url,
              permissionKey: "net",
              method: "GET",
              headers: request.headers,
              timeoutMs: request.timeoutMs,
              operation: request.operation
            })
          ),
          signal
        );
        const body = response.body;
        return {
          status: Number(response.status) || 0,
          text: typeof body === "string" ? body : JSON.stringify(body ?? null)
        };
      } catch (reason) {
        if (isAbortError(reason) || signal?.aborted) throw abortError(signal?.reason ?? reason, "网络请求已取消");
        throw reason;
      }
    };
    function settingsState(extra = {}) {
      return {
        settings: cloneSettings(settings),
        sources: SOURCE_IDS.map((id) => ({
          id,
          label: SOURCE_LABELS[id],
          enabled: settings.sources[id]
        })),
        enabledSources: enabledSourceIds(settings).map((id) => SOURCE_LABELS[id]),
        limits: { min: TIMEOUT_MIN_MS, max: TIMEOUT_MAX_MS, default: DEFAULT_TIMEOUT_MS },
        filterPlainText: true,
        activeTasks: tasks.list().map((task) => ({ slot: task.slot, label: task.label })),
        ...extra
      };
    }
    async function loadStoreInner() {
      try {
        const raw = await ctx.storage.get(STORE_KEY);
        const value = raw && typeof raw === "object" ? raw : null;
        settings = normalizeSettings(value?.settings);
        if (Array.isArray(value?.originals)) {
          for (const key of value.originals) if (typeof key === "string" && key) originals.add(key);
        }
        if (value?.selections && typeof value.selections === "object") {
          for (const [key, item] of Object.entries(value.selections)) {
            if (!item || !Array.isArray(item.lines)) continue;
            const source = String(item.source ?? "");
            if (!(source in SOURCE_LABELS)) continue;
            selections.set(key, {
              source,
              lyricId: String(item.lyricId ?? ""),
              title: String(item.title ?? ""),
              artist: String(item.artist ?? ""),
              synced: item.synced === true,
              savedAt: Number(item.savedAt) || 0,
              lines: item.lines.filter((line) => line && typeof line.text === "string" && Number.isFinite(Number(line.startTimeMs))).map((line) => ({
                startTimeMs: Math.max(0, Math.round(Number(line.startTimeMs))),
                text: String(line.text),
                ...typeof line.translation === "string" && line.translation ? { translation: line.translation } : {}
              })),
              ...typeof item.plainText === "string" && item.plainText ? { plainText: item.plainText } : {}
            });
          }
        }
      } catch (reason) {
        ctx.log.warn("读取歌词选择缓存失败：" + reasonText(reason));
      }
    }
    function loadStore() {
      if (!storePromise) storePromise = loadStoreInner();
      return storePromise;
    }
    async function refreshPermissions() {
      try {
        const result = await ctx.permissions.query({ key: "lyrics" });
        lyricsGranted = result.status === "granted";
      } catch {
        lyricsGranted = false;
      }
      try {
        const result = await ctx.permissions.query({ key: "net" });
        netGranted = result.status === "granted";
      } catch {
        netGranted = false;
      }
    }
    function persist() {
      const ordered = [...selections.entries()].sort((a, b) => b[1].savedAt - a[1].savedAt).slice(0, 30);
      const payload = {
        settings: cloneSettings(settings),
        selections: Object.fromEntries(ordered),
        originals: [...originals].slice(-60)
      };
      const run = async () => {
        try {
          await ctx.storage.set(STORE_KEY, payload);
        } catch (reason) {
          ctx.log.warn("保存歌词选择失败：" + reasonText(reason));
        }
      };
      persistChain = persistChain.then(run, run);
      return persistChain;
    }
    function withTrack(doc, ref) {
      return {
        format: "crlyric",
        version: 1,
        track: { kind: "track", providerId: ref.providerId, id: ref.id },
        offsetMs: Number.isFinite(doc.offsetMs) ? doc.offsetMs : 0,
        lines: doc.lines,
        ...doc.plainText ? { plainText: doc.plainText } : {}
      };
    }
    function docFromSelection(selection, ref) {
      return withTrack(
        {
          format: "crlyric",
          version: 1,
          track: ref,
          offsetMs: 0,
          lines: selection.lines,
          ...selection.plainText ? { plainText: selection.plainText } : {}
        },
        ref
      );
    }
    function emptyDoc(ref) {
      return { format: "crlyric", version: 1, track: ref, offsetMs: 0, lines: [] };
    }
    function rankAuto(track, hits) {
      const artists = track.metadata?.artists ?? [];
      const wanted = baseTitle(track.title);
      if (!wanted) return [];
      const named = artists.some((name) => !!tidy(name));
      return hits.map((hit) => ({ hit, ...scoreCandidate(track.title, artists, hit) })).filter((item) => {
        const got = baseTitle(item.hit.title);
        if (!got) return false;
        if (got === wanted) return true;
        if (item.titleSim < 0.8) return false;
        return !named || artistScore(artists, item.hit.artist) >= 0.5;
      }).sort((a, b) => b.score - a.score).map((item) => item.hit);
    }
    function rankAll(track, hits) {
      const artists = track.metadata?.artists ?? [];
      return hits.map((hit) => ({ hit, ...scoreCandidate(track.title, artists, hit) })).sort((a, b) => b.score - a.score).map((item) => item.hit);
    }
    function trimAutoDocs() {
      if (autoDocs.size <= 40) return;
      const entries = [...autoDocs.entries()].sort((a, b) => b[1].savedAt - a[1].savedAt).slice(0, 40);
      autoDocs.clear();
      for (const [entryKey, entry] of entries) autoDocs.set(entryKey, entry);
    }
    function autoQueryVariants(track) {
      const artist = track.metadata?.artists?.[0] ?? "";
      const raw = tidy(track.title);
      const clean = tidy(raw.replace(/^\d+[.、\s-]+/, "").replace(/[（(\[【][^\])）\]】]*[)）\]】]/g, " "));
      const variants = [
        tidy([raw, artist].filter(Boolean).join(" ")),
        ...clean && clean !== raw ? [tidy([clean, artist].filter(Boolean).join(" "))] : [],
        ...artist && clean ? [clean] : []
      ];
      return variants.filter((item, index) => item.length > 0 && variants.indexOf(item) === index).slice(0, 3);
    }
    async function invalidate() {
      try {
        await ctx.hooks.invalidate("lyrics.transform");
      } catch (reason) {
        ctx.log.warn("刷新歌词失败：" + reasonText(reason));
      }
    }
    function cancelAuto(reason) {
      const cancelled = tasks.cancel(AUTO_FETCH, reason);
      autoInflightKey = "";
      return cancelled;
    }
    async function autoLookup(track, task) {
      const artists = track.metadata?.artists ?? [];
      const queries = autoQueryVariants(track);
      if (!queries.length) return null;
      const timeoutMs = settings.timeoutMs;
      const deadline = Date.now() + timeoutMs + 500;
      for (const query of queries) {
        throwIfAborted(task.signal);
        const leftForSearch = deadline - Date.now();
        if (leftForSearch < 600) break;
        const budget = Math.max(800, Math.min(timeoutMs, leftForSearch - 500));
        const enabled = enabledSourceIds(settings);
        const pending = [];
        if (enabled.includes("netease")) pending.push(searchNetease(fetcher, query, task.operation, budget));
        if (enabled.includes("qq")) pending.push(searchQQ(fetcher, query, task.operation, budget));
        if (enabled.includes("kugou")) pending.push(searchKugou(fetcher, query, task.operation, budget));
        if (enabled.includes("migu")) pending.push(searchMigu(fetcher, query, task.operation, budget));
        const settled = await Promise.allSettled(pending);
        throwIfAborted(task.signal);
        if (!tasks.isCurrent(task)) throw abortError("自动补词已被新的任务替换");
        const hits = [];
        for (const item of settled) if (item.status === "fulfilled") hits.push(...item.value);
        if (!hits.length) continue;
        const ordered = rankAuto(track, hits).slice(0, 4);
        for (const hit of ordered) {
          throwIfAborted(task.signal);
          if (!tasks.isCurrent(task)) throw abortError("自动补词已被新的任务替换");
          const left = deadline - Date.now();
          if (left < 500) break;
          const parsed = await loadHit(fetcher, hit, task.operation, Math.min(timeoutMs, Math.max(500, left)));
          throwIfAborted(task.signal);
          if (!parsed || !isUsableLyric(parsed)) continue;
          if (parsed.lines.length === 0) continue;
          const doc = buildDocument(track.ref, parsed);
          if (!doc.lines.length && !doc.plainText) continue;
          return { doc, savedAt: Date.now(), title: hit.title, artist: hit.artist };
        }
        if (deadline - Date.now() < 1e3) break;
      }
      void artists;
      return null;
    }
    function startAutoFetch(track, key, parent) {
      if (autoInflightKey === key && tasks.current(AUTO_FETCH)) return;
      const task = tasks.start(AUTO_FETCH, "自动补词", parent);
      autoInflightKey = key;
      autoAttempts.set(key, Date.now());
      void (async () => {
        try {
          const entry = await autoLookup(track, task);
          if (!entry) return;
          if (!tasks.isCurrent(task)) return;
          if (currentKey !== key) return;
          autoDocs.set(key, entry);
          trimAutoDocs();
          ctx.log.info("自动补全歌词：" + track.title + "（" + entry.doc.lines.length + " 行）");
          await invalidate();
        } catch (reason) {
          if (isAbortError(reason) || task.signal.aborted || !tasks.isCurrent(task)) {
            ctx.log.info("自动补词已取消：" + reasonText(reason));
            return;
          }
          ctx.log.warn("自动补全失败：" + reasonText(reason));
        } finally {
          if (tasks.isCurrent(task) && autoInflightKey === key) autoInflightKey = "";
          tasks.finish(task);
        }
      })();
    }
    async function handleTransform(op) {
      const signal = op?.operation?.signal;
      const track = op?.input?.track;
      if (!track || typeof track.title !== "string" || !track.ref?.id) return void 0;
      throwIfAborted(signal);
      const key = trackKey(track);
      const switched = key !== currentKey;
      currentKey = key;
      tracks.set(key, track);
      if (tracks.size > 80) {
        const oldest = tracks.keys().next().value;
        if (typeof oldest === "string" && oldest !== key) tracks.delete(oldest);
      }
      if (switched) {
        cancelPickerTasks("已切换歌曲", { clearCandidates: true });
        cancelAuto("已切换歌曲");
        searchQuery = "";
        message = "";
        errorText = "";
        if (pickerActive) void push();
      }
      try {
        await raceAbort(loadStore(), signal);
      } catch (reason) {
        if (isAbortError(reason) || signal?.aborted) return void 0;
      }
      throwIfAborted(signal);
      const selection = selections.get(key);
      const original = op?.input?.lyric;
      const originalTimed = lyricLineCount(original) > 0;
      if (selection) {
        return selection.lines.length > 0 ? docFromSelection(selection, track.ref) : emptyDoc(track.ref);
      }
      if (originals.has(key)) {
        return originalTimed ? void 0 : emptyDoc(track.ref);
      }
      if (originalTimed && !isEmptyLyric(original)) return void 0;
      if (!settings.autoFill) return emptyDoc(track.ref);
      const cached = autoDocs.get(key);
      if (cached && Date.now() - cached.savedAt < AUTO_TTL && cached.doc.lines.length > 0) {
        return withTrack(cached.doc, track.ref);
      }
      const attempted = autoAttempts.get(key);
      if (attempted && Date.now() - attempted < AUTO_RETRY) return emptyDoc(track.ref);
      if (!lyricsGranted || !netGranted) {
        void refreshPermissions();
        return emptyDoc(track.ref);
      }
      startAutoFetch(track, key, op?.operation);
      return emptyDoc(track.ref);
    }
    try {
      ctx.hooks.on("lyrics.transform", (async (op) => {
        try {
          return await handleTransform(op);
        } catch (reason) {
          if (isAbortError(reason) || op?.operation?.signal?.aborted) return void 0;
          ctx.log.warn("歌词补全失败：" + reasonText(reason));
          return void 0;
        }
      }));
      hookReady = true;
    } catch (reason) {
      hookReady = false;
      ctx.log.warn("注册歌词钩子失败：" + reasonText(reason));
    }
    function sourceLabel() {
      if (!currentKey) return "原歌词";
      const selection = selections.get(currentKey);
      if (selection) {
        const label = SOURCE_LABELS[selection.source] ?? selection.source;
        return label + (selection.synced ? " · 逐行" : " · 纯文本");
      }
      if (autoDocs.has(currentKey)) return "自动补全 · 逐行";
      return "原歌词";
    }
    function isPlainHit(hit) {
      const known = plainStatus.get(hit);
      if (typeof known === "boolean") return known;
      if (hit.parsed) return hit.parsed.lines.length === 0;
      return false;
    }
    function buildState() {
      const track = tracks.get(currentKey) ?? null;
      const selection = currentKey ? selections.get(currentKey) : void 0;
      const sourceKind = selection ? "manual" : autoDocs.has(currentKey) ? "auto" : "original";
      const all = [...candidates.values()];
      const visible = all.filter((hit) => hit.parsed && hit.parsed.lines.length > 0);
      const items = visible.map((hit) => ({
        key: hit.key,
        source: hit.source,
        sourceLabel: hit.sourceLabel,
        title: hit.title,
        artist: hit.artist,
        album: hit.album,
        duration: hit.durationSec ? formatMs(hit.durationSec * 1e3) : "",
        synced: true,
        lyricType: "synced",
        preview: toPreviewLines(hit.parsed, 6),
        using: !!selection && selection.source === hit.source && selection.lyricId === hit.lyricId,
        loading: previewing.has(hit.key)
      }));
      const activeTask = tasks.current(PICKER_SEARCH) ?? tasks.current(PICKER_MORE) ?? tasks.current(PICKER_PREVIEW) ?? tasks.current(PICKER_APPLY);
      const anyPreviewLoading = items.some((item) => item.loading);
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
        activeLabel: searching ? "正在搜索歌词…" : moreLoading ? "正在换一批…" : anyPreviewLoading ? "正在读取歌词…" : "",
        enabledSources: enabledSourceIds(settings).map((id) => SOURCE_LABELS[id]),
        timeoutMs: settings.timeoutMs,
        message,
        error: errorText,
        candidates: items
      };
    }
    async function push() {
      try {
        await ctx.ui.views.setState("picker", buildState());
      } catch {
      }
    }
    function cancelPickerTasks(reason, options = {}) {
      const cancelled = tasks.cancelWhere((task) => PICKER_SLOTS.has(task.slot), reason);
      const hadPreview = previewing.size > 0;
      previewing.clear();
      searching = false;
      moreLoading = false;
      if (options.clearCandidates) candidates.clear();
      if (options.clearMessage) message = "";
      return cancelled || hadPreview ? Math.max(cancelled, hadPreview ? 1 : 0) : 0;
    }
    function handlePickerClosed() {
      pickerActive = false;
      if (cancelPickerTasks("已关闭歌词选择")) {
        message = "";
        errorText = "";
      }
    }
    function onUnmounted(info) {
      if (info?.viewId === "picker") handlePickerClosed();
    }
    if (typeof ctx.ui?.views?.on === "function") {
      try {
        offViews = ctx.ui.views.on("unmounted", onUnmounted);
      } catch (reason) {
        offViews = null;
        ctx.log.warn("订阅歌词选择器关闭事件失败：" + reasonText(reason));
      }
    }
    async function collectHits(query, operation, timeout, signal) {
      throwIfAborted(signal);
      const enabled = enabledSourceIds(settings);
      const pending = [];
      if (enabled.includes("netease")) pending.push(searchNetease(fetcher, query, operation, timeout));
      if (enabled.includes("qq")) pending.push(searchQQ(fetcher, query, operation, timeout));
      if (enabled.includes("kugou")) pending.push(searchKugou(fetcher, query, operation, timeout));
      if (enabled.includes("migu")) pending.push(searchMigu(fetcher, query, operation, timeout));
      if (!pending.length) return [];
      const settled = await Promise.allSettled(pending);
      throwIfAborted(signal);
      const hits = [];
      for (const item of settled) if (item.status === "fulfilled") hits.push(...item.value);
      const seen = /* @__PURE__ */ new Set();
      const unique = [];
      for (const hit of hits) {
        if (seen.has(hit.key)) continue;
        seen.add(hit.key);
        unique.push(hit);
      }
      const track = tracks.get(currentKey);
      if (!track) return unique.slice(0, 12);
      const artists = track.metadata?.artists ?? [];
      const ranked = rankAll(track, unique);
      const base = baseTitle(track.title);
      const relevant = base.length >= 2 ? ranked.filter((hit) => scoreCandidate(track.title, artists, hit).titleSim >= 0.35) : ranked;
      const pool = relevant.length ? relevant : ranked.slice(0, 5);
      const trackTags = versionTags(track.title);
      const versionFiltered = pool.filter((hit) => {
        const tags = versionTags(hit.title);
        for (const tag of ["instrumental", "ringtone", "demo"]) {
          if (tags.has(tag) && !trackTags.has(tag)) return false;
        }
        return true;
      });
      const finalPool = versionFiltered.length >= 3 ? versionFiltered : pool;
      const perSourceCount = /* @__PURE__ */ new Map();
      const capped = [];
      for (const hit of finalPool) {
        const count = perSourceCount.get(hit.source) ?? 0;
        if (count >= 5) continue;
        perSourceCount.set(hit.source, count + 1);
        capped.push(hit);
      }
      return capped;
    }
    async function hydratePreviews(list, task) {
      const targets = list.filter((hit) => !hit.parsed).slice(0, 12);
      if (!targets.length) return 0;
      throwIfAborted(task.signal);
      for (const hit of targets) previewing.add(hit.key);
      if (tasks.isCurrent(task)) await push();
      let removed = 0;
      try {
        await Promise.allSettled(
          targets.map(async (hit) => {
            throwIfAborted(task.signal);
            const parsed = await loadHit(fetcher, hit, task.operation, settings.timeoutMs);
            throwIfAborted(task.signal);
            if (!tasks.isCurrent(task)) throw abortError("任务已被替换");
            if (parsed && parsed.lines.length > 0) {
              hit.parsed = parsed;
              hit.synced = true;
              plainStatus.set(hit, false);
            } else {
              plainStatus.set(hit, true);
              candidates.delete(hit.key);
              removed += 1;
            }
          })
        );
        throwIfAborted(task.signal);
      } finally {
        if (tasks.isCurrent(task)) previewing.clear();
      }
      return removed;
    }
    function pruneUnusableCandidates() {
      for (const key of [...candidates.keys()]) {
        const hit = candidates.get(key);
        if (!hit.parsed || hit.parsed.lines.length === 0) candidates.delete(key);
      }
    }
    function fallbackQuery() {
      const track = tracks.get(currentKey);
      if (!track) return "";
      const artists = track.metadata?.artists ?? [];
      return tidy([track.title, artists[0] ?? ""].filter(Boolean).join(" "));
    }
    ctx.actions.register("lyric.open", async () => {
      await loadStore();
      await refreshPermissions();
      cancelPickerTasks("重新打开歌词选择", { clearCandidates: false });
      message = "";
      errorText = "";
      pickerActive = true;
      await push();
      await ctx.ui.pages.open("picker");
      return buildState();
    });
    ctx.actions.register("lyric.sync", async () => {
      await loadStore();
      await refreshPermissions();
      await push();
      return buildState();
    });
    ctx.actions.register("lyric.search", async (input, operation) => {
      await loadStore();
      cancelPickerTasks("开始新的搜索", { clearCandidates: true });
      const task = tasks.start(PICKER_SEARCH, "搜索歌词", operation);
      const signal = task.signal;
      try {
        throwIfAborted(signal);
        if (!netGranted) {
          try {
            const result = await raceAbort(
              Promise.resolve(ctx.permissions.request({ key: "net", intent: operation?.userIntent })),
              signal
            );
            netGranted = result.status === "granted";
          } catch (reason) {
            if (isAbortError(reason) || signal.aborted) throw abortError(reason);
            netGranted = false;
          }
        }
        throwIfAborted(signal);
        const track = tracks.get(currentKey);
        if (!track) {
          errorText = "还没有正在播放的歌曲，先放一首歌再来选词";
          await push();
          return buildState();
        }
        const artists = track.metadata?.artists ?? [];
        const fallback = tidy([track.title, artists[0] ?? ""].filter(Boolean).join(" "));
        const typed = typeof input?.query === "string" ? tidy(input.query).slice(0, 120) : "";
        searchQuery = typed || fallback;
        searching = true;
        errorText = "";
        message = "";
        candidates.clear();
        await push();
        const hits = await collectHits(searchQuery, task.operation, settings.timeoutMs, signal);
        if (!tasks.isCurrent(task)) return buildState();
        const initial = hits.slice(0, 14);
        for (const hit of initial) {
          if (hit.parsed) plainStatus.set(hit, hit.parsed.lines.length === 0);
          candidates.set(hit.key, hit);
        }
        await hydratePreviews(initial.slice(0, 12), task);
        if (!tasks.isCurrent(task)) return buildState();
        const kept = [];
        for (const key of candidates.keys()) {
          const hit = candidates.get(key);
          if (hit.parsed && hit.parsed.lines.length === 0) {
            candidates.delete(key);
            continue;
          }
          if (hit.parsed && hit.parsed.lines.length > 0) kept.push(key);
        }
        const finalKeys = [...kept];
        if (finalKeys.length < 5) {
          for (const key of candidates.keys()) {
            if (finalKeys.length >= 5) break;
            if (!finalKeys.includes(key)) finalKeys.push(key);
          }
        }
        for (const key of [...candidates.keys()]) if (!finalKeys.includes(key)) candidates.delete(key);
        if (!candidates.size) message = "没有找到匹配的歌词，试试用「歌手 歌名」再搜一次";
        else message = "已检索" + enabledSourceIds(settings).map((id) => SOURCE_LABELS[id]).join("、") + "，找到 " + kept.length + " 个带时间戳的歌词版本（纯文本版本已自动去除）";
        searching = false;
        await push();
      } catch (reason) {
        if (isAbortError(reason) || signal.aborted || !tasks.isCurrent(task)) {
          return buildState();
        }
        errorText = "搜索失败：" + reasonText(reason);
      } finally {
        if (tasks.isCurrent(task)) {
          searching = false;
          tasks.finish(task);
          await push();
        } else {
          tasks.finish(task);
        }
      }
      return buildState();
    });
    ctx.actions.register("lyric.more", async (input, operation) => {
      if (searching || moreLoading) return buildState();
      const query = (input?.query || searchQuery || fallbackQuery() || "").trim();
      if (!query) {
        message = "请先输入歌名和歌手再换一批";
        await push();
        return buildState();
      }
      if (!netGranted) await refreshPermissions();
      if (!netGranted) {
        errorText = "网络权限未开启，请先在插件设置中允许网络请求";
        await push();
        return buildState();
      }
      tasks.cancel(PICKER_PREVIEW, "开始换一批");
      previewing.clear();
      const task = tasks.start(PICKER_MORE, "换一批候选", operation);
      const signal = task.signal;
      moreLoading = true;
      errorText = "";
      message = "正在从其余国内音源换一批候选…";
      try {
        throwIfAborted(signal);
        await push();
        const hits = await collectHits(query, task.operation, settings.timeoutMs, signal);
        if (!tasks.isCurrent(task)) return buildState();
        const existing = new Set(candidates.keys());
        let fresh = hits.filter((hit) => !existing.has(hit.key) && !isPlainHit(hit));
        if (!fresh.length) {
          const simpleQuery = query.replace(/[（(【\[][^）)\]】]*[）)\]】]/g, "").replace(/\s+/g, " ").trim();
          if (simpleQuery && simpleQuery !== query) {
            const extra = await collectHits(simpleQuery, task.operation, settings.timeoutMs, signal);
            if (!tasks.isCurrent(task)) return buildState();
            fresh = extra.filter((hit) => !candidates.has(hit.key) && !isPlainHit(hit));
          }
        }
        const batch = fresh.slice(0, 12);
        for (const hit of batch) candidates.set(hit.key, hit);
        await hydratePreviews(batch, task);
        if (!tasks.isCurrent(task)) return buildState();
        pruneUnusableCandidates();
        message = candidates.size ? "已换上一批带时间戳的歌词版本（当前 " + candidates.size + " 个候选）" : "暂时没有更多带时间戳的候选了";
      } catch (reason) {
        if (isAbortError(reason) || signal.aborted || !tasks.isCurrent(task)) return buildState();
        message = "换一批失败：" + reasonText(reason);
      } finally {
        if (tasks.isCurrent(task)) {
          moreLoading = false;
          tasks.finish(task);
          await push();
        } else {
          tasks.finish(task);
        }
      }
      return buildState();
    });
    ctx.actions.register("lyric.preview", async (input, operation) => {
      const key = typeof input?.key === "string" ? input.key : "";
      const hit = candidates.get(key);
      if (!hit || hit.parsed && hit.parsed.lines.length > 0) return buildState();
      tasks.cancel(PICKER_PREVIEW, "开始新的预览");
      const task = tasks.start(PICKER_PREVIEW, "预览歌词", operation);
      const signal = task.signal;
      previewing.clear();
      previewing.add(key);
      try {
        throwIfAborted(signal);
        await push();
        const parsed = await loadHit(fetcher, hit, task.operation, settings.timeoutMs);
        if (!tasks.isCurrent(task)) return buildState();
        throwIfAborted(signal);
        if (parsed && parsed.lines.length > 0) {
          hit.parsed = parsed;
          hit.synced = true;
          plainStatus.set(hit, false);
          errorText = "";
        } else {
          errorText = parsed && parsed.plainText ? "该版本是无时间戳的纯文本歌词，已自动去除" : "该版本暂无可用逐行歌词，已从列表移除";
          candidates.delete(key);
        }
      } catch (reason) {
        if (isAbortError(reason) || signal.aborted || !tasks.isCurrent(task)) return buildState();
        errorText = "读取歌词失败：" + reasonText(reason);
      } finally {
        if (tasks.isCurrent(task)) {
          previewing.delete(key);
          tasks.finish(task);
          await push();
        } else {
          tasks.finish(task);
        }
      }
      return buildState();
    });
    ctx.actions.register("lyric.apply", async (input, operation) => {
      await loadStore();
      const key = typeof input?.key === "string" ? input.key : "";
      const applyKey = currentKey;
      const track = applyKey ? tracks.get(applyKey) : void 0;
      const hit = candidates.get(key);
      if (!hit || !track) {
        errorText = "候选已失效，请重新搜索";
        await push();
        return buildState();
      }
      cancelPickerTasks("已选择新的歌词", { clearCandidates: false });
      cancelAuto("已手动选择歌词");
      const task = tasks.start(PICKER_APPLY, "应用歌词", operation);
      const signal = task.signal;
      try {
        throwIfAborted(signal);
        const parsed = hit.parsed && isUsableLyric(hit.parsed) ? hit.parsed : await loadHit(fetcher, hit, task.operation, settings.timeoutMs);
        if (!tasks.isCurrent(task) || signal.aborted) return buildState();
        throwIfAborted(signal);
        if (!parsed || !isUsableLyric(parsed)) {
          errorText = "这个版本取不到歌词，换一个试试";
          return buildState();
        }
        hit.parsed = parsed;
        plainStatus.set(hit, parsed.lines.length === 0);
        const doc = buildDocument(track.ref, parsed);
        if (!doc.lines.length) {
          candidates.delete(key);
          errorText = "该版本是无时间戳的纯文本歌词，已自动去除";
          return buildState();
        }
        if (currentKey !== applyKey) return buildState();
        selections.set(applyKey, {
          source: hit.source,
          lyricId: hit.lyricId,
          title: hit.title,
          artist: hit.artist,
          synced: doc.lines.length > 0,
          savedAt: Date.now(),
          lines: doc.lines,
          ...doc.plainText ? { plainText: doc.plainText } : {}
        });
        autoDocs.delete(applyKey);
        originals.delete(applyKey);
        await persist();
        throwIfAborted(signal);
        if (currentKey === applyKey) {
          message = "已切换到「" + hit.sourceLabel + "」的歌词";
          errorText = "";
          await push();
          await invalidate();
          await ctx.ui.toast({ message: "歌词已切换", level: "success" });
        }
      } catch (reason) {
        if (isAbortError(reason) || signal.aborted || !tasks.isCurrent(task)) return buildState();
        errorText = "切换歌词失败：" + reasonText(reason);
      } finally {
        if (tasks.isCurrent(task)) {
          tasks.finish(task);
          await push();
        } else {
          tasks.finish(task);
        }
      }
      return buildState();
    });
    ctx.actions.register("lyric.original", async () => {
      await loadStore();
      const key = currentKey;
      if (!key) return buildState();
      cancelPickerTasks("已切回原歌词", { clearCandidates: false });
      cancelAuto("已切回原歌词");
      selections.delete(key);
      autoDocs.delete(key);
      autoAttempts.delete(key);
      originals.add(key);
      await persist();
      if (currentKey !== key) return buildState();
      message = "已切回原歌词";
      errorText = "";
      await push();
      await invalidate();
      return buildState();
    });
    ctx.actions.register("lyric.auto", async (input) => {
      await loadStore();
      const enabled = input?.enabled !== false;
      settings.autoFill = enabled;
      if (!enabled) {
        cancelAuto("已关闭自动补词");
        autoDocs.clear();
      } else {
        originals.clear();
        autoAttempts.delete(currentKey);
      }
      await persist();
      message = enabled ? "已开启自动补词" : "已关闭自动补词";
      errorText = "";
      await push();
      await invalidate();
      return buildState();
    });
    ctx.actions.register("lyric.cancel", async (input, operation) => {
      const scope = typeof input?.scope === "string" ? input.scope : "picker";
      let cancelled = 0;
      if (scope === "picker" || scope === "all") {
        const wasSearching = searching;
        cancelled += cancelPickerTasks("用户取消", { clearCandidates: wasSearching });
      }
      if (scope === "auto" || scope === "all") {
        if (cancelAuto("用户取消")) cancelled += 1;
      }
      if (scope === "all" && !cancelled) {
      }
      if (cancelled > 0) {
        message = "已取消正在进行的请求";
        errorText = "";
      }
      void operation;
      await push();
      return { ...buildState(), cancelled };
    });
    ctx.actions.register("lyric.settings.open", async () => {
      pickerActive = false;
      cancelPickerTasks("正在打开设置", { clearCandidates: false });
      try {
        await ctx.ui.pages.close("picker");
      } catch {
      }
      await ctx.ui.pages.open("settings");
      return { ok: true };
    });
    ctx.actions.register("lyric.settings.back", async () => {
      try {
        await ctx.ui.pages.close("settings");
      } catch {
      }
      await loadStore();
      await refreshPermissions();
      cancelPickerTasks("返回歌词选择", { clearCandidates: false });
      message = "";
      errorText = "";
      pickerActive = true;
      await push();
      await ctx.ui.pages.open("picker");
      return { ok: true };
    });
    ctx.actions.register("lyric.settings.get", async () => {
      await loadStore();
      return settingsState({ ok: true, error: "" });
    });
    ctx.actions.register("lyric.settings.save", async (input) => {
      await loadStore();
      const previous = cloneSettings(settings);
      const result = applySettingsUpdate(settings, input);
      if (result.error) {
        return settingsState({ ok: false, error: result.error });
      }
      const next = result.settings;
      settings = next;
      const autoChanged = previous.autoFill !== next.autoFill;
      const sourcesChanged = SOURCE_IDS.some((id) => previous.sources[id] !== next.sources[id]);
      const timeoutChanged = previous.timeoutMs !== next.timeoutMs;
      if (autoChanged) {
        if (!next.autoFill) {
          cancelAuto("已关闭自动补词");
          autoDocs.clear();
        } else {
          originals.clear();
          autoAttempts.delete(currentKey);
        }
      }
      if (sourcesChanged) {
        cancelAuto("音源设置已更新");
        autoDocs.clear();
        autoAttempts.delete(currentKey);
      } else if (timeoutChanged) {
        cancelAuto("超时设置已更新");
        autoAttempts.delete(currentKey);
      }
      await persist();
      if (next.autoFill && (autoChanged || sourcesChanged || timeoutChanged)) {
        void invalidate();
      } else if (!next.autoFill && autoChanged) {
        void invalidate();
      }
      if (pickerActive) {
        message = "设置已保存";
        errorText = "";
        await push();
      }
      return settingsState({ ok: true, error: "" });
    });
    ctx.actions.register("lyric.settings.reset", async () => {
      await loadStore();
      const previous = settings;
      settings = defaultSettings();
      const changed = previous.autoFill !== settings.autoFill || previous.timeoutMs !== settings.timeoutMs || SOURCE_IDS.some((id) => previous.sources[id] !== settings.sources[id]);
      if (changed || tasks.current(AUTO_FETCH)) {
        cancelAuto("恢复默认设置");
        autoDocs.clear();
        autoAttempts.delete(currentKey);
        if (settings.autoFill) originals.clear();
      }
      await persist();
      if (changed) void invalidate();
      if (pickerActive) {
        message = "已恢复默认设置";
        errorText = "";
        await push();
      }
      return settingsState({ ok: true, error: "" });
    });
    void loadStore().then(refreshPermissions);
    return () => {
      tasks.cancelAll("插件已停止");
      autoInflightKey = "";
      if (typeof offViews === "function") {
        try {
          void offViews();
        } catch {
        }
      } else if (offViews && typeof offViews.dispose === "function") {
        try {
          void offViews.dispose();
        } catch {
        }
      }
      offViews = null;
    };
  });
  return __toCommonJS(index_exports);
})();

if (typeof __ceru_entry.default !== "function") throw new Error("Entry must default-export a function");
return __ceru_entry.default(ctx);
};

// Visible plugin surface: menu
const ViewMenuSurface = /* @ceru-self-contained */ function ViewMenuSurface(__ceruDeps){
const _defineComponent = __ceruDeps.vue["defineComponent"];
const _createElementVNode = __ceruDeps.vue["createElementVNode"];
const _withModifiers = __ceruDeps.vue["withModifiers"];
const _unref = __ceruDeps.vue["unref"];
const _withCtx = __ceruDeps.vue["withCtx"];
const _createVNode = __ceruDeps.vue["createVNode"];
const _openBlock = __ceruDeps.vue["openBlock"];
const _createElementBlock = __ceruDeps.vue["createElementBlock"];
const ref = __ceruDeps.vue["ref"];
const Tooltip = __ceruDeps.tdesign["Tooltip"];
const useAction = __ceruDeps.sdk["useAction"];
var _hoisted_1 = { class: "lyric-entry-wrap" };
var LYRIC_SEARCH_ICON_PATH = "M15 4H5v16h14V8h-4zM3 2.992C3 2.444 3.447 2 3.999 2H16l5 5v13.993A1 1 0 0 1 20.007 22H3.993A1 1 0 0 1 3 21.008zm10.529 11.454a4.001 4.001 0 0 1-4.86-6.274a4 4 0 0 1 6.274 4.86l2.21 2.21l-1.413 1.415zm-.618-2.032a2 2 0 1 0-2.828-2.828a2 2 0 0 0 2.828 2.828";
var __ceru_component = /* @__PURE__ */ _defineComponent({
  __name: "MenuEntry",
  setup(__props) {
    const openPicker = useAction("lyric.open");
    const busy = ref(false);
    async function open() {
      if (busy.value) return;
      busy.value = true;
      try {
        await openPicker();
      } catch {
      } finally {
        busy.value = false;
      }
    }
    return (_ctx, _cache) => {
      return _openBlock(), _createElementBlock("span", _hoisted_1, [
        _createVNode(_unref(Tooltip), {
          content: "\u6B4C\u8BCD\u8865\u5168\u52A9\u624B",
          placement: "top"
        }, {
          default: _withCtx(() => [
            _createElementVNode("button", {
              class: "lyric-entry",
              type: "button",
              "aria-label": "\u6B4C\u8BCD\u8865\u5168\u52A9\u624B",
              onClick: _withModifiers(open, ["stop"])
            }, [
              _createElementVNode("svg", {
                class: "plugin-lyric-search-icon",
                viewBox: "0 0 24 24",
                xmlns: "http://www.w3.org/2000/svg",
                width: "19",
                height: "19",
                "aria-hidden": "true"
              }, [
                _createElementVNode("path", {
                  d: LYRIC_SEARCH_ICON_PATH,
                  fill: "currentColor"
                })
              ])
            ])
          ]),
          _: 1
          /* STABLE */
        })
      ]);
    };
  }
});
__ceru_component.__scopeId = "data-v-dfdde4974f7c";
var MenuEntry_default = __ceru_component;
return function(bridge){const style=bridge.root.ownerDocument.createElement("style");style.textContent="/* <stdin> */\n.lyric-entry-wrap[data-v-dfdde4974f7c] {\n  display: inline-flex;\n  align-items: center;\n}\n.lyric-entry[data-v-dfdde4974f7c] {\n  -webkit-app-region: no-drag;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 2.25rem;\n  height: 2.25rem;\n  min-width: 2.25rem;\n  padding: 0;\n  border: none;\n  border-radius: 50%;\n  background: transparent;\n  color: inherit;\n  cursor: pointer;\n  opacity: 0.88;\n  transition: opacity 0.2s ease, background-color 0.2s ease;\n}\n.lyric-entry svg[data-v-dfdde4974f7c] {\n  display: block;\n}\n.lyric-entry[data-v-dfdde4974f7c]:hover {\n  opacity: 1;\n  background: rgba(127, 127, 127, 0.16);\n}\n.lyric-entry[data-v-dfdde4974f7c]:focus-visible {\n  outline: 2px solid currentColor;\n  outline-offset: 2px;\n}\n";bridge.root.append(style);bridge.onDispose(()=>style.remove());return __ceruDeps.sdk.mountComponent(MenuEntry_default,bridge);};};

// Visible plugin surface: picker
const ViewPickerSurface = /* @ceru-self-contained */ function ViewPickerSurface(__ceruDeps){
const _defineComponent = __ceruDeps.vue["defineComponent"];
const _toDisplayString = __ceruDeps.vue["toDisplayString"];
const _createElementVNode = __ceruDeps.vue["createElementVNode"];
const _openBlock = __ceruDeps.vue["openBlock"];
const _createElementBlock = __ceruDeps.vue["createElementBlock"];
const _createCommentVNode = __ceruDeps.vue["createCommentVNode"];
const _unref = __ceruDeps.vue["unref"];
const _normalizeClass = __ceruDeps.vue["normalizeClass"];
const _vModelText = __ceruDeps.vue["vModelText"];
const _withKeys = __ceruDeps.vue["withKeys"];
const _withDirectives = __ceruDeps.vue["withDirectives"];
const _renderList = __ceruDeps.vue["renderList"];
const _Fragment = __ceruDeps.vue["Fragment"];
const _createTextVNode = __ceruDeps.vue["createTextVNode"];
const computed = __ceruDeps.vue["computed"];
const nextTick = __ceruDeps.vue["nextTick"];
const onMounted = __ceruDeps.vue["onMounted"];
const ref = __ceruDeps.vue["ref"];
const watch = __ceruDeps.vue["watch"];
const useAction = __ceruDeps.sdk["useAction"];
const useView = __ceruDeps.sdk["useView"];
const useViewState = __ceruDeps.sdk["useViewState"];
var _hoisted_1 = { class: "summary" };
var _hoisted_2 = { class: "title" };
var _hoisted_3 = {
  key: 0,
  class: "sub"
};
var _hoisted_4 = { class: "bar" };
var _hoisted_5 = { class: "bar-right" };
var _hoisted_6 = { class: "switch" };
var _hoisted_7 = ["checked"];
var _hoisted_8 = ["disabled"];
var _hoisted_9 = {
  key: 0,
  class: "activity",
  role: "status"
};
var _hoisted_10 = { class: "activity-text" };
var _hoisted_11 = ["disabled"];
var _hoisted_12 = { class: "search" };
var _hoisted_13 = ["disabled"];
var _hoisted_14 = ["disabled"];
var _hoisted_15 = {
  key: 0,
  class: "notice error"
};
var _hoisted_16 = {
  key: 1,
  class: "notice"
};
var _hoisted_17 = {
  key: 2,
  class: "notice muted"
};
var _hoisted_18 = {
  key: 3,
  class: "notice warn"
};
var _hoisted_19 = {
  key: 4,
  class: "empty"
};
var _hoisted_20 = {
  key: 5,
  class: "empty"
};
var _hoisted_21 = { class: "card-head" };
var _hoisted_22 = { class: "card-title" };
var _hoisted_23 = ["title"];
var _hoisted_24 = { class: "badge" };
var _hoisted_25 = {
  key: 0,
  class: "badge ok"
};
var _hoisted_26 = {
  key: 1,
  class: "badge pending"
};
var _hoisted_27 = {
  key: 2,
  class: "badge using"
};
var _hoisted_28 = ["disabled", "onClick"];
var _hoisted_29 = { class: "card-sub" };
var _hoisted_30 = { class: "card-meta" };
var _hoisted_31 = { key: 0 };
var _hoisted_32 = { key: 1 };
var _hoisted_33 = ["onClick"];
var _hoisted_34 = ["disabled", "onClick"];
var _hoisted_35 = { class: "time" };
var _hoisted_36 = { class: "line-text" };
var __ceru_component = /* @__PURE__ */ _defineComponent({
  __name: "Picker",
  setup(__props) {
    const view = useView();
    const state = useViewState();
    const search = useAction("lyric.search");
    const more = useAction("lyric.more");
    const apply = useAction("lyric.apply");
    const restore = useAction("lyric.original");
    const auto = useAction("lyric.auto");
    const preview = useAction("lyric.preview");
    const sync = useAction("lyric.sync");
    const cancel = useAction("lyric.cancel");
    const openSettings = useAction("lyric.settings.open");
    const pickerEl = ref(null);
    const scrollEl = ref(null);
    const keyword = ref("");
    const busyKey = ref("");
    const cancelling = ref(false);
    const settingsBusy = ref(false);
    const localError = ref("");
    const expandedKeys = ref([]);
    const track = computed(() => state.value.track ?? null);
    const candidates = computed(() => (state.value.candidates ?? []).filter((item) => item.lyricType !== "plain"));
    const sourceKind = computed(() => state.value.sourceKind ?? "original");
    const autoFill = computed(() => state.value.autoFill !== false);
    const plainFiltered = computed(() => Number(state.value.plainFiltered ?? state.value.plainFilteredCount ?? 0));
    const searching = computed(() => state.value.searching === true);
    const moreLoading = computed(() => state.value.moreLoading === true);
    const message = computed(() => state.value.message || "");
    const error = computed(() => localError.value || state.value.error || "");
    const hint = computed(() => {
      if (state.value.hookReady === false) return "\u6B4C\u8BCD\u6743\u9650\u672A\u5F00\u542F\uFF0C\u81EA\u52A8\u8865\u8BCD\u6682\u4E0D\u751F\u6548\uFF0C\u53EF\u5728\u63D2\u4EF6\u8BBE\u7F6E\u4E2D\u5141\u8BB8\u201C\u8BFB\u53D6\u548C\u5904\u7406\u5F53\u524D\u6B4C\u66F2\u7684\u6B4C\u8BCD\u201D\u3002";
      return "";
    });
    const cancelable = computed(() => {
      if (state.value.cancelable === true) return true;
      return searching.value || moreLoading.value || candidates.value.some((item) => item.loading) || !!busyKey.value;
    });
    const activeLabel = computed(() => {
      if (state.value.activeLabel) return state.value.activeLabel;
      if (searching.value) return "\u6B63\u5728\u641C\u7D22\u6B4C\u8BCD\u2026";
      if (moreLoading.value) return "\u6B63\u5728\u6362\u4E00\u6279\u2026";
      if (candidates.value.some((item) => item.loading)) return "\u6B63\u5728\u8BFB\u53D6\u6B4C\u8BCD\u2026";
      if (busyKey.value) return "\u6B63\u5728\u5E94\u7528\u6B4C\u8BCD\u2026";
      return "";
    });
    const sourcesText = computed(() => {
      const list = state.value.enabledSources ?? [];
      return list.length ? list.join("\u3001") : "\u7F51\u6613\u4E91\u3001QQ \u97F3\u4E50\u3001\u9177\u72D7\u3001\u54AA\u5495";
    });
    watch(
      () => track.value,
      () => {
        keyword.value = defaultKeyword();
        expandedKeys.value = [];
      }
    );
    function defaultKeyword() {
      const item = track.value;
      if (!item) return "";
      return [item.title, (item.artists ?? [])[0] ?? ""].filter(Boolean).join(" ");
    }
    async function run(task) {
      localError.value = "";
      try {
        await task();
      } catch (reason) {
        localError.value = reason instanceof Error ? reason.message : String(reason);
      }
    }
    async function doSearch() {
      expandedKeys.value = [];
      if (scrollEl.value) scrollEl.value.scrollTop = 0;
      await run(() => search({ query: keyword.value.trim() }));
    }
    async function doMore() {
      await run(() => more({ query: keyword.value.trim() }));
    }
    async function useCandidate(key) {
      if (busyKey.value) return;
      busyKey.value = key;
      await run(async () => {
        await apply({ key });
      });
      busyKey.value = "";
    }
    async function loadPreview(key) {
      await run(() => preview({ key }));
    }
    function isExpanded(key) {
      return expandedKeys.value.includes(key);
    }
    async function toggleExpand(item) {
      if (isExpanded(item.key)) {
        expandedKeys.value = expandedKeys.value.filter((k) => k !== item.key);
        return;
      }
      expandedKeys.value = [...expandedKeys.value, item.key];
      if (item.preview.length < 10) await loadPreview(item.key);
    }
    async function useOriginal() {
      await run(async () => {
        await restore();
      });
    }
    async function toggleAuto() {
      await run(async () => {
        await auto({ enabled: !autoFill.value });
      });
    }
    async function doCancel() {
      if (cancelling.value) return;
      cancelling.value = true;
      await run(async () => {
        await cancel({ scope: "picker" });
      });
      busyKey.value = "";
      cancelling.value = false;
    }
    async function doOpenSettings() {
      if (settingsBusy.value) return;
      settingsBusy.value = true;
      try {
        await openSettings({});
      } catch (reason) {
        localError.value = reason instanceof Error ? reason.message : String(reason);
      } finally {
        settingsBusy.value = false;
      }
    }
    function fixHeightChain() {
      const host = view.root?.host;
      if (host) {
        host.style.boxSizing = "border-box";
        host.style.height = "100%";
        host.style.minHeight = "0";
        host.style.overflow = "hidden";
      }
      let node = pickerEl.value?.parentNode ?? null;
      while (node && node !== view.root && node.nodeType === 1) {
        const el = node;
        el.style.boxSizing = "border-box";
        el.style.height = "100%";
        el.style.minHeight = "0";
        el.style.overflow = "hidden";
        node = el.parentNode;
      }
    }
    onMounted(() => {
      fixHeightChain();
      void nextTick(fixHeightChain);
      keyword.value = defaultKeyword();
      void run(async () => {
        await sync();
        if (!candidates.value.length && track.value) await search({ query: keyword.value.trim() });
      });
    });
    return (_ctx, _cache) => {
      return _openBlock(), _createElementBlock(
        "div",
        {
          ref_key: "pickerEl",
          ref: pickerEl,
          class: "picker"
        },
        [
          _createElementVNode("header", _hoisted_1, [
            _createElementVNode(
              "p",
              _hoisted_2,
              _toDisplayString(track.value ? track.value.title : "\u5F53\u524D\u6CA1\u6709\u6B63\u5728\u64AD\u653E\u7684\u6B4C\u66F2"),
              1
              /* TEXT */
            ),
            track.value && track.value.artists && track.value.artists.length ? (_openBlock(), _createElementBlock(
              "p",
              _hoisted_3,
              _toDisplayString(track.value.artists.join(" / ")),
              1
              /* TEXT */
            )) : _createCommentVNode("v-if", true)
          ]),
          _createElementVNode("div", _hoisted_4, [
            _createElementVNode(
              "span",
              {
                class: _normalizeClass(["tag", sourceKind.value])
              },
              "\u5F53\u524D\uFF1A" + _toDisplayString(_unref(state).sourceLabel || "\u539F\u6B4C\u8BCD"),
              3
              /* TEXT, CLASS */
            ),
            sourceKind.value !== "original" ? (_openBlock(), _createElementBlock("button", {
              key: 0,
              class: "ghost small",
              type: "button",
              onClick: useOriginal
            }, "\u5207\u56DE\u539F\u6B4C\u8BCD")) : _createCommentVNode("v-if", true),
            _createElementVNode("div", _hoisted_5, [
              _cache[2] || (_cache[2] = _createElementVNode(
                "span",
                { class: "plain-note" },
                "\u4EC5\u5C55\u793A\u9010\u884C\u6B4C\u8BCD",
                -1
                /* CACHED */
              )),
              _createElementVNode("label", _hoisted_6, [
                _createElementVNode("input", {
                  type: "checkbox",
                  checked: autoFill.value,
                  onChange: toggleAuto
                }, null, 40, _hoisted_7),
                _cache[1] || (_cache[1] = _createElementVNode(
                  "span",
                  null,
                  "\u7F3A\u8BCD\u65F6\u81EA\u52A8\u8865\u5168",
                  -1
                  /* CACHED */
                ))
              ]),
              _createElementVNode("button", {
                class: "ghost small",
                type: "button",
                disabled: settingsBusy.value,
                onClick: doOpenSettings
              }, "\u8BBE\u7F6E", 8, _hoisted_8)
            ])
          ]),
          cancelable.value ? (_openBlock(), _createElementBlock("div", _hoisted_9, [
            _cache[3] || (_cache[3] = _createElementVNode(
              "span",
              {
                class: "spinner",
                "aria-hidden": "true"
              },
              null,
              -1
              /* CACHED */
            )),
            _createElementVNode(
              "span",
              _hoisted_10,
              _toDisplayString(activeLabel.value || "\u6B63\u5728\u5904\u7406\u2026"),
              1
              /* TEXT */
            ),
            _createElementVNode("button", {
              class: "ghost small",
              type: "button",
              disabled: cancelling.value,
              onClick: doCancel
            }, _toDisplayString(cancelling.value ? "\u53D6\u6D88\u4E2D\u2026" : "\u53D6\u6D88"), 9, _hoisted_11)
          ])) : _createCommentVNode("v-if", true),
          _createElementVNode("div", _hoisted_12, [
            _withDirectives(_createElementVNode(
              "input",
              {
                "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => keyword.value = $event),
                class: "input",
                type: "search",
                placeholder: "\u6B4C\u540D \u6B4C\u624B\uFF0C\u53EF\u81EA\u884C\u4FEE\u6539\u540E\u641C\u7D22",
                onKeyup: _withKeys(doSearch, ["enter"])
              },
              null,
              544
              /* NEED_HYDRATION, NEED_PATCH */
            ), [
              [_vModelText, keyword.value]
            ]),
            _createElementVNode("button", {
              class: "primary",
              type: "button",
              disabled: searching.value,
              onClick: doSearch
            }, _toDisplayString(searching.value ? "\u641C\u7D22\u4E2D\u2026" : "\u641C\u7D22\u6B4C\u8BCD"), 9, _hoisted_13),
            _createElementVNode("button", {
              class: "ghost",
              type: "button",
              disabled: moreLoading.value,
              onClick: doMore
            }, _toDisplayString(moreLoading.value ? "\u52A0\u8F7D\u4E2D\u2026" : "\u6362\u4E00\u6279"), 9, _hoisted_14)
          ]),
          _createElementVNode(
            "div",
            {
              ref_key: "scrollEl",
              ref: scrollEl,
              class: "scroll",
              tabindex: "0"
            },
            [
              error.value ? (_openBlock(), _createElementBlock(
                "p",
                _hoisted_15,
                _toDisplayString(error.value),
                1
                /* TEXT */
              )) : message.value ? (_openBlock(), _createElementBlock(
                "p",
                _hoisted_16,
                _toDisplayString(message.value),
                1
                /* TEXT */
              )) : _createCommentVNode("v-if", true),
              plainFiltered.value > 0 ? (_openBlock(), _createElementBlock(
                "p",
                _hoisted_17,
                "\u5DF2\u81EA\u52A8\u53BB\u9664 " + _toDisplayString(plainFiltered.value) + " \u4E2A\u65E0\u65F6\u95F4\u6233\u7684\u7EAF\u6587\u672C\u7248\u672C",
                1
                /* TEXT */
              )) : _createCommentVNode("v-if", true),
              hint.value ? (_openBlock(), _createElementBlock(
                "p",
                _hoisted_18,
                _toDisplayString(hint.value),
                1
                /* TEXT */
              )) : _createCommentVNode("v-if", true),
              searching.value && !candidates.value.length ? (_openBlock(), _createElementBlock(
                "p",
                _hoisted_19,
                "\u6B63\u5728\u4ECE" + _toDisplayString(sourcesText.value) + "\u68C0\u7D22\u9010\u884C\u6B4C\u8BCD\u2026",
                1
                /* TEXT */
              )) : !candidates.value.length ? (_openBlock(), _createElementBlock(
                "p",
                _hoisted_20,
                " \u6682\u65E0\u9010\u884C\u6B4C\u8BCD\u5019\u9009" + _toDisplayString(plainFiltered.value > 0 ? "\uFF08\u7EAF\u6587\u672C\u7248\u672C\u5DF2\u81EA\u52A8\u53BB\u9664\uFF09" : "") + "\u3002\u70B9\u300C\u641C\u7D22\u6B4C\u8BCD\u300D\u68C0\u7D22" + _toDisplayString(sourcesText.value) + "\uFF0C\u6216\u70B9\u300C\u6362\u4E00\u6279\u300D\u67E5\u770B\u66F4\u591A\u5019\u9009\u3002 ",
                1
                /* TEXT */
              )) : _createCommentVNode("v-if", true),
              (_openBlock(true), _createElementBlock(
                _Fragment,
                null,
                _renderList(candidates.value, (item) => {
                  return _openBlock(), _createElementBlock(
                    "article",
                    {
                      key: item.key,
                      class: _normalizeClass(["card", { active: item.using }])
                    },
                    [
                      _createElementVNode("div", _hoisted_21, [
                        _createElementVNode("div", _hoisted_22, [
                          _createElementVNode("strong", {
                            class: "name",
                            title: item.title
                          }, _toDisplayString(item.title), 9, _hoisted_23),
                          _createElementVNode(
                            "span",
                            _hoisted_24,
                            _toDisplayString(item.sourceLabel),
                            1
                            /* TEXT */
                          ),
                          item.lyricType === "synced" || item.synced ? (_openBlock(), _createElementBlock("span", _hoisted_25, "\u9010\u884C")) : (_openBlock(), _createElementBlock(
                            "span",
                            _hoisted_26,
                            _toDisplayString(item.loading ? "\u8BFB\u53D6\u4E2D\u2026" : "\u5F85\u9884\u89C8"),
                            1
                            /* TEXT */
                          )),
                          item.using ? (_openBlock(), _createElementBlock("span", _hoisted_27, "\u6B63\u5728\u4F7F\u7528")) : _createCommentVNode("v-if", true)
                        ]),
                        _createElementVNode("button", {
                          class: "primary small action-btn",
                          type: "button",
                          disabled: !!busyKey.value,
                          onClick: ($event) => useCandidate(item.key)
                        }, _toDisplayString(item.using ? "\u91CD\u65B0\u5E94\u7528" : busyKey.value === item.key ? "\u5207\u6362\u4E2D\u2026" : "\u4F7F\u7528\u6B64\u6B4C\u8BCD"), 9, _hoisted_28)
                      ]),
                      _createElementVNode("div", _hoisted_29, [
                        _createElementVNode("p", _hoisted_30, [
                          _createTextVNode(
                            _toDisplayString(item.artist || "\u672A\u77E5\u6B4C\u624B") + " ",
                            1
                            /* TEXT */
                          ),
                          item.album ? (_openBlock(), _createElementBlock(
                            "span",
                            _hoisted_31,
                            " \xB7 " + _toDisplayString(item.album),
                            1
                            /* TEXT */
                          )) : _createCommentVNode("v-if", true),
                          item.duration ? (_openBlock(), _createElementBlock(
                            "span",
                            _hoisted_32,
                            " \xB7 " + _toDisplayString(item.duration),
                            1
                            /* TEXT */
                          )) : _createCommentVNode("v-if", true)
                        ]),
                        item.preview.length ? (_openBlock(), _createElementBlock("button", {
                          key: 0,
                          class: "text-btn",
                          type: "button",
                          onClick: ($event) => toggleExpand(item)
                        }, _toDisplayString(isExpanded(item.key) ? "\u6536\u8D77" : item.preview.length > 3 ? "\u5C55\u5F00 " + item.preview.length + " \u884C" : "\u9884\u89C8 " + item.preview.length + " \u884C"), 9, _hoisted_33)) : (_openBlock(), _createElementBlock("button", {
                          key: 1,
                          class: "text-btn",
                          type: "button",
                          disabled: item.loading,
                          onClick: ($event) => loadPreview(item.key)
                        }, _toDisplayString(item.loading ? "\u8BFB\u53D6\u4E2D\u2026" : "\u52A0\u8F7D\u9884\u89C8"), 9, _hoisted_34))
                      ]),
                      item.preview.length ? (_openBlock(), _createElementBlock(
                        "ol",
                        {
                          key: 0,
                          class: _normalizeClass(["preview", { expanded: isExpanded(item.key) }])
                        },
                        [
                          (_openBlock(true), _createElementBlock(
                            _Fragment,
                            null,
                            _renderList(isExpanded(item.key) ? item.preview : item.preview.slice(0, 3), (line, index) => {
                              return _openBlock(), _createElementBlock("li", {
                                key: index,
                                class: "preview-line"
                              }, [
                                _createElementVNode(
                                  "span",
                                  _hoisted_35,
                                  _toDisplayString(line.time || "--:--"),
                                  1
                                  /* TEXT */
                                ),
                                _createElementVNode(
                                  "span",
                                  _hoisted_36,
                                  _toDisplayString(line.text),
                                  1
                                  /* TEXT */
                                )
                              ]);
                            }),
                            128
                            /* KEYED_FRAGMENT */
                          ))
                        ],
                        2
                        /* CLASS */
                      )) : _createCommentVNode("v-if", true)
                    ],
                    2
                    /* CLASS */
                  );
                }),
                128
                /* KEYED_FRAGMENT */
              ))
            ],
            512
            /* NEED_PATCH */
          )
        ],
        512
        /* NEED_PATCH */
      );
    };
  }
});
__ceru_component.__scopeId = "data-v-1e7dae481b92";
var Picker_default = __ceru_component;
return function(bridge){const style=bridge.root.ownerDocument.createElement("style");style.textContent="/* <stdin> */\n.picker[data-v-1e7dae481b92] {\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n  padding: 12px 14px 12px;\n  box-sizing: border-box;\n  height: 100%;\n  min-height: 0;\n  max-height: 100%;\n  overflow: hidden;\n  color: var(--td-text-color-primary, #1f1f1f);\n  background: var(--td-bg-color-container, #fff);\n  font-size: 14px;\n}\n.summary[data-v-1e7dae481b92] {\n  flex: 0 0 auto;\n}\n.summary .title[data-v-1e7dae481b92] {\n  margin: 0;\n  font-size: 15px;\n  font-weight: 600;\n  line-height: 1.4;\n}\n.summary .sub[data-v-1e7dae481b92] {\n  margin: 1px 0 0;\n  font-size: 12px;\n  line-height: 1.4;\n  color: var(--td-text-color-secondary, #666);\n}\n.bar[data-v-1e7dae481b92] {\n  flex: 0 0 auto;\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 8px;\n  padding: 6px 10px;\n  border-radius: 9px;\n  background: var(--td-bg-color-secondarycontainer, #f5f5f5);\n}\n.bar-right[data-v-1e7dae481b92] {\n  margin-left: auto;\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 10px;\n}\n.plain-note[data-v-1e7dae481b92] {\n  font-size: 12px;\n  color: var(--td-text-color-secondary, #777);\n}\n.tag[data-v-1e7dae481b92] {\n  padding: 2px 8px;\n  border-radius: 999px;\n  font-size: 12px;\n  background: var(--td-bg-color-container, #fff);\n  color: var(--td-text-color-secondary, #666);\n}\n.tag.manual[data-v-1e7dae481b92] {\n  color: var(--td-brand-color, #0052d9);\n  background: var(--td-brand-color-light, #e3f0ff);\n}\n.tag.auto[data-v-1e7dae481b92] {\n  color: #0f7b46;\n  background: rgba(15, 123, 70, 0.12);\n}\n.switch[data-v-1e7dae481b92] {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  font-size: 12px;\n  color: var(--td-text-color-secondary, #666);\n  cursor: pointer;\n}\n.activity[data-v-1e7dae481b92] {\n  flex: 0 0 auto;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 5px 10px;\n  border-radius: 8px;\n  font-size: 12px;\n  color: var(--td-brand-color, #0052d9);\n  background: var(--td-brand-color-light, #e3f0ff);\n}\n.activity-text[data-v-1e7dae481b92] {\n  flex: 1;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.spinner[data-v-1e7dae481b92] {\n  flex: 0 0 auto;\n  width: 11px;\n  height: 11px;\n  border: 2px solid currentColor;\n  border-right-color: transparent;\n  border-radius: 50%;\n  animation: lyric-spin-1e7dae481b92 0.8s linear infinite;\n}\n@keyframes lyric-spin-1e7dae481b92 {\n  to {\n    transform: rotate(360deg);\n  }\n}\n.search[data-v-1e7dae481b92] {\n  flex: 0 0 auto;\n  display: flex;\n  gap: 8px;\n}\n.input[data-v-1e7dae481b92] {\n  flex: 1;\n  min-width: 0;\n  padding: 7px 10px;\n  border: 1px solid var(--td-component-border, #dcdcdc);\n  border-radius: 8px;\n  font-size: 13px;\n  color: inherit;\n  background: var(--td-bg-color-container, #fff);\n  outline: none;\n}\n.input[data-v-1e7dae481b92]:focus {\n  border-color: var(--td-brand-color, #0052d9);\n}\nbutton[data-v-1e7dae481b92] {\n  border: none;\n  border-radius: 8px;\n  cursor: pointer;\n  font-size: 13px;\n  transition: opacity 0.2s ease, background-color 0.2s ease;\n}\nbutton[data-v-1e7dae481b92]:disabled {\n  opacity: 0.6;\n  cursor: default;\n}\n.primary[data-v-1e7dae481b92] {\n  padding: 7px 14px;\n  color: #fff;\n  background: var(--td-brand-color, #0052d9);\n}\n.ghost[data-v-1e7dae481b92] {\n  padding: 7px 12px;\n  color: var(--td-text-color-secondary, #666);\n  background: var(--td-bg-color-secondarycontainer, #f0f0f0);\n}\n.small[data-v-1e7dae481b92] {\n  padding: 4px 10px;\n  font-size: 12px;\n  white-space: nowrap;\n}\n.action-btn[data-v-1e7dae481b92] {\n  flex: 0 0 auto;\n  align-self: center;\n}\n.scroll[data-v-1e7dae481b92] {\n  flex: 1 1 0;\n  min-height: 0;\n  overflow-x: hidden;\n  overflow-y: auto;\n  overscroll-behavior: contain;\n  overflow-anchor: none;\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  padding-right: 4px;\n  scrollbar-width: thin;\n  scrollbar-color: rgba(127, 127, 127, 0.45) transparent;\n  outline: none;\n}\n.scroll[data-v-1e7dae481b92]::-webkit-scrollbar {\n  width: 6px;\n}\n.scroll[data-v-1e7dae481b92]::-webkit-scrollbar-track {\n  background: transparent;\n}\n.scroll[data-v-1e7dae481b92]::-webkit-scrollbar-thumb {\n  background: rgba(127, 127, 127, 0.4);\n  border-radius: 3px;\n}\n.notice[data-v-1e7dae481b92] {\n  margin: 0;\n  padding: 6px 10px;\n  border-radius: 8px;\n  font-size: 12px;\n  line-height: 1.5;\n  color: var(--td-text-color-secondary, #666);\n  background: var(--td-bg-color-secondarycontainer, #f5f5f5);\n}\n.notice.muted[data-v-1e7dae481b92] {\n  background: transparent;\n  color: var(--td-text-color-placeholder, #999);\n  padding: 0 2px;\n}\n.notice.error[data-v-1e7dae481b92] {\n  color: #b3261e;\n  background: rgba(179, 38, 30, 0.1);\n}\n.notice.warn[data-v-1e7dae481b92] {\n  color: #8a5a00;\n  background: rgba(214, 147, 0, 0.12);\n}\n.empty[data-v-1e7dae481b92] {\n  margin: 0;\n  padding: 18px 6px;\n  text-align: center;\n  color: var(--td-text-color-placeholder, #999);\n  font-size: 12px;\n  line-height: 1.6;\n}\n.card[data-v-1e7dae481b92] {\n  flex: 0 0 auto;\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  padding: 9px 12px 8px;\n  border: 1px solid var(--td-component-border, #e6e6e6);\n  border-radius: 10px;\n  background: var(--td-bg-color-container, #fff);\n}\n.card.active[data-v-1e7dae481b92] {\n  border-color: var(--td-brand-color, #0052d9);\n  box-shadow: 0 0 0 1px var(--td-brand-color, #0052d9) inset;\n}\n.card-head[data-v-1e7dae481b92] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n}\n.card-title[data-v-1e7dae481b92] {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 6px;\n  min-width: 0;\n}\n.name[data-v-1e7dae481b92] {\n  font-size: 13px;\n  line-height: 1.4;\n  word-break: break-word;\n}\n.badge[data-v-1e7dae481b92] {\n  padding: 1px 6px;\n  border-radius: 999px;\n  font-size: 11px;\n  line-height: 1.4;\n  white-space: nowrap;\n  color: var(--td-text-color-secondary, #666);\n  background: var(--td-bg-color-secondarycontainer, #f0f0f0);\n}\n.badge.ok[data-v-1e7dae481b92] {\n  color: #0f7b46;\n  background: rgba(15, 123, 70, 0.12);\n}\n.badge.pending[data-v-1e7dae481b92] {\n  color: #666;\n  background: rgba(127, 127, 127, 0.12);\n}\n.badge.using[data-v-1e7dae481b92] {\n  color: #fff;\n  background: var(--td-brand-color, #0052d9);\n}\n.card-sub[data-v-1e7dae481b92] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n}\n.card-meta[data-v-1e7dae481b92] {\n  margin: 0;\n  font-size: 12px;\n  line-height: 1.45;\n  color: var(--td-text-color-secondary, #666);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  min-width: 0;\n}\n.text-btn[data-v-1e7dae481b92] {\n  flex: 0 0 auto;\n  padding: 0 4px;\n  font-size: 12px;\n  color: var(--td-brand-color, #0052d9);\n  background: transparent;\n}\n.text-btn[data-v-1e7dae481b92]:hover {\n  text-decoration: underline;\n}\n.preview[data-v-1e7dae481b92] {\n  margin: 2px 0 0;\n  padding: 5px 8px;\n  list-style: none;\n  border-radius: 6px;\n  background: var(--td-bg-color-secondarycontainer, #f7f8fa);\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  font-size: 12px;\n}\n.preview.expanded[data-v-1e7dae481b92] {\n  max-height: 210px;\n  overflow-y: auto;\n  scrollbar-width: thin;\n}\n.preview-line[data-v-1e7dae481b92] {\n  display: flex;\n  align-items: baseline;\n  gap: 8px;\n  line-height: 1.5;\n  white-space: nowrap;\n}\n.preview .time[data-v-1e7dae481b92] {\n  flex: 0 0 34px;\n  color: var(--td-text-color-placeholder, #999);\n  font-family:\n    Consolas,\n    Monaco,\n    monospace;\n  font-size: 11px;\n  font-variant-numeric: tabular-nums;\n}\n.preview .line-text[data-v-1e7dae481b92] {\n  flex: 1;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  color: var(--td-text-color-primary, #333);\n}\n";bridge.root.append(style);bridge.onDispose(()=>style.remove());return __ceruDeps.sdk.mountComponent(Picker_default,bridge);};};

// Visible plugin surface: settings
const ViewSettingsSurface = /* @ceru-self-contained */ function ViewSettingsSurface(__ceruDeps){
const _defineComponent = __ceruDeps.vue["defineComponent"];
const _createElementVNode = __ceruDeps.vue["createElementVNode"];
const _openBlock = __ceruDeps.vue["openBlock"];
const _createElementBlock = __ceruDeps.vue["createElementBlock"];
const _toDisplayString = __ceruDeps.vue["toDisplayString"];
const _createCommentVNode = __ceruDeps.vue["createCommentVNode"];
const _unref = __ceruDeps.vue["unref"];
const _renderList = __ceruDeps.vue["renderList"];
const _Fragment = __ceruDeps.vue["Fragment"];
const _normalizeClass = __ceruDeps.vue["normalizeClass"];
const _vModelText = __ceruDeps.vue["vModelText"];
const _withDirectives = __ceruDeps.vue["withDirectives"];
const _vModelCheckbox = __ceruDeps.vue["vModelCheckbox"];
const computed = __ceruDeps.vue["computed"];
const onMounted = __ceruDeps.vue["onMounted"];
const reactive = __ceruDeps.vue["reactive"];
const ref = __ceruDeps.vue["ref"];
const useAction = __ceruDeps.sdk["useAction"];
var _hoisted_1 = { class: "settings-page" };
var _hoisted_2 = { class: "head" };
var _hoisted_3 = ["disabled"];
var _hoisted_4 = { class: "body" };
var _hoisted_5 = {
  key: 0,
  class: "notice"
};
var _hoisted_6 = {
  key: 0,
  class: "notice error",
  role: "alert"
};
var _hoisted_7 = {
  key: 1,
  class: "notice ok",
  role: "status"
};
var _hoisted_8 = { class: "section" };
var _hoisted_9 = { class: "section-head" };
var _hoisted_10 = { class: "count" };
var _hoisted_11 = { class: "source-grid" };
var _hoisted_12 = ["checked", "onChange"];
var _hoisted_13 = { class: "source-name" };
var _hoisted_14 = { class: "source-state" };
var _hoisted_15 = { class: "section" };
var _hoisted_16 = { class: "desc" };
var _hoisted_17 = { class: "timeout-row" };
var _hoisted_18 = ["min", "max"];
var _hoisted_19 = { class: "presets" };
var _hoisted_20 = ["onClick"];
var _hoisted_21 = {
  key: 0,
  class: "field-error"
};
var _hoisted_22 = {
  key: 1,
  class: "field-hint"
};
var _hoisted_23 = { class: "section" };
var _hoisted_24 = { class: "switch-row" };
var _hoisted_25 = {
  key: 0,
  class: "footer"
};
var _hoisted_26 = { class: "buttons" };
var _hoisted_27 = ["disabled"];
var _hoisted_28 = ["disabled"];
var __ceru_component = /* @__PURE__ */ _defineComponent({
  __name: "SettingsPage",
  setup(__props) {
    const DEFAULT_SOURCES = [
      { id: "netease", label: "\u7F51\u6613\u4E91\u97F3\u4E50" },
      { id: "qq", label: "QQ \u97F3\u4E50" },
      { id: "kugou", label: "\u9177\u72D7\u97F3\u4E50" },
      { id: "migu", label: "\u54AA\u5495\u97F3\u4E50" }
    ];
    const PRESETS = [3e3, 5e3, 6500, 1e4, 15e3];
    const getSettings = useAction("lyric.settings.get");
    const saveSettings = useAction("lyric.settings.save");
    const resetSettings = useAction("lyric.settings.reset");
    const backToPicker = useAction("lyric.settings.back");
    const loading = ref(true);
    const saving = ref(false);
    const resetting = ref(false);
    const leaving = ref(false);
    const error = ref("");
    const notice = ref("");
    const limits = reactive({ min: 1e3, max: 2e4, default: 6500 });
    const sourceDefs = ref(DEFAULT_SOURCES.map((item) => ({ ...item })));
    const form = reactive({
      autoFill: true,
      sources: { netease: true, qq: true, kugou: true, migu: true },
      timeoutMs: 6500
    });
    const timeoutInput = ref("6500");
    let baseline = "";
    function serialize() {
      const sources = {};
      for (const item of sourceDefs.value) sources[item.id] = !!form.sources[item.id];
      const timeout = parseTimeout(timeoutInput.value);
      return JSON.stringify({
        autoFill: !!form.autoFill,
        sources,
        timeoutMs: timeout === null ? "invalid:" + String(timeoutInput.value) : timeout
      });
    }
    function parseTimeout(value) {
      const text = String(value ?? "").trim();
      if (!/^\d+$/.test(text)) return null;
      const num = Number(text);
      if (!Number.isInteger(num) || num < limits.min || num > limits.max) return null;
      return num;
    }
    const timeoutValue = computed(() => parseTimeout(timeoutInput.value));
    const timeoutError = computed(() => {
      if (timeoutValue.value !== null) return "";
      return "\u8D85\u65F6\u65F6\u95F4\u9700\u4E3A " + limits.min + "\u2013" + limits.max + " \u6BEB\u79D2\u4E4B\u95F4\u7684\u6574\u6570";
    });
    const enabledCount = computed(() => sourceDefs.value.filter((item) => form.sources[item.id]).length);
    const hasChanges = computed(() => baseline !== "" && serialize() !== baseline);
    const canSave = computed(() => !saving.value && !resetting.value && hasChanges.value && enabledCount.value > 0 && timeoutValue.value !== null);
    function messageOf(reason) {
      return reason instanceof Error ? reason.message : String(reason);
    }
    function applyResult(result) {
      if (!result) return;
      if (Array.isArray(result.sources) && result.sources.length) {
        const merged = sourceDefs.value.map((item) => {
          const found = result.sources?.find((entry) => entry.id === item.id);
          return { id: item.id, label: found?.label || item.label };
        });
        for (const item of result.sources) {
          if (item?.id && !merged.some((entry) => entry.id === item.id)) merged.push({ id: item.id, label: item.label || item.id });
        }
        sourceDefs.value = merged;
      }
      if (result.limits) {
        const min = Number(result.limits.min);
        const max = Number(result.limits.max);
        const def = Number(result.limits.default);
        if (Number.isFinite(min) && min > 0) limits.min = min;
        if (Number.isFinite(max) && max > 0) limits.max = max;
        if (Number.isFinite(def) && def > 0) limits.default = def;
      }
      const next = result.settings;
      if (next) {
        form.autoFill = next.autoFill !== false;
        const nextSources = next.sources ?? {};
        for (const item of sourceDefs.value) form.sources[item.id] = nextSources[item.id] !== false;
        const timeout = Number(next.timeoutMs);
        if (Number.isFinite(timeout)) {
          form.timeoutMs = timeout;
          timeoutInput.value = String(timeout);
        }
      }
      baseline = serialize();
    }
    async function load() {
      loading.value = true;
      error.value = "";
      notice.value = "";
      try {
        const result = await getSettings({});
        if (result?.ok === false) {
          error.value = result.error || "\u8BFB\u53D6\u8BBE\u7F6E\u5931\u8D25";
        } else {
          applyResult(result);
        }
      } catch (reason) {
        error.value = "\u8BFB\u53D6\u8BBE\u7F6E\u5931\u8D25\uFF1A" + messageOf(reason);
      } finally {
        loading.value = false;
      }
    }
    function onToggleSource(id, event) {
      const input = event.target;
      const currently = !!form.sources[id];
      if (currently && enabledCount.value <= 1) {
        input.checked = true;
        error.value = "\u81F3\u5C11\u4FDD\u7559\u4E00\u4E2A\u5DF2\u542F\u7528\u7684\u6B4C\u8BCD\u6765\u6E90";
        return;
      }
      form.sources[id] = input.checked;
      error.value = "";
      notice.value = "";
    }
    function setPreset(ms) {
      timeoutInput.value = String(ms);
      error.value = "";
      notice.value = "";
    }
    function onTimeoutInput() {
      error.value = "";
      notice.value = "";
    }
    async function save() {
      if (!canSave.value || timeoutValue.value === null) return;
      saving.value = true;
      error.value = "";
      notice.value = "";
      try {
        const sources = {};
        for (const item of sourceDefs.value) sources[item.id] = !!form.sources[item.id];
        const result = await saveSettings({
          autoFill: !!form.autoFill,
          sources,
          timeoutMs: timeoutValue.value
        });
        if (result?.ok === false) {
          error.value = result.error || "\u8BBE\u7F6E\u4FDD\u5B58\u5931\u8D25";
          return;
        }
        applyResult(result);
        notice.value = "\u8BBE\u7F6E\u5DF2\u4FDD\u5B58";
      } catch (reason) {
        error.value = "\u8BBE\u7F6E\u4FDD\u5B58\u5931\u8D25\uFF1A" + messageOf(reason);
      } finally {
        saving.value = false;
      }
    }
    async function goBack() {
      if (leaving.value || saving.value || resetting.value) return;
      leaving.value = true;
      error.value = "";
      try {
        await backToPicker({});
      } catch (reason) {
        error.value = "\u8FD4\u56DE\u6B4C\u8BCD\u9009\u62E9\u5931\u8D25\uFF1A" + messageOf(reason);
        leaving.value = false;
      }
    }
    async function reset() {
      if (saving.value || resetting.value) return;
      resetting.value = true;
      error.value = "";
      notice.value = "";
      try {
        const result = await resetSettings({});
        if (result?.ok === false) {
          error.value = result.error || "\u6062\u590D\u9ED8\u8BA4\u8BBE\u7F6E\u5931\u8D25";
          return;
        }
        applyResult(result);
        notice.value = "\u5DF2\u6062\u590D\u9ED8\u8BA4\u8BBE\u7F6E";
      } catch (reason) {
        error.value = "\u6062\u590D\u9ED8\u8BA4\u8BBE\u7F6E\u5931\u8D25\uFF1A" + messageOf(reason);
      } finally {
        resetting.value = false;
      }
    }
    onMounted(() => {
      void load();
    });
    return (_ctx, _cache) => {
      return _openBlock(), _createElementBlock("div", _hoisted_1, [
        _createElementVNode("header", _hoisted_2, [
          _createElementVNode("button", {
            class: "back-btn",
            type: "button",
            disabled: leaving.value || saving.value || resetting.value,
            onClick: goBack
          }, [
            _cache[2] || (_cache[2] = _createElementVNode(
              "svg",
              {
                class: "back-icon",
                viewBox: "0 0 16 16",
                width: "14",
                height: "14",
                "aria-hidden": "true"
              },
              [
                _createElementVNode("path", {
                  d: "M10 3 5 8l5 5",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "1.8",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                })
              ],
              -1
              /* CACHED */
            )),
            _createElementVNode(
              "span",
              null,
              _toDisplayString(leaving.value ? "\u8FD4\u56DE\u4E2D\u2026" : "\u8FD4\u56DE"),
              1
              /* TEXT */
            )
          ], 8, _hoisted_3),
          _cache[3] || (_cache[3] = _createElementVNode(
            "p",
            { class: "sub" },
            "\u7BA1\u7406\u6B4C\u8BCD\u6765\u6E90\u3001\u8D85\u65F6\u65F6\u95F4\u548C\u81EA\u52A8\u8865\u8BCD\u884C\u4E3A\uFF0C\u4FDD\u5B58\u540E\u7ACB\u5373\u751F\u6548\u3002",
            -1
            /* CACHED */
          ))
        ]),
        _createElementVNode("div", _hoisted_4, [
          loading.value ? (_openBlock(), _createElementBlock("p", _hoisted_5, "\u6B63\u5728\u8BFB\u53D6\u8BBE\u7F6E\u2026")) : (_openBlock(), _createElementBlock(
            _Fragment,
            { key: 1 },
            [
              error.value ? (_openBlock(), _createElementBlock("p", _hoisted_6, [
                _createElementVNode(
                  "span",
                  null,
                  _toDisplayString(error.value),
                  1
                  /* TEXT */
                ),
                _unref(baseline) === "" ? (_openBlock(), _createElementBlock("button", {
                  key: 0,
                  class: "link-btn",
                  type: "button",
                  onClick: load
                }, "\u91CD\u8BD5")) : _createCommentVNode("v-if", true)
              ])) : notice.value ? (_openBlock(), _createElementBlock(
                "p",
                _hoisted_7,
                _toDisplayString(notice.value),
                1
                /* TEXT */
              )) : _createCommentVNode("v-if", true),
              _createElementVNode("section", _hoisted_8, [
                _createElementVNode("div", _hoisted_9, [
                  _cache[4] || (_cache[4] = _createElementVNode(
                    "h3",
                    null,
                    "\u6B4C\u8BCD\u6765\u6E90",
                    -1
                    /* CACHED */
                  )),
                  _createElementVNode(
                    "span",
                    _hoisted_10,
                    "\u5DF2\u542F\u7528 " + _toDisplayString(enabledCount.value) + " / " + _toDisplayString(sourceDefs.value.length),
                    1
                    /* TEXT */
                  )
                ]),
                _cache[5] || (_cache[5] = _createElementVNode(
                  "p",
                  { class: "desc" },
                  "\u641C\u7D22\u548C\u81EA\u52A8\u8865\u8BCD\u53EA\u4F7F\u7528\u5DF2\u542F\u7528\u7684\u6765\u6E90\uFF0C\u81F3\u5C11\u4FDD\u7559\u4E00\u4E2A\u3002",
                  -1
                  /* CACHED */
                )),
                _createElementVNode("div", _hoisted_11, [
                  (_openBlock(true), _createElementBlock(
                    _Fragment,
                    null,
                    _renderList(sourceDefs.value, (item) => {
                      return _openBlock(), _createElementBlock(
                        "label",
                        {
                          key: item.id,
                          class: _normalizeClass(["source-card", { active: !!form.sources[item.id] }])
                        },
                        [
                          _createElementVNode("input", {
                            type: "checkbox",
                            checked: !!form.sources[item.id],
                            onChange: ($event) => onToggleSource(item.id, $event)
                          }, null, 40, _hoisted_12),
                          _createElementVNode(
                            "span",
                            _hoisted_13,
                            _toDisplayString(item.label),
                            1
                            /* TEXT */
                          ),
                          _createElementVNode(
                            "span",
                            _hoisted_14,
                            _toDisplayString(form.sources[item.id] ? "\u5DF2\u542F\u7528" : "\u5DF2\u5173\u95ED"),
                            1
                            /* TEXT */
                          )
                        ],
                        2
                        /* CLASS */
                      );
                    }),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ]),
              _createElementVNode("section", _hoisted_15, [
                _cache[7] || (_cache[7] = _createElementVNode(
                  "h3",
                  null,
                  "\u8BF7\u6C42\u8D85\u65F6",
                  -1
                  /* CACHED */
                )),
                _createElementVNode(
                  "p",
                  _hoisted_16,
                  "\u5355\u4E2A\u6765\u6E90\u6BCF\u6B21\u8BF7\u6C42\u7684\u6700\u957F\u7B49\u5F85\u65F6\u95F4\uFF0C\u8303\u56F4 " + _toDisplayString(limits.min) + "\u2013" + _toDisplayString(limits.max) + " \u6BEB\u79D2\uFF0C\u9ED8\u8BA4 " + _toDisplayString(limits.default) + " \u6BEB\u79D2\u3002",
                  1
                  /* TEXT */
                ),
                _createElementVNode("div", _hoisted_17, [
                  _withDirectives(_createElementVNode("input", {
                    "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => timeoutInput.value = $event),
                    class: "input number",
                    type: "number",
                    inputmode: "numeric",
                    min: limits.min,
                    max: limits.max,
                    step: "500",
                    onInput: onTimeoutInput
                  }, null, 40, _hoisted_18), [
                    [_vModelText, timeoutInput.value]
                  ]),
                  _cache[6] || (_cache[6] = _createElementVNode(
                    "span",
                    { class: "unit" },
                    "\u6BEB\u79D2",
                    -1
                    /* CACHED */
                  ))
                ]),
                _createElementVNode("div", _hoisted_19, [
                  (_openBlock(), _createElementBlock(
                    _Fragment,
                    null,
                    _renderList(PRESETS, (preset) => {
                      return _createElementVNode("button", {
                        key: preset,
                        type: "button",
                        class: _normalizeClass(["chip", { active: timeoutValue.value === preset }]),
                        onClick: ($event) => setPreset(preset)
                      }, _toDisplayString(preset) + " ms ", 11, _hoisted_20);
                    }),
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ]),
                timeoutError.value ? (_openBlock(), _createElementBlock(
                  "p",
                  _hoisted_21,
                  _toDisplayString(timeoutError.value),
                  1
                  /* TEXT */
                )) : (_openBlock(), _createElementBlock(
                  "p",
                  _hoisted_22,
                  "\u5F53\u524D\uFF1A" + _toDisplayString(timeoutValue.value) + " \u6BEB\u79D2",
                  1
                  /* TEXT */
                ))
              ]),
              _createElementVNode("section", _hoisted_23, [
                _cache[9] || (_cache[9] = _createElementVNode(
                  "h3",
                  null,
                  "\u81EA\u52A8\u8865\u8BCD",
                  -1
                  /* CACHED */
                )),
                _createElementVNode("label", _hoisted_24, [
                  _withDirectives(_createElementVNode(
                    "input",
                    {
                      "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => form.autoFill = $event),
                      type: "checkbox"
                    },
                    null,
                    512
                    /* NEED_PATCH */
                  ), [
                    [_vModelCheckbox, form.autoFill]
                  ]),
                  _cache[8] || (_cache[8] = _createElementVNode(
                    "span",
                    { class: "switch-text" },
                    [
                      _createElementVNode("strong", null, "\u7F3A\u8BCD\u65F6\u81EA\u52A8\u8865\u5168"),
                      _createElementVNode("small", null, "\u5F53\u524D\u6B4C\u66F2\u6CA1\u6709\u9010\u884C\u6B4C\u8BCD\u65F6\uFF0C\u6309\u5DF2\u542F\u7528\u6765\u6E90\u81EA\u52A8\u641C\u7D22\u5E76\u5E94\u7528\u6700\u4F73\u7ED3\u679C\u3002")
                    ],
                    -1
                    /* CACHED */
                  ))
                ]),
                _cache[10] || (_cache[10] = _createElementVNode(
                  "p",
                  { class: "desc small-note" },
                  "\u65E0\u65F6\u95F4\u6233\u7684\u7EAF\u6587\u672C\u6B4C\u8BCD\u7248\u672C\u59CB\u7EC8\u4F1A\u88AB\u8FC7\u6EE4\uFF0C\u907F\u514D\u51FA\u73B0\u4E0D\u80FD\u9010\u884C\u6EDA\u52A8\u7684\u7248\u672C\uFF08\u6B64\u9879\u56FA\u5B9A\u5F00\u542F\uFF09\u3002",
                  -1
                  /* CACHED */
                ))
              ])
            ],
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        !loading.value ? (_openBlock(), _createElementBlock("footer", _hoisted_25, [
          _createElementVNode(
            "span",
            {
              class: _normalizeClass(["dirty", { changed: hasChanges.value }])
            },
            _toDisplayString(hasChanges.value ? "\u6709\u672A\u4FDD\u5B58\u7684\u66F4\u6539" : "\u5F53\u524D\u8BBE\u7F6E\u5DF2\u4FDD\u5B58"),
            3
            /* TEXT, CLASS */
          ),
          _createElementVNode("div", _hoisted_26, [
            _createElementVNode("button", {
              class: "ghost",
              type: "button",
              disabled: saving.value || resetting.value,
              onClick: reset
            }, _toDisplayString(resetting.value ? "\u6062\u590D\u4E2D\u2026" : "\u6062\u590D\u9ED8\u8BA4"), 9, _hoisted_27),
            _createElementVNode("button", {
              class: "primary",
              type: "button",
              disabled: !canSave.value,
              onClick: save
            }, _toDisplayString(saving.value ? "\u4FDD\u5B58\u4E2D\u2026" : "\u4FDD\u5B58\u8BBE\u7F6E"), 9, _hoisted_28)
          ])
        ])) : _createCommentVNode("v-if", true)
      ]);
    };
  }
});
__ceru_component.__scopeId = "data-v-0a3d0e31de57";
var SettingsPage_default = __ceru_component;
return function(bridge){const style=bridge.root.ownerDocument.createElement("style");style.textContent="/* <stdin> */\n.settings-page[data-v-0a3d0e31de57] {\n  box-sizing: border-box;\n  height: auto;\n  overflow: visible;\n  padding: 10px 20px 14px;\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  color: var(--td-text-color-primary, #1f1f1f);\n  background: var(--td-bg-color-container, #fff);\n  font-size: 14px;\n}\n.head[data-v-0a3d0e31de57] {\n  flex: 0 0 auto;\n  display: flex;\n  align-items: center;\n  gap: 10px;\n}\n.back-btn[data-v-0a3d0e31de57] {\n  flex: 0 0 auto;\n  display: inline-flex;\n  align-items: center;\n  gap: 3px;\n  padding: 4px 9px 4px 6px;\n  border: 1px solid var(--td-component-border, #dcdcdc);\n  border-radius: 8px;\n  background: var(--td-bg-color-secondarycontainer, #f5f5f5);\n  color: var(--td-text-color-primary, #333);\n  font-size: 12px;\n  line-height: 1.4;\n  cursor: pointer;\n  transition:\n    border-color 0.2s ease,\n    background-color 0.2s ease,\n    color 0.2s ease;\n}\n.back-btn[data-v-0a3d0e31de57]:hover:not(:disabled) {\n  border-color: var(--td-brand-color, #0052d9);\n  color: var(--td-brand-color, #0052d9);\n  background: var(--td-brand-color-light, #e3f0ff);\n}\n.back-btn[data-v-0a3d0e31de57]:disabled {\n  opacity: 0.55;\n  cursor: default;\n}\n.back-icon[data-v-0a3d0e31de57] {\n  flex: 0 0 auto;\n}\n.head .sub[data-v-0a3d0e31de57] {\n  margin: 0;\n  font-size: 12px;\n  line-height: 1.5;\n  color: var(--td-text-color-secondary, #666);\n}\n.body[data-v-0a3d0e31de57] {\n  flex: 0 0 auto;\n  overflow: visible;\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n}\n.body[data-v-0a3d0e31de57]::-webkit-scrollbar {\n  width: 6px;\n}\n.body[data-v-0a3d0e31de57]::-webkit-scrollbar-track {\n  background: transparent;\n}\n.body[data-v-0a3d0e31de57]::-webkit-scrollbar-thumb {\n  background: rgba(127, 127, 127, 0.4);\n  border-radius: 3px;\n}\n.notice[data-v-0a3d0e31de57] {\n  margin: 0;\n  padding: 7px 11px;\n  border-radius: 8px;\n  font-size: 12px;\n  line-height: 1.5;\n  color: var(--td-text-color-secondary, #666);\n  background: var(--td-bg-color-secondarycontainer, #f5f5f5);\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n}\n.notice.error[data-v-0a3d0e31de57] {\n  color: #b3261e;\n  background: rgba(179, 38, 30, 0.1);\n}\n.notice.ok[data-v-0a3d0e31de57] {\n  color: #0f7b46;\n  background: rgba(15, 123, 70, 0.12);\n}\n.link-btn[data-v-0a3d0e31de57] {\n  border: none;\n  background: transparent;\n  color: inherit;\n  font-size: 12px;\n  cursor: pointer;\n  text-decoration: underline;\n  padding: 0;\n}\n.section[data-v-0a3d0e31de57] {\n  flex: 0 0 auto;\n  padding: 10px 12px;\n  border: 1px solid var(--td-component-border, #e6e6e6);\n  border-radius: 10px;\n  background: var(--td-bg-color-container, #fff);\n}\n.section h3[data-v-0a3d0e31de57] {\n  margin: 0;\n  font-size: 14px;\n  font-weight: 600;\n  line-height: 1.5;\n}\n.section-head[data-v-0a3d0e31de57] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n}\n.count[data-v-0a3d0e31de57] {\n  font-size: 12px;\n  color: var(--td-text-color-secondary, #666);\n}\n.desc[data-v-0a3d0e31de57] {\n  margin: 2px 0 8px;\n  font-size: 12px;\n  line-height: 1.55;\n  color: var(--td-text-color-secondary, #666);\n}\n.desc.small-note[data-v-0a3d0e31de57] {\n  margin: 10px 0 0;\n  color: var(--td-text-color-placeholder, #8a8a8a);\n}\n.source-grid[data-v-0a3d0e31de57] {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 8px;\n}\n.source-card[data-v-0a3d0e31de57] {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  padding: 8px 10px;\n  border: 1px solid var(--td-component-border, #e6e6e6);\n  border-radius: 8px;\n  cursor: pointer;\n  user-select: none;\n  background: var(--td-bg-color-container, #fff);\n  transition: border-color 0.2s ease, background-color 0.2s ease;\n}\n.source-card.active[data-v-0a3d0e31de57] {\n  border-color: var(--td-brand-color, #0052d9);\n  background: var(--td-brand-color-light, #e3f0ff);\n}\n.source-card input[data-v-0a3d0e31de57] {\n  margin: 0;\n  accent-color: var(--td-brand-color, #0052d9);\n}\n.source-name[data-v-0a3d0e31de57] {\n  flex: 1;\n  min-width: 0;\n  font-size: 13px;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.source-state[data-v-0a3d0e31de57] {\n  font-size: 11px;\n  white-space: nowrap;\n  color: var(--td-text-color-secondary, #666);\n}\n.source-card.active .source-state[data-v-0a3d0e31de57] {\n  color: var(--td-brand-color, #0052d9);\n}\n.timeout-row[data-v-0a3d0e31de57] {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n}\n.input.number[data-v-0a3d0e31de57] {\n  width: 150px;\n  box-sizing: border-box;\n  padding: 7px 10px;\n  border: 1px solid var(--td-component-border, #dcdcdc);\n  border-radius: 8px;\n  font-size: 13px;\n  color: inherit;\n  background: var(--td-bg-color-container, #fff);\n  outline: none;\n}\n.input.number[data-v-0a3d0e31de57]:focus {\n  border-color: var(--td-brand-color, #0052d9);\n}\n.unit[data-v-0a3d0e31de57] {\n  font-size: 12px;\n  color: var(--td-text-color-secondary, #666);\n}\n.presets[data-v-0a3d0e31de57] {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n  margin-top: 9px;\n}\n.chip[data-v-0a3d0e31de57] {\n  padding: 3px 10px;\n  border: 1px solid var(--td-component-border, #dcdcdc);\n  border-radius: 999px;\n  background: var(--td-bg-color-secondarycontainer, #f5f5f5);\n  color: var(--td-text-color-secondary, #666);\n  font-size: 12px;\n  line-height: 1.5;\n  cursor: pointer;\n  transition: all 0.2s ease;\n}\n.chip.active[data-v-0a3d0e31de57] {\n  border-color: var(--td-brand-color, #0052d9);\n  color: var(--td-brand-color, #0052d9);\n  background: var(--td-brand-color-light, #e3f0ff);\n}\n.field-hint[data-v-0a3d0e31de57],\n.field-error[data-v-0a3d0e31de57] {\n  margin: 8px 0 0;\n  font-size: 12px;\n  line-height: 1.5;\n  color: var(--td-text-color-secondary, #666);\n}\n.field-error[data-v-0a3d0e31de57] {\n  color: #b3261e;\n}\n.switch-row[data-v-0a3d0e31de57] {\n  display: flex;\n  align-items: flex-start;\n  gap: 8px;\n  cursor: pointer;\n  user-select: none;\n}\n.switch-row input[data-v-0a3d0e31de57] {\n  margin: 2px 0 0;\n  accent-color: var(--td-brand-color, #0052d9);\n}\n.switch-text[data-v-0a3d0e31de57] {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n}\n.switch-text strong[data-v-0a3d0e31de57] {\n  font-size: 13px;\n  font-weight: 600;\n  line-height: 1.45;\n}\n.switch-text small[data-v-0a3d0e31de57] {\n  font-size: 12px;\n  line-height: 1.5;\n  color: var(--td-text-color-secondary, #666);\n}\n.footer[data-v-0a3d0e31de57] {\n  flex: 0 0 auto;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  padding-top: 8px;\n  border-top: 1px solid var(--td-component-border, #ececec);\n  background: var(--td-bg-color-container, #fff);\n}\n.dirty[data-v-0a3d0e31de57] {\n  font-size: 12px;\n  color: var(--td-text-color-placeholder, #8a8a8a);\n}\n.dirty.changed[data-v-0a3d0e31de57] {\n  color: #8a5a00;\n}\n.buttons[data-v-0a3d0e31de57] {\n  display: flex;\n  gap: 8px;\n}\nbutton[data-v-0a3d0e31de57] {\n  border: none;\n  border-radius: 8px;\n  cursor: pointer;\n  font-size: 13px;\n  transition: opacity 0.2s ease, background-color 0.2s ease;\n}\nbutton[data-v-0a3d0e31de57]:disabled {\n  opacity: 0.55;\n  cursor: default;\n}\n.primary[data-v-0a3d0e31de57] {\n  padding: 7px 16px;\n  color: #fff;\n  background: var(--td-brand-color, #0052d9);\n}\n.ghost[data-v-0a3d0e31de57] {\n  padding: 7px 14px;\n  color: var(--td-text-color-secondary, #666);\n  background: var(--td-bg-color-secondarycontainer, #f0f0f0);\n}\n";bridge.root.append(style);bridge.onDispose(()=>style.remove());return __ceruDeps.sdk.mountComponent(SettingsPage_default,bridge);};};

const surfaces = {
"menu": ViewMenuSurface,
"picker": ViewPickerSurface,
"settings": ViewSettingsSurface
};

// Embedded static resources
const resources = {};

// Public plugin exports

exports.activate = LogicMain;

exports.surfaces = surfaces;

exports.resources = resources;
