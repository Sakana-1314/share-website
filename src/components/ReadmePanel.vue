<script setup lang="ts">
import { computed } from 'vue';
import { NEmpty, NIcon } from 'naive-ui';
import { BookOpen } from '@lucide/vue';
import DOMPurify from 'dompurify';
import { marked } from 'marked';
import type { GitHubRepository } from '../types/github';

const props = defineProps<{
  markdown: string | null;
  repository: GitHubRepository;
  branch?: string;
}>();

const EXTERNAL_LINK = /^(?:https?:|mailto:|tel:)/i;
const HAS_PROTOCOL = /^[a-z][a-z\d+.-]*:/i;
/** GitHub 用 #gh-dark-mode-only / #gh-light-mode-only 标记主题专用图片，取文件时要去掉 */
const MODE_ONLY_HASH = /#gh-(?:dark|light)-mode-only$/i;
const GITHUB_BLOB = /^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/(?:blob|raw)\/(.+)$/i;

const normalizeRelativePath = (href: string) => {
  const [pathAndQuery, hash = ''] = href.split('#');
  const [path, query = ''] = pathAndQuery.split('?');
  const segments: string[] = [];

  path.split('/').forEach((part) => {
    if (!part || part === '.') {
      return;
    }

    if (part === '..') {
      segments.pop();
      return;
    }

    segments.push(part);
  });

  return [
    segments.join('/'),
    query ? `?${query}` : '',
    hash ? `#${hash}` : '',
  ].join('');
};

const resolveReadmeLink = (href: string) => {
  const trimmed = href.trim();
  const fullName = props.repository.full_name;
  const repositoryUrl = `https://github.com/${fullName}`;
  const branch = props.branch || props.repository.default_branch;

  if (!trimmed) {
    return null;
  }

  if (EXTERNAL_LINK.test(trimmed)) {
    return trimmed;
  }

  if (HAS_PROTOCOL.test(trimmed)) {
    return null;
  }

  if (trimmed.startsWith('#')) {
    return `${repositoryUrl}${trimmed}`;
  }

  if (trimmed.startsWith(`/${fullName}/`)) {
    return `https://github.com${trimmed}`;
  }

  const path = normalizeRelativePath(trimmed.replace(/^\/+/, ''));
  return path ? `${repositoryUrl}/blob/${branch}/${path}` : repositoryUrl;
};

const resolveImageSrc = (src: string) => {
  const trimmed = src.trim().replace(MODE_ONLY_HASH, '');
  const fullName = props.repository.full_name;
  const branch = props.branch || props.repository.default_branch;

  if (!trimmed) {
    return null;
  }

  // github.com/o/r/blob|raw/... 是网页地址，图片要换成 raw 才能直接显示
  const blob = trimmed.match(GITHUB_BLOB);
  if (blob) {
    return `https://raw.githubusercontent.com/${blob[1]}/${blob[2]}/${blob[3]}`;
  }

  if (EXTERNAL_LINK.test(trimmed)) {
    return trimmed;
  }

  if (trimmed.startsWith('//')) {
    return `https:${trimmed}`;
  }

  if (HAS_PROTOCOL.test(trimmed)) {
    return null;
  }

  // 以 / 开头的是仓库内绝对路径（相对仓库根），否则是相对 README 所在目录
  const path = normalizeRelativePath(trimmed.replace(/^\/+/, ''));
  return path ? `https://raw.githubusercontent.com/${fullName}/${branch}/${path}` : null;
};

/** srcset 是「地址 + 描述符」的逗号列表，逐项解析 */
const rewriteSrcset = (value: string | null) => {
  if (!value) {
    return null;
  }

  const entries = value.split(',').map((entry) => {
    const parts = entry.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) {
      return null;
    }

    const [url, ...descriptors] = parts;
    const resolved = resolveImageSrc(url);
    return resolved ? [resolved, ...descriptors].join(' ') : null;
  }).filter((entry): entry is string => Boolean(entry));

  return entries.length ? entries.join(', ') : null;
};

const rewriteImageSource = (element: Element) => {
  const src = element.getAttribute('src');
  const nextSrc = src ? resolveImageSrc(src) : null;
  if (nextSrc) {
    element.setAttribute('src', nextSrc);
  }

  const srcset = rewriteSrcset(element.getAttribute('srcset'));
  if (srcset) {
    element.setAttribute('srcset', srcset);
  }
};

const rewriteLinks = (html: string) => {
  const template = document.createElement('template');
  template.innerHTML = html;

  template.content.querySelectorAll('a').forEach((link) => {
    const href = link.getAttribute('href');
    const nextHref = href ? resolveReadmeLink(href) : null;

    if (!nextHref) {
      link.removeAttribute('href');
      link.classList.add('markdown-disabled-link');
      return;
    }

    link.setAttribute('href', nextHref);
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noreferrer noopener');
  });

  // <picture> 用 <source srcset> 选图；只改 img 的话 source 仍是本站相对路径，会 404
  template.content.querySelectorAll('source').forEach((source) => {
    rewriteImageSource(source);
  });

  template.content.querySelectorAll('img').forEach((img) => {
    rewriteImageSource(img);
  });

  return template.innerHTML;
};

const rendered = computed(() => {
  if (!props.markdown) {
    return '';
  }

  const html = marked.parse(props.markdown, { async: false }) as string;
  return rewriteLinks(DOMPurify.sanitize(html));
});
</script>

<template>
  <section class="panel readme-panel">
    <div class="panel-title">
      <NIcon :component="BookOpen" />
      <span>自述文件</span>
    </div>

    <article v-if="rendered" class="markdown-body" v-html="rendered" />
    <NEmpty v-else size="small" description="未能读取 README" />
  </section>
</template>
