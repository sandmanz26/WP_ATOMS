// Sizes measured on the UAT site (knowledge/modules/UAT_SPEC.md); the colours are Ant Design's nearest ones (user, 31 Dec 2026). AppLayout applies it to the
// shell and to every page except Trips, which keeps `appTheme` while its design is being explored.
import type { ThemeConfig } from 'antd'

export const INK = 'rgba(0, 0, 0, 0.88)'
export const MUTED = '#595959'
export const NAVY = 'rgba(0, 0, 0, 0.88)'
export const PAGE_BG = '#f5f5f5'

export const uatTheme: ThemeConfig = {
  inherit: false,
  token: {
    colorPrimary: '#1677ff',
    colorTextBase: '#000000',
    colorText: INK,
    colorTextSecondary: 'rgba(0, 0, 0, 0.65)',
    colorTextTertiary: 'rgba(0, 0, 0, 0.45)',
    colorTextQuaternary: 'rgba(0, 0, 0, 0.25)',
    colorTextHeading: INK,
    colorBorder: '#d9d9d9',
    colorBorderSecondary: '#f0f0f0',
    borderRadius: 6,
    fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
  },
  components: {
    Button: { contentFontSize: 13, borderRadius: 4, borderRadiusSM: 4, primaryShadow: 'none', defaultShadow: 'none', dangerShadow: 'none' },
    Table: {
      headerBg: '#f5f5f5',
      headerColor: 'rgba(0,0,0,0.88)',
      headerSplitColor: 'transparent',
      headerSortActiveBg: '#f5f5f5',
      headerSortHoverBg: '#f0f0f0',
      rowHoverBg: '#fafafa',
      borderColor: '#f0f0f0',
      cellFontSize: 12,
      headerBorderRadius: 8,
    },
    Tag: { defaultBg: '#f5f5f5', defaultColor: INK },
    Menu: {
      itemHeight: 40,
      itemMarginInline: 4,
      itemMarginBlock: 4,
      itemBorderRadius: 8,
      itemPaddingInline: 16,
      iconSize: 14,
      collapsedIconSize: 16,
      iconMarginInlineEnd: 10,
      collapsedWidth: 80,
      itemColor: NAVY,
      itemHoverColor: INK,
      itemHoverBg: 'rgba(0, 0, 0, 0.06)',
      itemSelectedBg: '#e6f4ff',
      itemSelectedColor: '#1677ff',
      subMenuItemBg: 'rgba(0, 0, 0, 0.02)',
      activeBarBorderWidth: 0,
    },
  },
}
