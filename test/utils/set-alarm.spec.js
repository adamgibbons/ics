import { expect } from 'chai'
import { setAlarm } from '../../src/utils'

describe('utils.setAlarm', () => {
  it('sets an alarm', () => {
    const attributes = {
      repeat: 5,
      description: 'Foo',
      action: 'audio',
      attach: 'ftp://example.com/pub/sounds/bell-01.aud',
      duration: {
        weeks: 1,
        days: 15,
        hours: 3,
        minutes: 4,
        seconds: 50
      },
      trigger: [1997, 2, 17, 6, 30],
      summary: 'Bar baz'
    }
    const alarm = setAlarm(attributes)
    expect(alarm).to.equal([
      `BEGIN:VALARM`,
      `ACTION:AUDIO`,
      `REPEAT:5`,
      `DESCRIPTION:Foo`,
      `DURATION:P22DT3H4M50S`,
      `ATTACH;FMTTYPE=audio/basic:ftp://example.com/pub/sounds/bell-01.aud`,
      `TRIGGER;VALUE=DATE-TIME:19970217T063000Z`,
      `SUMMARY:Bar baz`,
      `END:VALARM`,
      ``
    ].join('\r\n'))
  })

  it('escapes TEXT special characters in description and summary', () => {
    const alarm = setAlarm({
      action: 'display',
      trigger: [1997, 2, 17, 6, 30],
      description: 'Buy milk, eggs; pay \\ now',
      summary: 'A; B, C'
    })
    expect(alarm).to.contain('DESCRIPTION:Buy milk\\, eggs\\; pay \\\\ now')
    expect(alarm).to.contain('SUMMARY:A\\; B\\, C')
  })

  it('sets the attendee of an email alarm, folding a long line', () => {
    const alarm = setAlarm({
      action: 'email',
      trigger: [1997, 2, 17, 6, 30],
      attendee: { name: 'Bob', email: 'a.rather.long.mailbox.name.for.folding@subdomain.example.com' }
    })
    const line = 'ATTENDEE;CN="Bob":mailto:a.rather.long.mailbox.name.for.folding@subdomain.example.com'
    expect(alarm).to.contain(`\r\n${line.slice(0, 75)}\r\n\t${line.slice(75)}\r\nEND:VALARM`)
  })

  it('leaves out an attendee without an email or on a non-email alarm', () => {
    const alarm = setAlarm({ action: 'email', trigger: [1997, 2, 17, 6, 30], attendee: { name: 'Bob' } })
    expect(alarm).not.to.contain('ATTENDEE')
    const display = setAlarm({ action: 'display', trigger: [1997, 2, 17, 6, 30], attendee: { email: 'bob@example.com' } })
    expect(display).not.to.contain('ATTENDEE')
  })
})

// BEGIN:VALARM
// TRIGGER;VALUE=DATE-TIME:19970317T133000Z
// REPEAT:4
// DURATION:PT15M
// ACTION:AUDIO
// ATTACH;FMTTYPE=audio/basic:ftp://example.com/pub/
//  sounds/bell-01.aud
// END:VALARM

// action: Joi.string().regex(/audio|display|email/).required(),
// trigger: Joi.string().required(),
// description: Joi.string(),
// duration: Joi.string(),
// repeat: Joi.string(),
// attach: Joi.any(),
// summary: Joi.string(),
// attendee: contactSchema,
// 'x-prop': Joi.any(),
// 'iana-prop': Joi.any()
