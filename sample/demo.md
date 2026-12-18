---
title: Flowerink Typora 主题样张
date: 2026-12-18
tags: [typora, 主题, 花墨]
---

[toc]

# 一级标题：花墨 Typora 主题

这是正文段落，用来检查 **加粗**、*斜体*、`行内代码`、[链接](#) 与 <kbd>Ctrl</kbd> + <kbd>S</kbd> 的显示效果。中英文混排：Flowerink Theme 2026。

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

![Flowerink 样张占位图](./sample-image.svg)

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
