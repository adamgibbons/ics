// @ts-check
import { expect } from 'chai'
import { it } from 'mocha'
import { createEvent } from '../src'

it('writes the supplied event timestamp to DTSTAMP', () => {
  /** @type {import('..').EventAttributes} */
  const event = {
    start: [2024, 1, 15, 12, 0],
    duration: { hours: 1 },
    timestamp: Date.UTC(2024, 0, 10, 8, 30, 45)
  }

  const { error, value } = createEvent(event)
  expect(error).to.be.null
  expect(value.split('\r\n')).to.include('DTSTAMP:20240110T083045Z')
})
