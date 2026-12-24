---
title: Flowersink Typora 主题样张
date: 2026-12-18
tags: [typora, 主题, 花墨]
---

[toc]

# 一级标题：花墨 Typora 主题

这是正文段落，用来检查 **加粗**、*斜体*、`行内代码`、[链接](#) 与 <kbd>Ctrl</kbd> + <kbd>S</kbd> 的显示效果。中英文混排：Flowersink Theme 2026。

> 引用块：花墨的正文排版由 `markdown-zaihua.css` 统一负责。
>
> 第二段引用，用来检查引用块的底色、左侧品牌条与引号装饰。

## 二级标题

### 三级标题

#### 四级标题

- 无序列表项一
- 列表项二
  - 嵌套列表
- 列表项三

1. 有序列表一
2. 有序列表二
3. 有序列表三

- [x] 已完成任务
- [ ] 未完成任务

### 代码块

```ts
export function greet(name: string): string {
  // 注释：暖色代码高亮
  const total = 42;
  return `Hello, ${name}!`;
}
```

### 表格

| 元素 | 说明 |
| --- | --- |
| 表格 | 表头浅底、隔行变色 |
| 代码 | 深色面板 |
| 引用 | 左侧品牌条 |

### 图片

![Flowersink 样张占位图](./sample-image.svg)
> 照片说明：图片后紧跟的引用块会显示为居中图注。

### 推荐卡片

<div>
  <a class="fi-md-card" href="https://github.com/ZaiHuaOvO/FlowersInkV2">
    <b>FlowersInkV2</b>
    <small>花墨博客主站：未提供 logo 的 GitHub 链接自动绘制 GitHub 标记。</small>
  </a>
</div>

<div>
  <a class="fi-md-card" href="https://flowersink.com">
    <img src="./gallery-2.svg" alt="">
    <b>自定义 logo</b>
    <small>提供 logo 地址时直接显示给出的图片地址。</small>
  </a>
</div>

<div>
  <a class="fi-md-card" href="https://example.com">
    <b>默认兜底标记</b>
    <small>既没有 logo、也不是 GitHub 链接时显示花墨默认标记。</small>
  </a>
</div>

### 多图与堆叠图片

<div class="fi-md-gallery">
  <img src="./gallery-1.svg" alt="图 01">
  <img src="./gallery-2.svg" alt="图 02">
</div>

> 照片墙图注：两张照片居中微倾，不同高度也能平衡展示。

<div class="fi-md-gallery">
  <img src="./gallery-1.svg" alt="图 01：暖棕山林">
  <img src="./gallery-2.svg" alt="图 02：灰绿方形">
  <img src="./gallery-3.svg" alt="图 03：暮色远山">
</div>

> 三图照片墙图注：单张略收窄，三张并排也能保持轻盈。

<div class="fi-md-gallery">
  <img src="./gallery-1.svg" alt="图 01：暖棕山林">
  <img src="./gallery-2.svg" alt="图 02：灰绿方形">
  <img src="./gallery-3.svg" alt="图 03：暮色远山">
  <img src="./gallery-4.svg" alt="图 04：暖黄原野">
  <img src="./gallery-5.svg" alt="图 05：玫瑰晚霞">
</div>

> 堆叠图注：五张照片以静态扇形堆叠展示。

### 模糊剧透

普通文字之间可以插入 <span class="fi-md-spoiler" role="button">被细腻模糊处理的剧透内容</span>，悬停即可显形（在 Typora 里如需点击聚焦后保持显示，可额外加上 tabindex="0"）。

### GitHub 贡献热力图

![GitHub 贡献热力图](https://api.flowersink.com/github/heatmap)

### 提示块

> [!NOTE]
> GitHub 风格提示块，用来检查 `.md-alert` 的样式。

### 数学与图表

$$
E = mc^2
$$

```mermaid
graph LR
  A[主站 CSS] --> B[build-theme.mjs] --> C[Typora 主题]
```

---

[返回顶部](#)
