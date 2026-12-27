import type { GitHubAsset } from '../types/github';
import type { ArchId, PlatformId } from './platformDetect';

export type TargetProfile = {
  platform: PlatformId;
  arch: ArchId;
};

export type AssetKind = 'installer' | 'archive' | 'source' | 'other';

export type RankedAsset = {
  asset: GitHubAsset;
  recommended: boolean;
  /** 推荐理由，用于 hover 提示；非推荐为 null */
  hint: string | null;
};

const INSTALLER_EXT = /\.(?:exe|msi|msix|appx|dmg|pkg|deb|rpm|appimage|apk|aab|ipa|flatpak|snap)$/i;
const ARCHIVE_EXT = /\.(?:zip|7z|tar|tar\.gz|tgz|tar\.xz|txz|tar\.zst|tar\.bz2|rar)$/i;

/** 源码、调试符号、校验文件都不该参与推荐 */
const NOISE = /(?:^|[^a-z])(?:sha256|sha512|sha1|checksums?|md5|sig|asc|zsync|symbols?|pdb|pdbx|debug|dsym|src|source|sources|license|readme|changelog)(?:[^a-z]|$)/i;

const PLATFORM_TOKENS: ReadonlyArray<readonly [Exclude<PlatformId, 'unknown'>, RegExp]> = [
  // 顺序重要：先判定更具体的移动端，否则 apk / ipa 会被 linux / macos 抢走
  ['android', /(?:^|[^a-z])(?:android|apk|aab)(?:[^a-z]|$)/i],
  ['ios', /(?:^|[^a-z])(?:ios|ipa|iphone|ipad)(?:[^a-z]|$)/i],
  ['macos', /(?:^|[^a-z])(?:macos|mac|osx|darwin|apple|dmg|pkg)(?:[^a-z]|$)/i],
  ['windows', /(?:^|[^a-z])(?:windows|win|win32|win64|msi|msix|exe)(?:[^a-z]|$)/i],
  ['linux', /(?:^|[^a-z])(?:linux|ubuntu|debian|appimage|deb|rpm)(?:[^a-z]|$)/i],
];

const detectAssetPlatform = (name: string): PlatformId => {
  for (const [platform, pattern] of PLATFORM_TOKENS) {
    if (pattern.test(name)) {
      return platform;
    }
  }

  return 'unknown';
};

/**
 * 注意 win32 / win64 在 Electron 产物里表示「平台」而不是位宽，
 * 所以位宽只认显式写法；x86_64 一定要先于 x86 判断。
 */
const detectAssetArch = (name: string): ArchId => {
  if (/(?:arm64|aarch64|arm64e|apple[-\s_]?silicon)/i.test(name)) {
    return 'arm64';
  }

  if (/(?:x64|x86[_-]?64|amd64|win64|64[-\s]?bit)/i.test(name)) {
    return 'x64';
  }

  if (/(?:universal2?|fat[-\s]?binary|all[-\s]?arch)/i.test(name)) {
    return 'universal';
  }

  if (/(?:i[3-6]86|ia32|32[-\s]?bit|(?:^|[^a-z0-9])x86(?:[^a-z0-9]|$))/i.test(name)) {
    return 'x86';
  }

  return 'unknown';
};

const getKind = (name: string): AssetKind => {
  if (NOISE.test(name)) {
    return 'source';
  }

  if (INSTALLER_EXT.test(name)) {
    return 'installer';
  }

  if (ARCHIVE_EXT.test(name)) {
    return 'archive';
  }

  return 'other';
};

/** 同一系统里不同封装形式的顺手程度：安装包 > 直接运行的镜像 > 压缩包 */
const FORMAT_BONUS: ReadonlyArray<readonly [RegExp, number]> = [
  [/\.(?:msi|msix)$/i, 6],
  [/setup.*\.exe$/i, 6],
  [/\.exe$/i, 5],
  [/\.dmg$/i, 6],
  [/\.pkg$/i, 5],
  [/\.appimage$/i, 6],
  [/\.deb$/i, 5],
  [/\.rpm$/i, 4],
  [/\.apk$/i, 6],
  [/\.ipa$/i, 6],
  [/portable|standalone|no[-\s_]?install/i, 2],
  [/\.zip$/i, 1],
];

const formatBonus = (name: string) => {
  let bonus = 0;
  for (const [pattern, value] of FORMAT_BONUS) {
    if (pattern.test(name)) {
      bonus = Math.max(bonus, value);
    }
  }

  return bonus;
};

const PLATFORM_LABEL: Record<PlatformId, string> = {
  windows: 'Windows',
  macos: 'macOS',
  linux: 'Linux',
  android: 'Android',
  ios: 'iOS',
  unknown: '当前系统',
};

const ARCH_LABEL: Record<ArchId, string> = {
  x64: 'x64',
  arm64: 'ARM64',
  x86: 'x86',
  universal: '通用',
  unknown: '',
};

const platformAllows = (assetPlatform: PlatformId, target: PlatformId) => {
  if (target === 'unknown') {
    return true;
  }

  // 没有平台标记的通用产物（如 x64.zip）在目标平台下仍可能可用
  return assetPlatform === 'unknown' || assetPlatform === target;
};

/**
 * 3 = 架构完全一致，2 = universal，1 = 未标注，0 = 架构不一致。
 * 架构不一致的产物只有在「这就是唯一可选」时才会被推荐。
 */
const archTier = (assetArch: ArchId, target: ArchId): number => {
  if (assetArch === 'universal') {
    return 2;
  }

  if (target === 'unknown' || assetArch === 'unknown') {
    return 1;
  }

  return assetArch === target ? 3 : 0;
};

export const rankAssets = (assets: GitHubAsset[], target: TargetProfile): RankedAsset[] => {
  const evaluated = assets.map((asset) => {
    const facts = {
      platform: detectAssetPlatform(asset.name),
      arch: detectAssetArch(asset.name),
      kind: getKind(asset.name),
    };
    const allowed = platformAllows(facts.platform, target.platform);
    const tier = archTier(facts.arch, target.arch);

    return {
      asset,
      facts,
      allowed,
      tier,
      score: (allowed ? 100 : 0) + tier * 10 + formatBonus(asset.name),
    };
  });

  const allowed = evaluated.filter((entry) => entry.allowed && entry.facts.kind !== 'source');
  const bestTier = allowed.length ? Math.max(...allowed.map((entry) => entry.tier)) : 0;
  const atBestTier = allowed.filter((entry) => entry.tier === bestTier);
  const preferredKind = atBestTier.some((entry) => entry.facts.kind === 'installer')
    ? 'installer'
    : atBestTier.some((entry) => entry.facts.kind === 'archive')
      ? 'archive'
      : null;
  // 系统未知时宁可不猜，避免给出错误推荐
  const canRecommend = target.platform !== 'unknown' && preferredKind !== null;

  const describe = (entry: (typeof evaluated)[number]) => {
    if (!canRecommend || !preferredKind) {
      return null;
    }

    if (entry.facts.kind !== preferredKind || entry.tier !== bestTier) {
      return null;
    }

    const arch = ARCH_LABEL[target.arch];
    if (entry.tier === 3 && arch) {
      return `匹配 ${PLATFORM_LABEL[target.platform]} · ${arch}`;
    }

    if (entry.tier === 2) {
      return `匹配 ${PLATFORM_LABEL[target.platform]} · 通用架构`;
    }

    return `匹配 ${PLATFORM_LABEL[target.platform]}（该版本未细分架构）`;
  };

  return evaluated
    .sort((first, second) => (
      second.score - first.score || first.asset.name.localeCompare(second.asset.name)
    ))
    .map((entry) => ({
      asset: entry.asset,
      recommended: Boolean(
        canRecommend && entry.allowed && entry.facts.kind === preferredKind && entry.tier === bestTier,
      ),
      hint: describe(entry),
    }));
};
