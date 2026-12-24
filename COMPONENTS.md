# 花墨 Markdown 公共组件

主站（FlowersInkV2）与 Typora 主题共用一份组件样式：
`FlowersInkV2/src/app/common_ui/css/markdown-components.css`。
主站在此之上由 `src/app/shared/markdown-components/markdown-components.ts` 做交互增强；
Typora 主题在构建时把同一份 CSS 的 `#currentAnchor` 映射为 `#write`，只呈现静态 / 焦点样式。

| 组件 | 主站 | Typora | 说明 |
| --- | --- | --- | --- |
| 照片说明 | 运行时改写为 `figure.md-figure` | CSS 等效样式 | 单图或图集（2–3 张照片墙 / ≥4 张堆叠）+ 紧跟的引用块 |
| GitHub 提交热力图 | 支持（关于页交互组件 / Markdown 静态图） | 支持（静态图） | 固定为默认用户，接口不接受自定义 username |
| 推荐卡片 | 支持 | 支持（静态） | 网站 / 博客 / GitHub 项目 |
| 多图与堆叠图片 | 支持（2–3 张照片墙、≥4 张可翻页、可放大） | 静态照片墙 / 扇形堆叠 | 2–3 张拍立得照片墙，≥4 张堆叠 |
| 模糊剧透 | 悬停显形、点击常驻 | 悬停 / 聚焦显形 | 用于剧透文本 |

> 写 HTML 块时，前后都要留空行；否则 Markdown 解析器不会把它当作独立 HTML 块。
>
> 注意：Typora 会剥掉原始 HTML 里的 `class` / `id` / `data-*` 属性。主题已按结构匹配卡片和多图；推荐卡片请保留最外层 `<div>`，剧透请保留 `role="button"`，它们是 Typora 里识别对应组件的标记。

---

## 1. 照片说明

支持单张图片，以及紧跟引用块的图集（2–3 张照片墙 / 四张及以上堆叠）。引用块需在 100 字以内、内容简单，不要放标题 / 列表 / 代码等其他块：

```markdown
![洱海](https://api.flowersink.com/uploads/xxx.webp)
> 照片说明：图片后紧跟的简短引用块会自动变成居中图注。
```

图集则在 HTML 块和引用块之间留一个空行：

```markdown
<div class="fi-md-gallery">
  <img src="https://api.flowersink.com/uploads/a.webp" alt="图片说明 A">
  <img src="https://api.flowersink.com/uploads/b.webp" alt="图片说明 B">
</div>

> 照片墙图注：图集下方紧跟的简短引用块同样会变成底部小字图注。
```

- 主站：运行时改写为 `<figure class="md-figure"><figcaption>…</figcaption></figure>`；图集会额外包进 `.md-figure--gallery`。超过 100 字或引用里有复杂内容时保留普通引用。
- Typora：没有脚本，只按「仅含图片的段落 / 图集 HTML 块 + 紧跟引用」做等效样式，不检查 100 字上限，写的时候自行控制长度。
- 图集与引用块之间必须留空行，否则 Markdown 会把引用块并进原始 HTML 块。

## 2. GitHub 提交热力图

**关于页交互组件（仅主站）：** 正文里单独一行写 `@github-contributions`，页面运行时把它换成实时贡献图组件（可切年份、悬停看提交数）；不写时组件默认留在正文之后。

**Typora / 通用 Markdown 静态图：** 用普通图片语法引用接口生成的 SVG，Typora 与主站都能渲染：

```markdown
![GitHub 贡献热力图](https://api.flowersink.com/github/heatmap)
```

- 想固定看某一年可加 `?year=2025`，例如 `https://api.flowersink.com/github/heatmap?year=2025`。
- 图内已含总计、月份刻度与色阶图例；宽度自动撑满版心（最大 771px），无边框阴影，透明底适配明暗主题。
- 固定展示服务端默认配置的 GitHub 用户（`GITHUB_USERNAME`），**不接受 username 参数**；传入也会被忽略，避免公开接口被滥用。
- Typora 里是静态图片，没有年份切换和悬停提示（Typora 主题不能执行脚本）。

---

## 3. 推荐卡片

用于推荐网站、博客或 GitHub 项目。不需要背景图，只有 logo、标题、介绍三部分。

**自定义 logo：**

```html
<div>
  <a class="fi-md-card" href="https://flowersink.com">
    <img src="https://api.flowersink.com/uploads/logo.webp" alt="">
    <b>花墨</b>
    <small>一句话介绍，最多显示两行。</small>
  </a>
</div>
```

**GitHub 项目（不给 logo）：**

```html
<div>
  <a class="fi-md-card" href="https://github.com/ZaiHuaOvO/FlowersInkV2">
    <b>FlowersInkV2</b>
    <small>花墨博客主站。</small>
  </a>
</div>
```

- 最外层必须包一层 `<div>`：Typora 只把以 `<div>` 等块级标签开头的 HTML 当作 HTML 块，`<a>` 开头会被当成普通段落里的行内链接，卡片样式不会生效。
- 子元素不用写 class：`img` 是 logo，`<b>` / `<strong>` 是标题，`<small>` 是介绍。旧的 `fi-md-card__logo` / `fi-md-card__title` / `fi-md-card__desc` 写法仍然兼容。
- 省略 logo 时：
  - 链接以 `https://github.com/`（或 `http://github.com/`、`https://www.github.com/`）开头，自动绘制 GitHub 标记；也可以显式加 `fi-md-card--github` 类；
  - 其他链接绘制花墨默认标记（品牌渐变底 + 「花」字）。
- 自定义 logo 加载失败时，主站会移除 `<img>` 露出上面的兜底标记（Typora 里显示破图，建议使用稳定的图片地址）。
- `<small>` 可省略；只写标题时，标题与 logo 自动垂直居中。
- 标题单行省略，介绍最多两行；整张卡片可点击外链（主站会自动新窗口打开）。

---

## 4. 多图与堆叠图片

把多张图片直接放进一个 `<div class="fi-md-gallery">`：

```html
<div class="fi-md-gallery">
  <img src="https://api.flowersink.com/uploads/a.webp" alt="图片说明 A">
  <img src="https://api.flowersink.com/uploads/b.webp" alt="图片说明 B">
</div>
```

- **1 张**：等同普通正文图片，不额外占样式。
- **2 张**：拍立得照片墙样式，在版心内居中排列（单张最宽 260px，保留原比例；浅色相框 + 轻微倾斜，不同高度的图片垂直居中对齐）。桌面端悬停会回正并轻微浮起；480px 以下改为单列居中。
- **3 张**：延续照片墙样式，单张收窄到最宽 230px，让三张并排留出呼吸感；768px 以下改为两张一行、单张居中。
- **≥4 张**：居中堆叠轮播（最大宽 560px，2.05:1 舞台），中央一张完整展示，左右各露两张（第二层更小更远），超过 5 张的图片在后方隐藏并参与循环。
  - 主站：点击两侧切换，点击中央放大预览（复用 ng-zorro 图片预览）；下方 `‹ 1 / N ›` 可翻页；支持键盘 `←` / `→` 翻页、`Enter` / `空格` 切换或放大（按钮语义）、触屏左右滑动。
  - Typora：只有 CSS，呈静态扇形堆叠；没有翻页和放大交互，点击图片仍走 Typora 自带预览。
- 图集下方紧跟引用块时会变成底部小字图注，写法见第 1 节。
- `alt` 会用于按钮的读屏说明和放大预览说明，建议填写。
- 注意：画廊里必须是原生 `<img>` 标签；Typora 粘贴图片得到的 Markdown `![]()` 不能直接放进 HTML 块，需要换写成 `<img src="..." alt="...">`。

---

## 5. 模糊剧透

在段落中行内包裹文字即可：

```markdown
普通文字 <span class="fi-md-spoiler" role="button">被模糊的剧透内容</span> 继续文字。
```

- 默认：细腻模糊 + 轻微淡化 + 浅色底，自动换行时每行一致（`box-decoration-break: clone`）。
- **悬停**或**键盘聚焦**：立即显形。
- 主站**点击**（或按 `Enter` / `空格`）：加上 `.is-revealed` 后常驻显示、可选中复制；运行时会自动补齐 `tabindex` 和键盘事件，无需手写。
- `role="button"` 必须保留：Typora 会剥掉 `class`，靠它识别剧透片段；主站也用它表示可点击交互。
- Typora 没有脚本：悬停即可显形；如果希望在 Typora 里点击聚焦后也保持显示，可以额外加可选属性 `tabindex="0"`。
- 长句可整段包裹，也可以在同一段里放多个剧透片段。

---

## 文件对照

- 样式（共享）：`FlowersInkV2/src/app/common_ui/css/markdown-components.css`，主站由 `src/styles.css` 引入。
- 主站运行时增强：`FlowersInkV2/src/app/shared/markdown-components/markdown-components.ts`，已接入博客详情页、关于页和 `/design` 展示页（`src/app/pages/design/design-tokens.data.ts` 的 `MARKDOWN_SAMPLE`）。
- Typora 主题构建：`scripts/build-theme.mjs` 自动读取上述 CSS 并映射 `#currentAnchor → #write`；照片说明的 Typora 等效规则在 `scripts/typora-overlay.css` 末尾。
- 无头预览：`preview/components.html`（亮 / 暗：`?theme=light` / `?theme=dark`），样张：`sample/demo.md`。
