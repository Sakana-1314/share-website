const APPEARANCE_KEY = 'misaka-downloads.appearance';

export type Appearance = 'light' | 'dark';

const getStorage = () => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

export const systemAppearance = (): Appearance => (
  window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
);

export const getStoredAppearance = (): Appearance | null => {
  const value = getStorage()?.getItem(APPEARANCE_KEY);
  return value === 'light' || value === 'dark' ? value : null;
};

export const setStoredAppearance = (value: Appearance | null) => {
  const storage = getStorage();
  if (!storage) {
    return;
  }

  if (value) {
    storage.setItem(APPEARANCE_KEY, value);
  } else {
    storage.removeItem(APPEARANCE_KEY);
  }
};

/** 手动选择优先，否则跟随系统 */
export const resolveAppearance = (): Appearance => getStoredAppearance() ?? systemAppearance();
