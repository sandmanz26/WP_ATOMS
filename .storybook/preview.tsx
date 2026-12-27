import type { Preview } from '@storybook/react'
import { ConfigProvider } from 'antd'
import { appTheme } from '../src/theme'
import '../src/index.css'

const preview: Preview = {
  parameters: { layout: 'padded', controls: { expanded: true }, options: { storySort: { order: ['Components', ['About', '*']], method: 'alphabetical' } } },
  decorators: [(Story) => <ConfigProvider theme={appTheme}><Story /></ConfigProvider>],
}
export default preview
