import dayjs from 'dayjs'

/* The day the sample data of Trips and Fleet lives on. It does not move with the calendar,
   so the screens keep the dates shown in Figma. To move it: change SAMPLE_DAY here and the dates in Figma. */
export const SAMPLE_DAY = '2026-12-31T15:45:00'

const opened = Date.now()

/** "Now" for Trips and Fleet: the sample day, running on from when the app was opened, so new edits stay in order. */
export const sampleNow = () => dayjs(SAMPLE_DAY).add(Date.now() - opened, 'millisecond')
