import { theme, type ThemeConfig } from 'antd';

const { darkAlgorithm } = theme;

export const appTheme: ThemeConfig = {
  algorithm: darkAlgorithm,
  token: {
    colorPrimary: '#C9A227',
    colorInfo: '#C9A227',
    colorSuccess: '#3DDC97',
    colorWarning: '#E6B84D',
    colorError: '#FF6B6B',
    colorBgBase: '#0B1220',
    colorBgContainer: 'rgba(18, 28, 48, 0.72)',
    colorBgElevated: '#152238',
    colorBorder: 'rgba(201, 162, 39, 0.28)',
    colorText: '#E8EEF8',
    colorTextSecondary: '#9AA8C7',
    borderRadius: 12,
    fontFamily:
      "'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
  },
  components: {
    Layout: {
      siderBg: 'rgba(10, 16, 30, 0.92)',
      headerBg: 'rgba(12, 20, 36, 0.8)',
      bodyBg: 'transparent',
    },
    Menu: {
      darkItemBg: 'transparent',
      darkSubMenuItemBg: 'transparent',
      darkItemSelectedBg: 'rgba(201, 162, 39, 0.18)',
      darkItemSelectedColor: '#F5D76E',
      darkItemHoverBg: 'rgba(201, 162, 39, 0.1)',
    },
    Card: {
      colorBgContainer: 'rgba(18, 28, 48, 0.55)',
    },
    Table: {
      headerBg: 'rgba(201, 162, 39, 0.08)',
      rowHoverBg: 'rgba(201, 162, 39, 0.06)',
    },
    Button: {
      primaryShadow: '0 0 16px rgba(201, 162, 39, 0.35)',
    },
  },
};
