import type { Meta, StoryObj } from '@storybook/react'
import dayjs from 'dayjs'
import { Field, FixedDatePicker, Root, SHOT_DAY, reference } from './parts/a-pickers'
import { VariantGrid } from './parts/a-all'

const meta: Meta = {
  title: 'Components/Date picker',
  parameters: {
    docs: {
      description: {
        component:
          'Date picker: picks a single date (or a month, with `picker="month"`) in a form field. ' +
          'One component; the variants show how each module draws it (Fleet create empty, Fleet month, Employees edit filled, Trips create with the panel open).',
      },
    },
  },
}
export default meta
type S = StoryObj

const fleet = () => (
  <Root w={360}>
    <Field label="Registration Date" required>
      <FixedDatePicker placeholder="Select date" style={{ width: '100%' }} />
    </Field>
  </Root>
)

const fleetMonth = () => (
  <Root w={360}>
    <Field label="Purchase Date" required>
      <FixedDatePicker picker="month" placeholder="Select month" style={{ width: '100%' }} />
    </Field>
  </Root>
)

const employeesFilled = () => (
  <Root w={348}>
    <Field label="Date of Birth" required>
      <FixedDatePicker value={dayjs('2026-12-01')} format="DD MMM YYYY" style={{ width: '100%' }} />
    </Field>
  </Root>
)

// Trips create date field, focused with its panel open (Dec 2026; dates before today, 22 Dec 2026, disabled;
// today outlined). Production opened it upward for lack of room below; here it opens downward with room
// reserved so the whole panel shows. The screenshot crops the field's label off.
const tripsPanelOpen = () => (
  <Root w={302} popupRoom={360}>
    <Field>
      <FixedDatePicker
        open
        autoFocus
        placeholder=""
        placement="bottomLeft"
        defaultPickerValue={SHOT_DAY}
        disabledDate={(d) => d.isBefore(SHOT_DAY, 'day')}
        style={{ width: '100%' }}
      />
    </Field>
  </Root>
)

/** Fleet › Create — Registration Date, empty. */
export const Fleet: S = { name: 'Fleet', parameters: reference('01-date-picker-fleet-create-date@2x.png'), render: fleet }

/** Fleet › Create — Purchase Date: the same picker in month mode. */
export const FleetMonth: S = { name: 'Fleet (month)', parameters: reference('01b-month-picker-fleet-create-month@2x.png'), render: fleetMonth }

/** Employees › Edit — Date of Birth, filled. */
export const EmployeesFilled: S = { name: 'Employees (filled)', parameters: reference('01-date-picker-filled-employees-edit@2x.png', 0.965), render: employeesFilled }

/** Trips › Create — date field with its calendar panel open. */
export const TripsPanelOpen: S = { name: 'Trips (panel open)', parameters: reference('01-date-picker-panel-trips-create@2x.png', 0.95), render: tripsPanelOpen }

export const AllVariants: S = {
  name: 'All variants',
  parameters: { docs: { description: { story: 'Every variant side by side, each at 100% and the same as its own story.' } } },
  render: () => (
    <VariantGrid
      items={[
        { caption: 'Fleet', node: fleet() },
        { caption: 'Fleet (month)', node: fleetMonth() },
        { caption: 'Employees (filled)', node: employeesFilled() },
        { caption: 'Trips (panel open)', node: tripsPanelOpen() },
      ]}
    />
  ),
}
