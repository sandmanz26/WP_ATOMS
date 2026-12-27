import type { Meta, StoryObj } from '@storybook/react'
import { TimePicker } from 'antd'
import { Field, Root, reference } from './parts/a-pickers'

const meta: Meta = {
  title: 'Components/Time picker',
  parameters: {
    docs: {
      description: {
        component:
          'Time picker: picks a time of day in a form field (12-hour, hh / mm / AM-PM columns, "Now" footer). ' +
          'Only Trips uses it in the screenshots; the variant shows how that module draws it.',
      },
    },
  },
}
export default meta

// Trips create "Start Time" focused with its 12-hour panel open (hh / mm / AM-PM, "Now" footer, no OK).
/** Trips › Create — Start Time with its panel open. */
export const TripsPanelOpen: StoryObj = {
  name: 'Trips (panel open)',
  parameters: reference('02-time-picker-panel-trips-create@2x.png', 0.95),
  render: () => (
    <Root w={302} popupRoom={280}>
      <Field label="Start Time" required>
        <TimePicker
          open
          autoFocus
          use12Hours
          format="hh:mm A"
          needConfirm={false}
          placeholder=""
          placement="bottomLeft"
          style={{ width: '100%' }}
        />
      </Field>
    </Root>
  ),
}
