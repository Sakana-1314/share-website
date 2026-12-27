import type { ConfigRepository } from '../types/github';

/** owner/repo */
export const repositoryPath = (repo: ConfigRepository) => `${repo.owner}/${repo.repo}`;

export const repositoryUrl = (repo: ConfigRepository) => `https://github.com/${repositoryPath(repo)}`;

export const releasesUrl = (repo: ConfigRepository) => `${repositoryUrl(repo)}/releases`;

export const ownerUrl = (repo: ConfigRepository) => `https://github.com/${repo.owner}`;

export const cloneUrl = (repo: ConfigRepository) => `${repositoryUrl(repo)}.git`;

export const openExternal = (url: string) => {
  window.open(url, '_blank', 'noopener,noreferrer');
};

/**
 * 写入剪贴板。Clipboard API 不可用（非安全上下文、旧浏览器）时退回 execCommand。
 */
export const copyText = async (text: string): Promise<boolean> => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 继续尝试回退方案
  }

  try {
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.top = '-9999px';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    const copied = document.execCommand('copy');
    field.remove();
    return copied;
  } catch {
    return false;
  }
};
