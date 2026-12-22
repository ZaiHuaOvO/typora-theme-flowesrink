# FlowersInk for Typora

把花墨主站（[FlowersInkV2](https://github.com/ZaiHuaOvO/FlowersInkV2)）的 Markdown 正文与公共组件样式同步为 Typora 1.x 主题，提供明暗两套，随主站样式变化自动更新。

## 仓库内容

- `flowersink.css` / `flowersink-dark.css`：亮色 / 暗色主题
- `flowersink/fonts/`：随主题分发的 Inter、Noto Sans SC、Noto Emoji 切片字体
- `scripts/build-theme.mjs`：从主站源码生成主题与字体
- `scripts/typora-overlay.css`：唯一手工维护的 Typora 适配层
- `preview/` + `scripts/preview-server.mjs`：浏览器预览
- `sample/demo.md`：Typora 效果样张
- `COMPONENTS.md`：公共组件写法及主站 / Typora 差异

`flowersink.css`、`flowersink-dark.css` 与 `flowersink/` 均为生成产物，不要手改；Typora 专属规则改 `scripts/typora-overlay.css`。

## 同步与安装

主站样式变化后：

- **自动同步**：GitHub Actions 每天北京时间 18:00 拉取 `FlowersInkV2@master` 重新生成并提交。
- **本地同步**：运行 `.\sync.cmd` 重新生成并安装到本机 Typora；运行 `.\watch.cmd` 监听主站样式变化后自动同步。`scripts/sync.ps1` 支持 `-Source`、`-Link`、`-Commit`、`-Push`。

在其他电脑安装：

```powershell
git clone https://github.com/ZaiHuaOvO/typora-theme-flowesrink.git typora-theme-flowesrink
cd typora-theme-flowesrink
powershell -ExecutionPolicy Bypass -File scripts\install.ps1
```

macOS / Linux 使用 `./scripts/install.sh`（加 `--link` 可改为符号链接安装）。重启 Typora 后，在 `Preferences → Appearance` 选择本主题的亮 / 暗条目（对应 `flowersink.css` 与 `flowersink-dark.css`）。

## 浏览器预览

```powershell
node scripts/preview-server.mjs
```

- 正文：`http://localhost:4392/preview/typora.html`
- 公共组件：`http://localhost:4392/preview/components.html`
- 应用外壳：`http://localhost:4392/preview/shell.html`
- 设置页：`http://localhost:4392/preview/settings.html`

加 `?theme=dark` 可切换暗色。

## 边界

- 仅支持 Typora 1.x；Typora 2.0 使用新的 `theme.toml` + `theme.css` 主题格式，不兼容 Typora 1 的 CSS 主题。
- 主题没有脚本能力：堆叠图片为静态扇形，模糊剧透靠悬停 / 聚焦显形；GitHub 热力图通过图片接口展示静态 SVG（`![GitHub 贡献热力图](https://api.flowersink.com/github/heatmap)`，固定默认用户）。
- Windows 原生标题栏与顶部菜单栏无法由主题着色；侧栏、应用内菜单、弹窗、查找条、状态栏、源码模式与设置页已覆盖。
- 主站 token 或 `#currentAnchor` 结构变化导致构建失败时，`build-theme.mjs` 会直接报错退出。

字体来自主站（Inter / Noto Sans SC / Noto Emoji），均为 SIL OFL 授权。
