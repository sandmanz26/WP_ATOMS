import type { Meta, StoryObj } from '@storybook/react'

const meta: Meta = { title: 'Components/About' }
export default meta
export const About: StoryObj = {
  render: () => (
    <div style={{ maxWidth: 640, lineHeight: '22px' }}>
      <h2>Components</h2>
      <p>One entry per component. Each variant shows how one module draws it in production, at 100% and whole; the production screenshot it was rebuilt from is under the Docs tab. Source: Figma "Screen Compare", page "Component Compare" (290:2).</p>
    </div>
  ),
}
