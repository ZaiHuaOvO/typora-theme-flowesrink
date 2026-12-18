#!/usr/bin/env node
/**
 * Generate flowersink.css (light) and flowersink-dark.css (dark) from the
 * FlowersInkV2 source stylesheets, so the Typora theme follows the site's
 * markdown styling instead of maintaining a hand-copied fork.
 *
 * Usage:
 *   node scripts/build-theme.mjs [--source <FlowersInkV2 repo>]
 *
 * Inputs (relative to the FlowersInkV2 repo):
 *   src/app/common_ui/css/fi-tokens.css
 *   src/app/common_ui/css/markdown-zaihua.css
 *   src/app/common_ui/css/markdown-components.css
 *   src/assets/fonts/_sliced/*.woff2
 *
 * Outputs (relative to this repo):
 *   flowersink.css
 *   flowersink-dark.css
 *   flowersink/fonts/*.woff2
 */
import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--source' || arg === '-s') {
      args.source = argv[i + 1];
      i += 1;
    } else if (arg === '--help' || arg === '-h') {
      args.help = true;
    } else if (!arg.startsWith('-') && !args.source) {
      args.source = arg;
    }
  }
  return args;
}

function fail(message) {
  console.error(`[build-theme] ${message}`);
  process.exit(1);
}

/** Extract the body of the first rule matching selectorRe (which must end with `{`). */
function extractBlock(css, selectorRe, label) {
  const match = selectorRe.exec(css);
  if (!match) {
    throw new Error(`找不到 ${label} 选择器，请检查主站 CSS 是否改版`);
  }
  let i = match.index + match[0].length;
  let depth = 1;
  let state = 'code';
  let body = '';
  while (i < css.length && depth > 0) {
    const ch = css[i];
    const next = css[i + 1];
    if (state === 'code') {
      if (ch === '/' && next === '*') {
        state = 'comment';
        body += ch + next;
        i += 2;
        continue;
      }
      if (ch === '"' || ch === "'") {
        state = ch;
        body += ch;
        i += 1;
        continue;
      }
      if (ch === '{') depth += 1;
      if (ch === '}') {
        depth -= 1;
        if (depth === 0) break;
      }
      body += ch;
      i += 1;
    } else if (state === 'comment') {
      if (ch === '*' && next === '/') {
        state = 'code';
        body += ch + next;
        i += 2;
        continue;
      }
      body += ch;
      i += 1;
    } else {
      if (ch === '\\') {
        body += ch + next;
        i += 2;
        continue;
      }
      if (ch === state) state = 'code';
      body += ch;
      i += 1;
    }
  }
  if (depth !== 0) {
    throw new Error(`${label} 块没有闭合`);
  }
  return body.trim();
}

/** Rewrite sliced font URLs to the theme's bundled folder and collect file names. */
function extractFontFaces(tokensCss) {
  const faces = [];
  const files = new Set();
  const faceRe = /@font-face\s*\{[^}]*\}/g;
  for (const match of tokensCss.matchAll(faceRe)) {
    const block = match[0];
    if (!block.includes('/assets/fonts/')) continue;
    const rewritten = block.replace(
      /url\((['"]?)\/assets\/fonts\/_sliced\/([^'")]+)\1\)/g,
      (_, _quote, file) => {
        files.add(file);
        return `url("./flowersink/fonts/${file}")`;
      },
    );
    faces.push(rewritten);
  }
  if (faces.length === 0) {
    throw new Error('在 fi-tokens.css 中没有找到 @font-face 规则');
  }
  return { css: faces.join('\n\n'), files: [...files].sort() };
}

/** Read the color of a Prism .token.* rule from markdown-zaihua.css. */
function tokenColor(markdownCss, token) {
  const ruleRe = /([^{}]+)\{([^{}]*)\}/g;
  const tokenRe = new RegExp(`\\.token\\.${token}(?![\\w-])`);
  for (const match of markdownCss.matchAll(ruleRe)) {
    if (!tokenRe.test(match[1])) continue;
    const color = /color\s*:\s*([^;]+);/.exec(match[2]);
    if (color) return color[1].trim();
  }
  return null;
}

/**
 * Map the site's Prism token colors onto Typora's CodeMirror classes.
 * Falls back to the known palette if a token rule is renamed upstream.
 */
function buildCodeHighlight(markdownCss) {
  const groups = [
    {
      classes: ['cm-comment'],
      tokens: ['comment'],
      fallback: 'rgba(244, 237, 230, 0.38)',
    },
    {
      classes: ['cm-punctuation', 'cm-bracket'],
      tokens: ['punctuation'],
      fallback: 'rgba(244, 237, 230, 0.6)',
    },
    {
      classes: ['cm-property', 'cm-tag', 'cm-atom', 'cm-number'],
      tokens: ['property', 'tag', 'number'],
      fallback: '#f0b868',
    },
    {
      classes: ['cm-attribute', 'cm-builtin', 'cm-string', 'cm-string-2'],
      tokens: ['attr-name', 'builtin', 'string'],
      fallback: '#c2cf8a',
    },
    {
      classes: ['cm-operator', 'cm-link', 'cm-url'],
      tokens: ['operator', 'url'],
      fallback: '#8fc4ba',
    },
    {
      classes: ['cm-keyword', 'cm-qualifier', 'cm-meta'],
      tokens: ['keyword', 'atrule'],
      fallback: '#e5a8c6',
    },
    {
      classes: ['cm-def'],
      tokens: ['function'],
      fallback: '#a3c4e6',
    },
    {
      classes: ['cm-variable', 'cm-variable-2', 'cm-variable-3'],
      tokens: ['variable', 'regex'],
      fallback: '#f0b868',
    },
  ];

  const lines = [
    '/* ── 代码高亮：由主站 Prism 配色映射到 Typora CodeMirror 类 ── */',
  ];
  for (const group of groups) {
    let color = null;
    for (const token of group.tokens) {
      color = tokenColor(markdownCss, token);
      if (color) break;
    }
    if (!color) color = group.fallback;
    const selectors = group.classes
      .flatMap((cls) => [
        `#write .md-fences .cm-s-inner .${cls}`,
        `#typora-source .cm-s-inner .${cls}`,
      ])
      .join(',\n');
    lines.push(`${selectors} {\n  color: ${color};\n}`);
  }
  return lines.join('\n\n');
}

function gitInfo(sourceDir) {
  try {
    const commit = execFileSync('git', ['-C', sourceDir, 'rev-parse', '--short', 'HEAD'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    const dirty = execFileSync(
      'git',
      [
        '-C',
        sourceDir,
        'status',
        '--porcelain',
        '--',
        'src/app/common_ui/css/fi-tokens.css',
        'src/app/common_ui/css/markdown-zaihua.css',
        'src/app/common_ui/css/markdown-components.css',
        'src/assets/fonts/_sliced',
      ],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    ).trim();
    return { commit, dirty: dirty.length > 0 };
  } catch {
    return { commit: 'unknown', dirty: false };
  }
}

function header(variant, info) {
  const state = info.dirty ? `${info.commit} (dirty working tree)` : info.commit;
  return `/*!
 * Flowersink for Typora — ${variant} theme
 * Generated by scripts/build-theme.mjs from FlowersInkV2; do not edit by hand.
 * Source commit: ${state}
 * Synced from: fi-tokens.css, markdown-zaihua.css, markdown-components.css, assets/fonts/_sliced
 */`;
}

function composeTheme({ variant, tokensBody, fontCss, markdownCss, componentsCss, overlay, info }) {
  return `${header(variant, info)}

/* ===== 1. 主站设计 token（提取自 fi-tokens.css） ===== */
:root {
${tokensBody}
}

/* ===== 2. 字体（提取自 fi-tokens.css 的 @font-face） ===== */
${fontCss}

/* ===== 3. 主站 Markdown 样式（提取自 markdown-zaihua.css，#currentAnchor → #write） ===== */
${markdownCss.trim()}

/* ===== 4. 公共 Markdown 组件（提取自 markdown-components.css，#currentAnchor → #write） ===== */
${componentsCss.trim()}

/* ===== 5. Typora 适配层（scripts/typora-overlay.css） ===== */
${overlay.trim()}
`;
}

function syncFonts(files, fontSourceDir, targetFontsDir) {
  mkdirSync(targetFontsDir, { recursive: true });
  const expected = new Set(files);
  for (const existing of readdirSync(targetFontsDir)) {
    if (!expected.has(existing)) {
      rmSync(join(targetFontsDir, existing), { force: true });
    }
  }
  for (const file of files) {
    const src = join(fontSourceDir, file);
    if (!existsSync(src)) {
      throw new Error(`缺少主站字体文件: ${src}`);
    }
    copyFileSync(src, join(targetFontsDir, file));
  }
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log('Usage: node scripts/build-theme.mjs [--source <FlowersInkV2 repo>]');
    console.log('Default source: $FLOWERSINKV2_DIR or ../FlowersInkV2');
    return;
  }

  const sourceDir = resolve(
    args.source || process.env.FLOWERSINKV2_DIR || join(REPO_ROOT, '..', 'FlowersInkV2'),
  );
  const tokensPath = join(sourceDir, 'src/app/common_ui/css/fi-tokens.css');
  const markdownPath = join(sourceDir, 'src/app/common_ui/css/markdown-zaihua.css');
  const componentsPath = join(sourceDir, 'src/app/common_ui/css/markdown-components.css');
  const fontSourceDir = join(sourceDir, 'src/assets/fonts/_sliced');
  const overlayPath = join(REPO_ROOT, 'scripts/typora-overlay.css');

  for (const file of [tokensPath, markdownPath, componentsPath, overlayPath]) {
    if (!existsSync(file)) fail(`找不到输入文件: ${file}`);
  }
  if (!existsSync(fontSourceDir)) fail(`找不到主站字体目录: ${fontSourceDir}`);

  const tokensCss = readFileSync(tokensPath, 'utf8');
  const sourceMarkdownCss = readFileSync(markdownPath, 'utf8');
  const sourceComponentsCss = readFileSync(componentsPath, 'utf8');
  const overlaySource = readFileSync(overlayPath, 'utf8');

  const lightBody = extractBlock(
    tokensCss,
    /:root\s*,\s*\[data-fi-preview-theme=['"]light['"]\]\s*\{/,
    '明亮主题 token',
  );
  const darkBody = extractBlock(
    tokensCss,
    /:root\[data-theme=['"]dark['"]\]\s*,\s*\[data-fi-preview-theme=['"]dark['"]\]\s*\{/,
    '暗色主题 token',
  );

  const { css: fontCss, files: fontFiles } = extractFontFaces(tokensCss);

  const mapAnchor = (css) =>
    css
      .replace(/#currentAnchor\.article-markdown\b/g, '#write')
      .replace(/#currentAnchor\b/g, '#write');

  const markdownCss = mapAnchor(sourceMarkdownCss);
  const componentsCss = mapAnchor(sourceComponentsCss);

  const codeHighlight = buildCodeHighlight(sourceMarkdownCss);
  if (!overlaySource.includes('/* @@CODE_HIGHLIGHT@@ */')) {
    fail('typora-overlay.css 缺少 /* @@CODE_HIGHLIGHT@@ */ 占位符');
  }
  const overlay = overlaySource.replace('/* @@CODE_HIGHLIGHT@@ */', codeHighlight);

  const info = gitInfo(sourceDir);
  // 主站暗色块只覆盖颜色 / 阴影 / 渐变，字体、间距等结构 token 只在明亮块里定义；
  // Typora 一次只能加载一个主题文件，所以暗色主题要把明亮块作为结构基底再叠加暗色覆盖。
  const darkTokensBody = `${lightBody}

/* ── 暗色覆盖（fi-tokens.css 的 :root[data-theme='dark'] 块） ── */
${darkBody}`;
  const outputs = [
    {
      file: 'flowersink.css',
      variant: 'light',
      tokensBody: lightBody,
    },
    {
      file: 'flowersink-dark.css',
      variant: 'dark',
      tokensBody: darkTokensBody,
    },
  ];

  for (const out of outputs) {
    const css = composeTheme({
      variant: out.variant,
      tokensBody: out.tokensBody,
      fontCss,
      markdownCss,
      componentsCss,
      overlay,
      info,
    });
    writeFileSync(join(REPO_ROOT, out.file), css, 'utf8');
    console.log(`[build-theme] wrote ${out.file} (${Buffer.byteLength(css)} bytes)`);
  }

  syncFonts(fontFiles, fontSourceDir, join(REPO_ROOT, 'flowersink/fonts'));
  console.log(
    `[build-theme] synced ${fontFiles.length} font files into flowersink/fonts/`,
  );
  console.log(
    `[build-theme] source: ${sourceDir} @ ${info.commit}${info.dirty ? ' (dirty)' : ''}`,
  );
}

try {
  main();
} catch (error) {
  fail(error.message);
}
