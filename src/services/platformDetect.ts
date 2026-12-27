export type PlatformId = 'windows' | 'macos' | 'linux' | 'android' | 'ios' | 'unknown';

export type ArchId = 'x64' | 'arm64' | 'x86' | 'universal' | 'unknown';

// userAgentData is Chromium-only and not reliably in lib.dom — use a local structural type.
type NavigatorWithUAData = Navigator & {
  userAgentData?: {
    platform: string;
    getHighEntropyValues?: (hints: string[]) => Promise<{
      architecture?: string;
      bitness?: string;
    }>;
  };
};

const isLikelyIPadOS = () => {
  const ua = navigator.userAgent;
  return navigator.maxTouchPoints > 1 && /macintosh|mac os/i.test(ua);
};

const matchMobileTokens = (text: string): PlatformId | null => {
  if (text.includes('android')) {
    return 'android';
  }
  if (text.includes('iphone') || text.includes('ipod') || text.includes('ipad')) {
    return 'ios';
  }
  return null;
};

const matchDesktopTokens = (text: string): PlatformId | null => {
  if (text.includes('win')) {
    return 'windows';
  }
  if (text.includes('mac')) {
    return isLikelyIPadOS() ? 'ios' : 'macos';
  }
  if (text.includes('linux')) {
    return 'linux';
  }
  return null;
};

export const detectPlatform = (): PlatformId => {
  const uaData = (navigator as NavigatorWithUAData).userAgentData;
  if (uaData?.platform) {
    const platform = uaData.platform.toLowerCase();
    const mobile = matchMobileTokens(platform);
    if (mobile) {
      return mobile;
    }
    const desktop = matchDesktopTokens(platform);
    if (desktop) {
      return desktop;
    }
  }

  const ua = navigator.userAgent.toLowerCase();
  const uaMobile = matchMobileTokens(ua);
  if (uaMobile) {
    return uaMobile;
  }
  const uaDesktop = matchDesktopTokens(ua);
  if (uaDesktop) {
    return uaDesktop;
  }

  const platform = navigator.platform?.toLowerCase() || '';
  const navMobile = matchMobileTokens(platform);
  if (navMobile) {
    return navMobile;
  }
  const navDesktop = matchDesktopTokens(platform);
  if (navDesktop) {
    return navDesktop;
  }

  return 'unknown';
};

export const PLATFORM_PREFERENCE_OPTIONS = [
  { label: '自动检测', value: 'auto' },
  { label: 'Windows', value: 'windows' },
  { label: 'macOS', value: 'macos' },
  { label: 'Linux', value: 'linux' },
  { label: 'Android', value: 'android' },
  { label: 'iOS', value: 'ios' },
] as const;

export const getPlatformOptions = () => (
  PLATFORM_PREFERENCE_OPTIONS.map((option) => ({
    label: option.label,
    value: option.value,
  }))
);

/**
 * 架构无法像系统那样可靠地同步读取：
 * Chromium 的 UA 里不再带位宽，只能走 userAgentData 的高熵值（异步）。
 * Safari / Firefox 一律返回 unknown，此时推荐只按系统打分。
 */
export const detectArch = async (): Promise<ArchId> => {
  const uaData = (navigator as NavigatorWithUAData).userAgentData;

  try {
    const values = await uaData?.getHighEntropyValues?.(['architecture', 'bitness']);
    if (values?.architecture) {
      if (values.architecture === 'arm') {
        return 'arm64';
      }

      if (values.architecture === 'x86') {
        return values.bitness === '32' ? 'x86' : 'x64';
      }
    }
  } catch {
    // 高熵值被权限策略拒绝时继续用 UA 兜底
  }

  const ua = navigator.userAgent.toLowerCase();
  if (/arm64|aarch64/.test(ua)) {
    return 'arm64';
  }

  if (/x86_64|amd64|win64|x64/.test(ua)) {
    return 'x64';
  }

  if (/i[3-6]86/.test(ua)) {
    return 'x86';
  }

  return 'unknown';
};

export type ArchPreference = 'auto' | Extract<ArchId, 'x64' | 'arm64'>;

export const getArchOptions = () => [
  { label: '自动检测', value: 'auto' },
  { label: 'x64（Intel / AMD）', value: 'x64' },
  { label: 'ARM64', value: 'arm64' },
];
