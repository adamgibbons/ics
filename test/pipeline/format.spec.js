import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc'
import { expect } from 'chai'
import {
  formatEvent,
  buildEvent,
  formatHeader,
  buildHeader
} from '../../src/pipeline'
import {foldLine} from "../../src/utils";

dayjs.extend(utc)

describe('pipeline.formatHeader', () => {
  it('writes default values when no attributes passed', () => {
    const header = buildHeader()
    const formattedHeader = formatHeader(header)
    expect(formattedHeader).to.contain('BEGIN:VCALENDAR')
    expect(formattedHeader).to.contain('VERSION:2.0')
    expect(formattedHeader).to.contain('PRODID:adamgibbons/ics')
  })
  it('writes a product id', () => {
    const header = buildHeader({ productId: 'productId'})
    const formattedHeader = formatHeader(header)
    expect(formattedHeader).to.contain('PRODID:productId')
  })
  it('escapes commas and semicolons in the product id', () => {
    const header = buildHeader({ productId: 'acme,inc;cal' })
    const formattedHeader = formatHeader(header)
    expect(formattedHeader).to.contain('PRODID:acme\\,inc\\;cal')
  })
  it('writes a method', () => {
    const header = buildHeader({ method: 'method'})
    const formattedHeader = formatHeader(header)
    expect(formattedHeader).to.contain('METHOD:method')
  })
  it('omits method when set to undefined', () => {
    const header = buildHeader({ method: undefined })
    const formattedHeader = formatHeader(header)
    expect(formattedHeader).not.to.contain('METHOD')
  })
  it('writes a calName', () => {
    const header = buildHeader({ calName: 'calName'})
    const formattedHeader = formatHeader(header)
    expect(formattedHeader).to.contain('X-WR-CALNAME:calName')
  })
  it('escapes commas and semicolons in the calName', () => {
    const header = buildHeader({ calName: 'Team, Q1; planning' })
    const formattedHeader = formatHeader(header)
    expect(formattedHeader).to.contain('X-WR-CALNAME:Team\\, Q1\\; planning')
  })
})

describe('pipeline.formatEvent', () => {
  it('writes default values when no attributes passed', () => {
    const event = buildEvent()
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('BEGIN:VEVENT')
    expect(formattedEvent).to.contain('SUMMARY:Untitled event')
    expect(formattedEvent).to.contain('UID:')
    expect(formattedEvent).to.not.contain('SEQUENCE:')
    expect(formattedEvent).to.contain('DTSTART:')
    expect(formattedEvent).to.contain('DTSTAMP:20')
    expect(formattedEvent).to.contain('END:VEVENT')
  })
  it('writes a title', () => {
    const event = buildEvent({ title: 'foo bar' })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('SUMMARY:foo bar')
  })
  it('writes a start date-time', () => {
    const event = buildEvent({ start: [2017, 5, 15, 10, 0] })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('DTSTART:2017051')
  })
  it('writes an end date-time', () => {
    const event = buildEvent({ end: [2017, 5, 15, 11, 0] })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('DTEND:2017051')
  })
  it('writes a start date-time, taking the given date as local by default and outputting is as UTC by default', () => {
    const event = buildEvent({ start: [2017, 5, 15, 10, 0] })
    const formattedEvent = formatEvent(event)
    const now = dayjs(new Date(2017, 5 - 1, 15, 10, 0)).utc().format('YYYYMMDDTHHmm00')
    expect(formattedEvent).to.contain('DTSTART:'+now+'Z')
  })
  it('writes a start date-time, taking the given date as local by default and outputting is as UTC if requested', () => {
    const event = buildEvent({ start: [2017, 5, 15, 10, 0], startOutputType: 'utc' })
    const formattedEvent = formatEvent(event)
    const now = dayjs(new Date(2017, 5 - 1, 15, 10, 0)).utc().format('YYYYMMDDTHHmm00')
    expect(formattedEvent).to.contain('DTSTART:'+now+'Z')
  })
  it('writes a start date-time, taking the given date as local by default and outputting is as Local (floating) if requested', () => {
    const event = buildEvent({ start: [2017, 5, 15, 10, 0], startOutputType: 'local' })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('DTSTART:20170515T100000')
    expect(formattedEvent).to.not.contain('DTSTART:20170515T100000Z')
  })
  it('writes a start date-time, taking the given date as local if requested and outputting is as UTC by default', () => {
    const event = buildEvent({ start: [2017, 5, 15, 10, 0], startInputType: 'local' })
    const formattedEvent = formatEvent(event)
    const now = dayjs(new Date(2017, 5 - 1, 15, 10, 0)).utc().format('YYYYMMDDTHHmm00')
    expect(formattedEvent).to.contain('DTSTART:'+now+'Z')
  })
  it('writes a start date-time, taking the given date as local if requested and outputting is as UTC if requested', () => {
    const event = buildEvent({ start: [2017, 5, 15, 10, 0], startInputType: 'local', startOutputType: 'utc' })
    const formattedEvent = formatEvent(event)
    const now = dayjs(new Date(2017, 5 - 1, 15, 10, 0)).utc().format('YYYYMMDDTHHmm00')
    expect(formattedEvent).to.contain('DTSTART:'+now+'Z')
  })
  it('writes a start date-time, taking the given date as local if requested and outputting is as Local (floating) if requested', () => {
    const event = buildEvent({ start: [2017, 5, 15, 10, 0], startInputType: 'local', startOutputType: 'local' })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('DTSTART:20170515T100000')
    expect(formattedEvent).to.not.contain('DTSTART:20170515T100000Z')
  })
  it('writes a start date-time, taking the given date as UTC if requested and outputting is as UTC by default', () => {
    const event = buildEvent({ start: [2017, 5, 15, 10, 0], startInputType: 'utc' })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('DTSTART:20170515T100000Z')
  })
  it('writes a start date-time, taking the given date as UTC if requested and outputting is as UTC if requested', () => {
    const event = buildEvent({ start: [2017, 5, 15, 10, 0], startInputType: 'utc', startOutputType: 'utc' })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('DTSTART:20170515T100000Z')
  })
  it('writes a start date-time, taking the given date as UTC if requested and outputting is as Local (floating) if requested', () => {
    const event = buildEvent({ start: [2017, 5, 15, 10, 0], startInputType: 'utc', startOutputType: 'local' })
    const formattedEvent = formatEvent(event)
    const now = dayjs(Date.UTC(2017, 5 - 1, 15, 10, 0)).format('YYYYMMDDTHHmm00')
    expect(formattedEvent).to.contain('DTSTART:'+now)
    expect(formattedEvent).to.not.contain('DTSTART:'+now+'Z')
  })
  it('writes a created timestamp', () => {
    const event = buildEvent({ created: [2017, 5, 15, 10, 0] })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('CREATED:20170515')
  })
  it('writes a lastModified timestamp', () => {
    const event = buildEvent({ lastModified: [2017, 5, 15, 10, 0] })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('LAST-MODIFIED:20170515')
  })
  it('writes a html content and folds correctly', () => {
    const event = buildEvent({ htmlContent: '<!DOCTYPE html><html><body><p>This is<br>test<br>html code.</p></body></html>' })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain(`X-ALT-DESC;FMTTYPE=text/html:<!DOCTYPE html><html><body><p>This is<br>test<\r\n\tbr>html code.</p></body></html>`)
  })
  it('escapes commas, semicolons and backslashes in html content', () => {
    const event = buildEvent({ htmlContent: '<p style="color:red;margin:0">a, b \\ c</p>' })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('X-ALT-DESC;FMTTYPE=text/html:<p style="color:red\\;margin:0">a\\, b \\\\ c</p>')
  })
  it('writes a sequence', () => {
    const event = buildEvent({ sequence: 8 })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('SEQUENCE:8')
  })
  it('writes a description', () => {
    const event = buildEvent({ description: 'bar baz' })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('DESCRIPTION:bar baz')
  })
  it('escapes characters in text types', () => {
    const event = buildEvent({ title: 'colon: semi; comma, period. slash\\', description: 'colon: semi; comma, period. slash\\' })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('DESCRIPTION:colon: semi\\; comma\\, period. slash\\\\')
    expect(formattedEvent).to.contain('SUMMARY:colon: semi\\; comma\\, period. slash\\\\')
  })
  it('escapes line breaks of every kind in text types', () => {
    const event = buildEvent({ title: 'a\rb', description: 'a\r\nb\rc\nd', location: 'a\rb' })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('SUMMARY:a\\nb\r\n')
    expect(formattedEvent).to.contain('DESCRIPTION:a\\nb\\nc\\nd\r\n')
    expect(formattedEvent).to.contain('LOCATION:a\\nb\r\n')
    expect(formattedEvent.replace(/\r\n/g, '')).to.not.match(/[\r\n]/)
  })
  it('folds a long description', () => {
    const event = buildEvent({ description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.' })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('DESCRIPTION:Lorem ipsum dolor sit amet\\, consectetur adipiscing elit\\, sed \r\n\tdo eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad \r\n\tminim veniam\\, quis nostrud exercitation ullamco laboris nisi ut aliquip e\r\n\tx ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptat\r\n\te velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaec\r\n\tat cupidatat non proident\\, sunt in culpa qui officia deserunt mollit anim\r\n\t id est laborum.')
  })
  it('writes a url', () => {
    const event = buildEvent({ url: 'http://www.example.com/' })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('URL:http://www.example.com/')
  })
  it('writes a geo', () => {
    const event = buildEvent({ geo: { lat: 1.234, lon: -9.876 } })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('GEO:1.234;-9.876')
  })
  it('writes a location', () => {
    const event = buildEvent({ location: 'Folsom Field, University of Colorado at Boulder' })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('LOCATION:Folsom Field\\, University of Colorado at Boulder')
  })
  it('writes a status', () => {
    const event = buildEvent({ status: 'tentative' })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('STATUS:tentative')
  })
  it('writes categories', () => {
    const event = buildEvent({ categories: ['boulder', 'running'] })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('CATEGORIES:boulder,running')
  })
  it('escapes commas and semicolons in categories', () => {
    const event = buildEvent({ categories: ['work', 'q1, planning', 'sync;weekly'] })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('CATEGORIES:work,q1\\, planning,sync\\;weekly')
  })
  it('escapes commas and semicolons in the uid', () => {
    const event = buildEvent({ uid: 'event,1;a' })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('UID:event\\,1\\;a')
  })

  it('writes all-day events', () => {
    const eventWithOnlyStart = buildEvent({ start: [2017, 5, 15] })
    const formattedStartEvent = formatEvent(eventWithOnlyStart)
    expect(formattedStartEvent).to.contain('DTSTART;VALUE=DATE:20170515')
    expect(formattedStartEvent).to.not.contain('DTEND')

    const eventWithStartAndEnd = buildEvent({ start: [2017, 5, 15], end: [2017, 5, 18] })
    const formattedStartEndEvent = formatEvent(eventWithStartAndEnd)
    expect(formattedStartEndEvent).to.contain('DTSTART;VALUE=DATE:20170515')
    expect(formattedStartEndEvent).to.contain('DTEND;VALUE=DATE:20170518')
  })

  it('writes attendees', () => {
    const event = buildEvent({ attendees: [
      {name: 'Adam Gibbons', email: 'adam@example.com'},
      {name: 'Brittany Seaton', email: 'brittany@example.com', rsvp: true }
    ]})
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('ATTENDEE;CN="Adam Gibbons":mailto:adam@example.com')
    expect(formattedEvent).to.contain('ATTENDEE;RSVP=TRUE;CN="Brittany Seaton":mailto:brittany@example.com')
  })
  it('writes a busystatus', () => {
    const eventFree = buildEvent({ busyStatus: "FREE" })
    const eventBusy = buildEvent({ busyStatus: "BUSY"})
    const eventTent = buildEvent({ busyStatus: "TENTATIVE"})
    const eventOOF = buildEvent({ busyStatus: "OOF" })
    const formattedEventFree = formatEvent(eventFree)
    const formattedEventBusy = formatEvent(eventBusy)
    const formattedEventTent = formatEvent(eventTent)
    const formattedEventOOF = formatEvent(eventOOF)
    expect(formattedEventFree).to.contain('X-MICROSOFT-CDO-BUSYSTATUS:FREE')
    expect(formattedEventBusy).to.contain('X-MICROSOFT-CDO-BUSYSTATUS:BUSY')
    expect(formattedEventTent).to.contain('X-MICROSOFT-CDO-BUSYSTATUS:TENTATIVE')
    expect(formattedEventOOF).to.contain('X-MICROSOFT-CDO-BUSYSTATUS:OOF')
  })
  it('writes a transp', () => {
    const eventFree = buildEvent({ transp: "TRANSPARENT" })
    const eventBusy = buildEvent({ transp: "OPAQUE"})
    const formattedEventFree = formatEvent(eventFree)
    const formattedEventBusy = formatEvent(eventBusy)
    expect(formattedEventFree).to.contain('TRANSP:TRANSPARENT')
    expect(formattedEventBusy).to.contain('TRANSP:OPAQUE')
  })
  it('writes a access classification', () => {
    const eventPublic = buildEvent({ classification: "PUBLIC" })
    const eventPrivate = buildEvent({ classification: "PRIVATE"})
    const eventConfidential = buildEvent({ classification: "CONFIDENTIAL"})
    const eventAnyClass = buildEvent({ classification: "non-standard-property" })
    const formattedEventPublic = formatEvent(eventPublic)
    const formattedEventPrivate = formatEvent(eventPrivate)
    const formattedEventConfidential = formatEvent(eventConfidential)
    const formattedEventAnyClass = formatEvent(eventAnyClass)
    expect(formattedEventPublic).to.contain('CLASS:PUBLIC')
    expect(formattedEventPrivate).to.contain('CLASS:PRIVATE')
    expect(formattedEventConfidential).to.contain('CLASS:CONFIDENTIAL')
    expect(formattedEventAnyClass).to.contain('CLASS:non-standard-property')
  })
  it('writes an organizer', () => {
    const formattedEvent = formatEvent({
      productId: 'productId',
      method: 'method',
      uid: 'uid',
      timestamp: 'timestamp',
      organizer: {
        name: 'Adam Gibbons',
        email: 'adam@example.com',
        dir: 'test-dir-value',
        sentBy: 'test@example.com',
      }
    })
    expect(formattedEvent).to.contain(foldLine('ORGANIZER;DIR="test-dir-value";SENT-BY="MAILTO:test@example.com";CN="Adam Gibbons":MAILTO:adam@example.com'))
  })
  it('encodes organizer and attendee parameter values with RFC 6868', () => {
    const formattedEvent = formatEvent({
      productId: 'productId',
      method: 'method',
      uid: 'uid',
      timestamp: 'timestamp',
      description: 'Say "hi"\nto Ann',
      organizer: {
        name: 'Ann "Annie" Lee\nSales',
        email: 'ann@example.com',
        dir: 'https://example.com/?q="ann"^1',
        sentBy: 'a^b@example.com'
      },
      attendees: [
        {name: 'Bob "B" Ray\nOps', email: 'bob@example.com'}
      ]
    })
    expect(formattedEvent).to.contain(foldLine(`ORGANIZER;DIR="https://example.com/?q=^'ann^'^^1";SENT-BY="MAILTO:a^^b@example.com";CN="Ann ^'Annie^' Lee^nSales":MAILTO:ann@example.com`))
    expect(formattedEvent).to.contain(`ATTENDEE;CN="Bob ^'B^' Ray^nOps":mailto:bob@example.com`)
    // TEXT property values keep the RFC 5545 backslash escaping
    expect(formattedEvent).to.contain('DESCRIPTION:Say "hi"\\nto Ann')
  })
  it('writes an alarm', () => {
    const formattedEvent = formatEvent({
      productId: 'productId',
      method: 'method',
      uid: 'uid',
      timestamp: 'timestamp',
      alarms: [{
        action: 'audio',
        trigger: [1997, 2, 17, 1, 30],
        repeat: 4,
        duration: { minutes: 15 },
        attach: 'ftp://example.com/pub/sounds/bell-01.aud'
      }]
    })

    expect(formattedEvent).to.contain('BEGIN:VALARM')
    expect(formattedEvent).to.contain('TRIGGER;VALUE=DATE-TIME:199702')
    expect(formattedEvent).to.contain('REPEAT:4')
    expect(formattedEvent).to.contain('DURATION:PT15M')
    expect(formattedEvent).to.contain('ACTION:AUDIO')
    expect(formattedEvent).to.contain('ATTACH;FMTTYPE=audio/basic:ftp://example.com/pub/sounds/bell-01.aud')
    expect(formattedEvent).to.contain('END:VALARM')
  })
  it('never writes lines longer than 75 characters, excluding CRLF', () => {
    const formattedEvent = formatEvent({
      productId: '*'.repeat(1000),
      method: '*'.repeat(1000),
      timestamp: '*'.repeat(1000),
      uid: '*'.repeat(1000),
      title: '*'.repeat(1000),
      description: '*'.repeat(1000),
      url: '*'.repeat(1000),
      geo: '*'.repeat(1000),
      location: '*'.repeat(1000),
      status: '*'.repeat(1000),
      categories: ['*'.repeat(1000)],
      organizer: '*'.repeat(1000),
      attendees: [
        {name: '*'.repeat(1000), email: '*'.repeat(1000)},
        {name: '*'.repeat(1000), email: '*'.repeat(1000), rsvp: true}
      ]
    })
    const max = Math.max(...formattedEvent.split('\r\n').map(line => line.length))
    expect(max).to.be.at.most(75)
  })
  it('writes a recurrence rule', () => {
    const formattedEvent = formatEvent({
      productId: 'productId',
      method: 'method',
      uid: 'uid',
      timestamp: 'timestamp',
      recurrenceRule: 'FREQ=DAILY'
    })

    expect(formattedEvent).to.contain('RRULE:FREQ=DAILY')
  })
  it('writes exception date-time', () => {
    const date1 = new Date(0);
    date1.setUTCFullYear(2000);
    date1.setUTCMonth(6);
    date1.setUTCDate(20);
    date1.setUTCHours(1);
    date1.setUTCMinutes(0);
    date1.setUTCSeconds(0);

    const date2 = new Date(date1);
    date2.setUTCDate(21);

    const formattedEvent = formatEvent({
      productId: 'productId',
      method: 'method',
      uid: 'uid',
      timestamp: 'timestamp',
      exclusionDates: [
        [date1.getFullYear(), date1.getMonth(), date1.getDate(), date1.getHours(), date1.getMinutes(), date1.getSeconds()],
        [date2.getFullYear(), date2.getMonth(), date2.getDate(), date2.getHours(), date2.getMinutes(), date2.getSeconds()]
      ]
    })
    expect(formattedEvent).to.contain('EXDATE:20000620T010000Z,20000621T010000Z')
  })
  it("writes recurrence ID", () => {
    const event = {
      uid:"uid",
      title: "Test Event",
      start: [2023, 5, 15, 10, 0],
      end: [2023, 5, 15, 11, 0],
      recurrenceId: [2023, 5, 15, 10, 0],
    };

    const result = formatEvent(event);
    expect(result).to.contain("RECURRENCE-ID:20230515T100000Z");
  });
  it('writes a date-only timestamp, created, lastModified and alarm trigger as a date-time', () => {
    const date = [2024, 5, 1]
    const midnight = dayjs(new Date(2024, 4, 1)).utc().format('YYYYMMDDTHHmmss') + 'Z'
    const event = buildEvent({ timestamp: date, created: date, lastModified: date, alarms: [{ action: 'display', trigger: date }] })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain(`DTSTAMP:${midnight}\r\n`)
    expect(formattedEvent).to.contain(`CREATED:${midnight}\r\n`)
    expect(formattedEvent).to.contain(`LAST-MODIFIED:${midnight}\r\n`)
    expect(formattedEvent).to.contain(`TRIGGER;VALUE=DATE-TIME:${midnight}\r\n`)
  })
  it('writes all-day exclusion dates and recurrence ID as dates', () => {
    const event = buildEvent({ start: [2024, 1, 8], recurrenceRule: 'FREQ=WEEKLY', exclusionDates: [[2024, 1, 15], [2024, 1, 22]], recurrenceId: [2024, 1, 29] })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('EXDATE;VALUE=DATE:20240115,20240122\r\n')
    expect(formattedEvent).to.contain('RECURRENCE-ID;VALUE=DATE:20240129\r\n')
  })
  it('writes exclusion dates and recurrence ID as floating when the start is floating', () => {
    ['startOutputType', 'startType'].forEach((key) => {
      const event = buildEvent({ start: [2024, 1, 8, 10, 0], [key]: 'local', exclusionDates: [[2024, 1, 15, 10, 0]], recurrenceId: [2024, 1, 22, 10, 0] })
      const formattedEvent = formatEvent(event)
      expect(formattedEvent).to.contain('EXDATE:20240115T100000\r\n')
      expect(formattedEvent).to.contain('RECURRENCE-ID:20240122T100000\r\n')
    })
  })
  it('writes date-time exclusion dates and recurrence ID in UTC when the start is UTC', () => {
    const event = buildEvent({ start: Date.UTC(2024, 0, 8, 10), startOutputType: 'utc', exclusionDates: [Date.UTC(2024, 0, 15, 10)], recurrenceId: Date.UTC(2024, 0, 22, 10) })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('EXDATE:20240115T100000Z\r\n')
    expect(formattedEvent).to.contain('RECURRENCE-ID:20240122T100000Z\r\n')
  })
  it('reads exclusion dates and recurrence ID with startInputType, like the start', () => {
    // Under TZ=utc, local and UTC input are the same instant, so use a zone where they differ
    const originalTZ = process.env.TZ
    process.env.TZ = 'Asia/Seoul'
    try {
      [
        { startOutputType: 'utc', start: '20240108T100000Z', exdate: '20240115T100000Z', recurrenceId: '20240122T100000Z' },
        { startOutputType: 'local', start: '20240108T190000', exdate: '20240115T190000', recurrenceId: '20240122T190000' }
      ].forEach((expected) => {
        const event = buildEvent({ start: [2024, 1, 8, 10, 0], startInputType: 'utc', startOutputType: expected.startOutputType, exclusionDates: [[2024, 1, 15, 10, 0]], recurrenceId: [2024, 1, 22, 10, 0] })
        const formattedEvent = formatEvent(event)
        expect(formattedEvent).to.contain(`DTSTART:${expected.start}\r\n`)
        expect(formattedEvent).to.contain(`EXDATE:${expected.exdate}\r\n`)
        expect(formattedEvent).to.contain(`RECURRENCE-ID:${expected.recurrenceId}\r\n`)
      })
    } finally {
      if (originalTZ === undefined) delete process.env.TZ
      else process.env.TZ = originalTZ
    }
  })
  it('writes multiple attachments and omits ATTACH for an empty array', () => {
    const event = buildEvent({
      attachments: [
        'https://example.com/agenda.pdf',
        { url: 'https://example.com/slides.pdf', fmtType: 'application/pdf' },
        { content: 'SGVsbG8=' },
        { content: 'YWJj', fmtType: 'text/plain' }
      ]
    })
    const formattedEvent = formatEvent(event)
    expect(formattedEvent).to.contain('ATTACH:https://example.com/agenda.pdf\r\n')
    expect(formattedEvent).to.contain('ATTACH;FMTTYPE=application/pdf:https://example.com/slides.pdf\r\n')
    expect(formattedEvent).to.contain('ATTACH;ENCODING=BASE64;VALUE=BINARY:SGVsbG8=\r\n')
    expect(formattedEvent).to.contain('ATTACH;FMTTYPE=text/plain;ENCODING=BASE64;VALUE=BINARY:YWJj\r\n')

    const emptyAttachmentsEvent = buildEvent({ attachments: [] })
    expect(formatEvent(emptyAttachmentsEvent)).to.not.contain('ATTACH')
  })
  it('folds long attachment URI and base64 lines to at most 75 octets without escaping folds', () => {
    const longUrl = `https://example.com/${'path/'.repeat(25)}file.pdf`
    const longBase64 = 'YWJj'.repeat(40)
    const event = buildEvent({
      attachments: [
        { url: longUrl, fmtType: 'application/pdf' },
        { content: longBase64, fmtType: 'application/octet-stream' }
      ]
    })
    const formattedEvent = formatEvent(event)
    const lines = formattedEvent.split('\r\n')
    const max = Math.max(...lines.map((line) => Buffer.byteLength(line, 'utf8')))
    expect(max).to.be.at.most(75)
    expect(formattedEvent).to.contain('\r\n\t')
    expect(formattedEvent).to.not.contain('\\n')

    const unfolded = formattedEvent.replace(/\r\n\t/g, '')
    expect(unfolded).to.contain(`ATTACH;FMTTYPE=application/pdf:${longUrl}\r\n`)
    expect(unfolded).to.contain(`ATTACH;FMTTYPE=application/octet-stream;ENCODING=BASE64;VALUE=BINARY:${longBase64}\r\n`)
  })
})
