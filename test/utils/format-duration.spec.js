import { expect } from 'chai'
import { createEvent } from '../../src'

describe('duration serialization', () => {
  const cases = [
    ['days only', { days: 1 }, 'P1D'],
    ['weeks only', { weeks: 2 }, 'P2W'],
    ['days with zero time fields', { days: 2, hours: 0, minutes: 0, seconds: 0 }, 'P2D'],
    ['time only', { hours: 1, minutes: 15, seconds: 30 }, 'PT1H15M30S'],
    ['days and time', { days: 1, hours: 2, minutes: 30 }, 'P1DT2H30M'],
    ['hours and seconds', { hours: 1, seconds: 30 }, 'PT1H0M30S'],
    ['hours, zero minutes and seconds', { hours: 1, minutes: 0, seconds: 30 }, 'PT1H0M30S'],
    ['days, hours and seconds as in the RFC example', { days: 15, hours: 5, seconds: 20 }, 'P15DT5H0M20S'],
    ['weeks and days', { weeks: 1, days: 2 }, 'P9D'],
    ['weeks and hours', { weeks: 1, hours: 2 }, 'P7DT2H'],
    ['weeks and minutes', { weeks: 1, minutes: 15 }, 'P7DT15M'],
    ['weeks and seconds', { weeks: 1, seconds: 30 }, 'P7DT30S'],
    ['weeks, days and time', { weeks: 2, days: 1, hours: 3, minutes: 4, seconds: 5 }, 'P15DT3H4M5S'],
    ['weeks, hours and seconds', { weeks: 1, hours: 1, seconds: 30 }, 'P7DT1H0M30S'],
    ['weeks with zero days and time fields', { weeks: 1, days: 0, hours: 0, minutes: 0, seconds: 0 }, 'P1W']
  ]

  for (const [name, duration, expected] of cases) {
    it(`writes an event duration with ${name}`, () => {
      const { error, value } = createEvent({
        start: duration.hours || duration.minutes || duration.seconds ? [2026, 9, 22, 12, 0] : [2026, 9, 22],
        duration
      })

      expect(error).to.be.null
      expect(value.split('\r\n')).to.include(`DURATION:${expected}`)
    })

    it(`writes an alarm repeat duration with ${name}`, () => {
      const { error, value } = createEvent({
        start: [2026, 9, 22, 12, 0],
        alarms: [{ action: 'display', description: 'Reminder', trigger: { minutes: 15 }, repeat: 1, duration }]
      })

      expect(error).to.be.null
      expect(value.split('\r\n')).to.include(`DURATION:${expected}`)
    })

    for (const before of [true, false]) {
      it(`writes an alarm ${before ? 'before' : 'after'} the event with ${name}`, () => {
        const { error, value } = createEvent({
          start: [2026, 9, 22, 12, 0],
          alarms: [{ action: 'display', description: 'Reminder', trigger: { ...duration, before } }]
        })

        expect(error).to.be.null
        expect(value.split('\r\n')).to.include(`TRIGGER:${before ? '-' : ''}${expected}`)
      })
    }
  }

  it('adds weeks to days as numbers when an alarm trigger has string values', () => {
    const { error, value } = createEvent({
      start: [2026, 9, 22, 12, 0],
      alarms: [{ action: 'display', description: 'Reminder', trigger: { weeks: '1', days: '2', before: true } }]
    })

    expect(error).to.be.null
    expect(value.split('\r\n')).to.include('TRIGGER:-P9D')
  })

  for (const trigger of [{ seconds: 0 }, { hours: 0, minutes: 0, seconds: 0 }, {}]) {
    it(`writes a zero alarm offset for ${JSON.stringify(trigger)}`, () => {
      const { error, value } = createEvent({
        start: [2026, 9, 22, 12, 0],
        alarms: [{ action: 'display', description: 'Reminder', trigger }]
      })

      expect(error).to.be.null
      expect(value.split('\r\n')).to.include('TRIGGER:PT0S')
    })
  }
})
