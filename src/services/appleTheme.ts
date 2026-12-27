import type { GlobalThemeOverrides } from 'naive-ui';

/**
 * 颜色取自 Apple HIG 的语义色（见 apple-design · tokens.md）。
 * 组件库只作为底座，语义仍用 Apple 的名字：label / separator / background 等。
 */
const FONT_FAMILY = [
  '-apple-system',
  'BlinkMacSystemFont',
  '"SF Pro Text"',
  '"Segoe UI"',
  '"PingFang SC"',
  '"Hiragino Sans GB"',
  '"Microsoft YaHei"',
  'Roboto',
  '"Helvetica Neue"',
  'Arial',
  'sans-serif',
].join(', ');

const COMMON = {
  fontFamily: FONT_FAMILY,
  fontSize: '14px',
  fontSizeMedium: '14px',
  fontSizeSmall: '12px',
  fontSizeLarge: '16px',
  borderRadius: '10px',
  borderRadiusSmall: '8px',
  heightMedium: '34px',
  heightSmall: '28px',
  lineHeight: '1.45',
  fontWeightStrong: '600',
};

const LIGHT = {
  primaryColor: '#0071ec',
  primaryColorHover: '#1a7ff0',
  primaryColorPressed: '#0060cc',
  primaryColorSuppl: '#0071ec',
  infoColor: '#007aff',
  infoColorHover: '#1a86ff',
  infoColorPressed: '#0068d9',
  successColor: '#34c759',
  warningColor: '#ff9500',
  errorColor: '#ff3b30',
  textColorBase: '#000000',
  textColor1: '#000000',
  textColor2: 'rgba(60, 60, 67, 0.73)',
  textColor3: 'rgba(60, 60, 67, 0.6)',
  textColorDisabled: 'rgba(60, 60, 67, 0.3)',
  placeholderColor: 'rgba(60, 60, 67, 0.76)',
  borderColor: 'rgba(60, 60, 67, 0.29)',
  dividerColor: 'rgba(60, 60, 67, 0.18)',
  bodyColor: '#f2f2f7',
  cardColor: '#ffffff',
  modalColor: '#ffffff',
  popoverColor: '#ffffff',
  tableColor: '#ffffff',
  actionColor: '#f2f2f7',
  tagColor: 'rgba(120, 120, 128, 0.12)',
  inputColor: 'rgba(120, 120, 128, 0.12)',
  hoverColor: 'rgba(120, 120, 128, 0.08)',
  boxShadow1: '0 1px 2px rgba(0, 0, 0, 0.06)',
  boxShadow2: '0 12px 40px rgba(0, 0, 0, 0.16), 0 1px 2px rgba(0, 0, 0, 0.08)',
  boxShadow3: '0 20px 56px rgba(0, 0, 0, 0.18)',
};

const DARK = {
  primaryColor: '#0974df',
  primaryColorHover: '#0a84ff',
  primaryColorPressed: '#0064c4',
  primaryColorSuppl: '#0974df',
  infoColor: '#0a84ff',
  infoColorHover: '#3f9eff',
  infoColorPressed: '#0068d9',
  successColor: '#30d158',
  warningColor: '#ff9f0a',
  errorColor: '#ff453a',
  textColorBase: '#ffffff',
  textColor1: '#ffffff',
  textColor2: 'rgba(235, 235, 245, 0.6)',
  textColor3: 'rgba(235, 235, 245, 0.5)',
  textColorDisabled: 'rgba(235, 235, 245, 0.3)',
  placeholderColor: 'rgba(235, 235, 245, 0.6)',
  borderColor: 'rgba(84, 84, 88, 0.6)',
  dividerColor: 'rgba(84, 84, 88, 0.4)',
  bodyColor: '#000000',
  cardColor: '#1c1c1e',
  modalColor: '#1c1c1e',
  popoverColor: '#2c2c2e',
  tableColor: '#1c1c1e',
  actionColor: '#2c2c2e',
  tagColor: 'rgba(120, 120, 128, 0.24)',
  inputColor: 'rgba(120, 120, 128, 0.24)',
  hoverColor: 'rgba(120, 120, 128, 0.16)',
  boxShadow1: '0 1px 2px rgba(0, 0, 0, 0.4)',
  boxShadow2: '0 12px 40px rgba(0, 0, 0, 0.5), 0 1px 2px rgba(0, 0, 0, 0.4)',
  boxShadow3: '0 20px 56px rgba(0, 0, 0, 0.55)',
};

const makeOverrides = (palette: typeof LIGHT | typeof DARK): GlobalThemeOverrides => ({
  common: {
    ...COMMON,
    ...palette,
  },
  Button: {
    borderRadiusMedium: '10px',
    borderRadiusSmall: '8px',
    fontWeight: '590',
    paddingMedium: '0 16px',
    paddingSmall: '0 12px',
    textColorPrimary: '#ffffff',
    textColorHoverPrimary: '#ffffff',
    textColorPressedPrimary: '#ffffff',
    textColorFocusPrimary: '#ffffff',
  },
  Card: {
    borderRadius: '22px',
    paddingMedium: '18px 20px',
    titleFontSizeMedium: '20px',
    titleFontWeight: '600',
  },
  Collapse: {
    titlePadding: '12px 0',
    titleFontSize: '15px',
    titleFontWeight: '600',
    fontSize: '14px',
  },
  Tag: {
    borderRadius: '7px',
    heightSmall: '20px',
    fontSizeSmall: '12px',
    fontWeightStrong: '600',
  },
  Alert: {
    borderRadius: '12px',
    padding: '12px 14px',
  },
  Input: {
    borderRadius: '10px',
    color: palette.inputColor,
    colorFocus: palette.inputColor,
    border: '1px solid transparent',
    borderFocus: '1px solid transparent',
    boxShadowFocus: `0 0 0 3px ${palette === DARK ? 'rgba(10, 132, 255, 0.45)' : 'rgba(0, 122, 255, 0.3)'}`,
    paddingMedium: '0 12px',
  },
  Skeleton: {
    borderRadius: '8px',
  },
  Pagination: {
    itemBorderRadius: '8px',
    itemSizeMedium: '32px',
  },
  Message: {
    borderRadius: '12px',
    padding: '10px 14px',
  },
});

export const appleLightOverrides: GlobalThemeOverrides = makeOverrides(LIGHT);

export const appleDarkOverrides: GlobalThemeOverrides = makeOverrides(DARK);
