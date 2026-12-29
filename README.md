# 歌词补全助手

> 作者：Elisoar · 版本：0.3.1 · Ceru Music v3 插件 · 已签名（Ed25519）

当音源可以正常播放、但宿主没有取得歌词时，自动从国内公开歌词服务补全逐行歌词；也可以从播放栏歌词图标打开选择页，手动搜索、试听预览并替换歌词。

## 一条链接安装（在线导入）

在 Ceru Music 桌面端的「添加插件 → 在线导入」中粘贴下面的单文件下载地址（推荐，国内访问更快）：

```
https://cdn.jsdelivr.net/gh/Elisoar111/cerumusic_plugin@v0.3.1/plugin.js
```

GitHub 官方直链（同一份文件）：

```
https://raw.githubusercontent.com/Elisoar111/cerumusic_plugin/main/plugin.js
```

1. 插件格式选择「澜音插件」（自动识别 v2 / v3）。
2. 粘贴上方链接，确认下载并安装。
3. 同意宿主展示的两项权限说明后启用插件。
4. 安装后可在播放栏看到歌词入口；播放歌曲时，缺少歌词会自动补全。

> 下载的是已签名的完整单文件，不需要额外资源或本地依赖。后续版本请以仓库 README 中更新的链接为准。

## 功能

- **缺词自动补全**：仅当宿主原歌词为空时自动检索；原歌词可用时默认不覆盖。
- **手动选词**：按「歌名 歌手」或自定义关键词搜索，查看候选来源、匹配度与逐行歌词预览，一键替换。
- **切回原歌词**：清除手动选择和自动补词结果，恢复宿主原歌词。
- **自动补词开关**：可随时开启或关闭缺词自动补全。
- **独立设置页**：在歌词选择页点击设置，可启停歌词来源、设置单个来源的请求超时（1000–20000 ms，默认 6500 ms，可点选 3000/5000/6500/10000/15000 ms 预设）并恢复默认。
- **主动取消**：换歌、重新搜索或预览期间可取消进行中的请求，旧结果不会覆盖当前歌曲。
- **逐行歌词清洗**：过滤纯文本回退结果、英文署名行和酷狗 KRC 元信息，保留带时间戳的逐行歌词。

## 歌词来源

| 来源 | 说明 |
| --- | --- |
| 网易云音乐 | 公开歌词搜索与逐行歌词下载 |
| QQ 音乐 | smartbox 搜索与逐行歌词下载 |
| 酷狗音乐 | 网页搜索及 krcs 兜底 |
| 咪咕音乐 | 公开歌词搜索与逐行歌词下载 |

## 权限与隐私

- `lyrics.intercept`：读取当前歌曲歌词，在缺少歌词时补全，并按你的选择替换歌词。
- `network.request`：访问上述公开歌词服务，检索和下载逐行歌词。

插件本身不设置服务器、不收集或上传个人信息、不包含第三方统计；仅在执行搜索或补词时向上述公开歌词接口发起请求。设置和手动选词保存在宿主提供的插件存储中。

## 签名与校验

根目录 `plugin.js`（即在线导入下载的文件）使用官方 Ceru Plugin CLI 3.2.0 签名：

| 项目 | 值 |
| --- | --- |
| 签名算法 | Ed25519，`single@1` |
| 公钥指纹（keyId） | `sha256:184ffa0ebe747d39a2b8e2c2a57a048a60263f0d1aa6218a5fe27f11285fcc9a` |
| 公钥文件 | [`keys/publisher.public.pem`](keys/publisher.public.pem) |
| 已签名发布文件 | `plugin.js`（146,435 字节） |
| SHA-256 | `f13a45caeaa4685a83a475bdaad832c7672064f1c8378f4c7e6ee3a1db663b42` |

私钥仅保存在发布者本地的 `.keys/publisher.private.pem`，不会提交到仓库，也不随插件分发。任何人都可以下载发布文件与公钥进行离线校验：

```bash
# 校验完整性与插件声明，并用公钥核验签名
npx --no-install ceru-plugin validate plugin.js --trusted-key keys/publisher.public.pem --json
# 输出 signature 应为 "verified-trusted"
```

不带 `--trusted-key` 时输出 `verified-untrusted`：文件签名结构与内容完整性仍然通过校验，只表示该公钥未被加入当前机器的信任列表。

## 构建与验证

要求 Node.js 20+ 与 npm。

```bash
npm install
npm run typecheck
npm run build       # 仅构建未签名的 dist/plugin.js
npm test            # 18 项核心单测 + 4 个歌词钩子场景
npm run check:compat
```

### 发布者签名流程

```bash
# 首次生成密钥（已执行；.keys/ 与 *.pem 中的私钥不得提交）
npx --no-install ceru-plugin keygen --out .keys/publisher

# 构建 -> 用本地私钥签名 -> 将已签名文件同步为根目录 plugin.js
npm run release

# 用公钥校验签名，输出 signature: "verified-trusted"
npx --no-install ceru-plugin validate plugin.js --trusted-key keys/publisher.public.pem --json
```

`dist/plugin.js` 是未签名的中间构建产物；`dist/plugin-signed.js` 与根目录 `plugin.js` 是最终签名发布文件，两者内容一致。

## 目录结构

```text
ceru.plugin.json          插件清单、权限与版本声明
src/index.ts              主逻辑：钩子、搜索、预览、应用、设置与取消
src/core/                  歌词来源适配、解析、匹配、任务与设置核心
src/MenuEntry.vue          播放栏入口
src/Picker.vue             歌词选择页
src/SettingsPage.vue       设置页
tests/                     核心单测与钩子场景测试
scripts/sync-release.mjs   将 dist/plugin-signed.js 同步为根目录 plugin.js
keys/publisher.public.pem  发布公钥（可公开）
dist/plugin.js             未签名构建产物（中间文件）
dist/plugin-signed.js      已签名发布产物
plugin.js                  已签名、可直接在线导入的发布文件
```

## 版本记录

- **v0.3.1**：版本号自 v0.3.0 递增 0.0.1；重新构建并使用同一 Ed25519 发布密钥签名，功能与 0.3.0 一致（在线导入实测通过后的版本更新）。

## 说明

- 插件 ID 保持为 `local.ceru-lyric-finder`，与既有安装兼容。
- 歌词来自第三方公开服务，可用性受对方接口和网络状况影响；请遵守各平台使用条款。
