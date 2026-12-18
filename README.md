# Flowersink for Typora

把花墨主站（[FlowersInkV2](https://github.com/ZaiHuaOvO/FlowersInkV2)）的 Markdown 正文样式搬到 Typora 1.x 的主题，并在主站样式变化时自动同步。

- `flowersink.css`：明亮主题（Typora 的 Theme 槽位）
- `flowersink-dark.css`：暗色主题（Typora 的 Dark Theme 槽位）
- `flowersink/fonts/`：从主站复制的 Inter / Noto Sans SC / Noto Emoji 切片字体
- `scripts/typora-overlay.css`：唯一手工维护的 Typora 适配层
- `scripts/build-theme.mjs`：从主站源码生成上面两个 CSS 与字体目录
- `scripts/preview-server.mjs` + `preview/*.html`：浏览器无头预览（`typora.html` 正文、`components.html` 公共组件、`shell.html` 应用外壳、`settings.html` 设置页；加 `?theme=dark` 切换暗色）
- `sample/demo.md`：用来在 Typora 里检查主题效果的样张（含公共组件写法）
- `COMPONENTS.md`：公共组件（推荐卡片、堆叠图片、模糊剧透、照片说明）的写法与两端差异

## 同步方式

数据源只有主站仓库：`fi-tokens.css`（明暗两套 token）、`markdown-zaihua.css`（正文样式）、`markdown-components.css`（公共 Markdown 组件）、`src/assets/fonts/_sliced/`（字体）。生成脚本会：

1. 提取 `:root` / `:root[data-theme='dark']` 两套 token（暗色主题会把明亮块作为结构基底再叠暗色覆盖，确保字体等非颜色 token 也在）；
2. 提取并改写 `@font-face`，把字体复制到 `flowersink/fonts/`；
3. 把 `markdown-zaihua.css` 与 `markdown-components.css` 的 `#currentAnchor` 映射为 Typora 的 `#write`；
4. 从主站 Prism 配色解析出 Typora CodeMirror 语法高亮颜色（同时覆盖代码块与源码模式）；
5. 追加 `scripts/typora-overlay.css`（Typora 外壳、侧栏 / 菜单 / 弹窗 / 状态栏 / 设置页、CodeMirror 冲突重置、照片说明等效样式等）。

`flowersink.css`、`flowersink-dark.css` 与 `flowersink/fonts/` 都是生成产物，**不要手改**；要加 Typora 专属规则，改 `scripts/typora-overlay.css`。

### 1. GitHub Actions 自动同步（仓库端）

`.github/workflows/sync-from-site.yml` 每天 UTC 10:00（北京时间 18:00）拉取 `FlowersInkV2` 的 `master`，重新生成主题；有变化就以 `chore(theme): sync from FlowersInkV2@<sha>` 提交。也可以在 Actions 页面手动运行 `workflow_dispatch`。

### 2. 本地一次性同步（本机端）

```powershell
.\sync.cmd
```

等价于：

```powershell
powershell -ExecutionPolicy Bypass -File scripts\sync.ps1
```

默认从仓库同级的 `..\FlowersInkV2` 读取主站源码，生成主题并复制到 Typora 主题目录（`%APPDATA%\Typora\themes`）；之后重启 Typora 生效。常用参数：

| 参数 | 作用 |
| --- | --- |
| `-Source <path>` | 指定 FlowersInkV2 路径（也可用环境变量 `FLOWERSINKV2_DIR`） |
| `-Link` | 用符号链接 / 目录联接（junction）安装，之后仓库文件更新即可直接被 Typora 读取，无需重复复制 |
| `-Commit` | 重新生成后自动提交到本仓库 |
| `-Push` | 提交后推送（隐含 `-Commit`） |

### 3. 本地监听自动同步

```powershell
.\watch.cmd
```

后台轮询主站的 `fi-tokens.css`、`markdown-zaihua.css`、`markdown-components.css` 与字体目录，变化后自动重新生成并重新安装到 Typora 主题目录；重启 Typora 即可看到最新样式。支持 `-Source`、`-Link`、`-IntervalMs`（默认 1500 毫秒）。

## 在其他设备安装

```powershell
git clone https://github.com/ZaiHuaOvO/typora-theme-flowesrink.git typora-theme-flowesrink
cd typora-theme-flowesrink
powershell -ExecutionPolicy Bypass -File scripts\install.ps1
```

macOS / Linux：

```bash
git clone https://github.com/ZaiHuaOvO/typora-theme-flowesrink.git typora-theme-flowesrink
cd typora-theme-flowesrink
./scripts/install.sh          # 加 --link 可改为符号链接安装
```

然后重启 Typora，在 `Preferences → Appearance` 里选择：

- **Theme**：`Flowersink`
- **Dark Theme**：`Flowersink Dark`

注意：`install.ps1 -Link` 需要 Windows 开发者模式或管理员权限创建符号链接；不支持时会自动回退为复制。macOS 若升级到 Typora 2.0，可把同一份 CSS 包成 2.0 的主题扩展（`typora-extension.json`）。

## 浏览器预览

不用启动 Typora 也能检查生成结果：

```powershell
node scripts/preview-server.mjs
```

- 正文样张：`http://localhost:4392/preview/typora.html`（暗色加 `?theme=dark`）
- 公共组件：`http://localhost:4392/preview/components.html`（亮 / 暗：`?theme=light` / `?theme=dark`）
- 应用外壳（标题栏 / 侧栏 / 文件树 / 状态栏）：`http://localhost:4392/preview/shell.html`
- 设置页：`http://localhost:4392/preview/settings.html`

## 已知边界

- Typora 1.x 主题只有 CSS，没有脚本能力；Typora 2.0 的扩展系统（Beta）不在此仓库范围内。
- 公共组件在 Typora 中只呈现纯 CSS 部分：堆叠图片是静态扇形、没有翻页与点击放大，模糊剧透靠悬停 / 聚焦显形，GitHub 提交热力图通过图片接口展示静态 SVG（没有年份切换与悬停提示）；详见 `COMPONENTS.md`。
- Windows 原生标题栏与顶部菜单栏（文件 / 编辑 / 段落…）由 Electron 与系统绘制，主题 CSS 无法着色；侧栏、应用内菜单、对话框、查找条、状态栏、源码模式和设置页都由本主题统一覆盖。
- 主站改版导致 token 选择器或 `#currentAnchor` 结构消失时，`build-theme.mjs` 会报错退出，不会静默生成半成品。
- 字体来自主站（Inter / Noto Sans SC / Noto Emoji），均为 SIL OFL 授权，随仓库一起分发。
