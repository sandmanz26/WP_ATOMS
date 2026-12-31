// App-wide AntD theme. Shared by the app (main.tsx) and Storybook (.storybook/preview.tsx).

import type { ThemeConfig } from 'antd'

export const appTheme: ThemeConfig = {
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 6,
          // UAT production body font: "Helvetica Neue" 16px (UAT_SITE_MAP.md).
          fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
        },
        components: {
          Table: {
            // headerColor matches the Leave module's own Figma table spec
            // (`components/table/component/headercolor`, `rgba(0,0,0,0.88)`)
            // — not an arbitrary gray.
            headerBg: '#fafafa',
            headerColor: 'rgba(0,0,0,0.88)',
            headerSplitColor: '#f0f0f0',
            rowHoverBg: '#f0f5ff',
            borderColor: '#f0f0f0',
          },
          Menu: {
            // Matches the Side Navbar component's own `h-[40px]` item row —
            // was 36, off by 4px against the actual Figma spec.
            itemHeight: 40,
          },
        },
}
