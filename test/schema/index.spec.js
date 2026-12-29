import { expect } from 'chai'
import { validateHeaderAndEvent } from '../../src/schema'

describe('.validateHeaderAndEvent', () => {
  describe('must have one and only one occurrence of', () => {
    it('start', () => {
      const {error} = validateHeaderAndEvent({title: 'foo', uid: 'foo'})
      expect(error.errors.some(p => p === 'start is a required field')).to.be.true
      const { errors } = validateHeaderAndEvent({
        start: [NaN, 12, 1]
      }).error
      expect(
        errors.some((p) => p.match(/start\[("?)0\1\] must be a `number` type/))
      ).to.be.true
    })
  })

  describe('must have duration XOR end', () => {
    it('duration and end are not allowed together', () => {
      const {error, value} = validateHeaderAndEvent({
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        duration: {hours: 1},
        end: [2018, 12, 1, 11, 45]
      })
      expect(error).to.exist
    })
  })

  describe('date arrays', () => {
    it('checks each date part against its own position, even when the value repeats', () => {
      for (const start of [[2026, 12, 24, 24, 0], [2026, 12, 31, 31, 0], [2026, 12, 25, 12, 2026]]) {
        const {error} = validateHeaderAndEvent({ start })
        expect(error.errors.some(p => /^start\[[34]\] must be between/.test(p))).to.be.true
      }
    })

    it('allows minutes up to 59', () => {
      expect(validateHeaderAndEvent({ start: [2026, 12, 25, 10, 59] }).error).to.be.null
      const {error} = validateHeaderAndEvent({ start: [2026, 12, 25, 10, 60] })
      expect(error.errors).to.include('start[4] must be between 0 and 59')
    })

    it('allows second 60 for a leap second', () => {
      expect(validateHeaderAndEvent({ start: [2026, 12, 31, 23, 59, 60] }).error).to.be.null
      const {error} = validateHeaderAndEvent({ start: [2026, 12, 31, 23, 59, 61] })
      expect(error.errors).to.include('start[5] must be between 0 and 60')
    })

    it('allows at most six parts', () => {
      expect(validateHeaderAndEvent({ start: [2026, 12, 25, 10, 30, 15] }).error).to.be.null
      const {error} = validateHeaderAndEvent({ start: [2026, 12, 25, 10, 30, 15, 500] })
      expect(error.errors).to.include('start field must have less than or equal to 6 items')
    })
  })

  describe('may have one and only one occurrence of', () => {
    it('summary', () => {
      const {errors} = validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        summary: 1
      }).error

      expect(errors.some(p => p.match(/summary must be a `string` type/))).to.be.true

      expect(validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        summary: 'be concise'
      }).value.summary).to.exist
    })

    it('description', () => {
      const {errors} = validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        description: 1
      }).error
      expect(errors.some(p => p.match(/description must be a `string` type/))).to.be.true

      expect(validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        description: 'abc'
      }).value.description).to.exist

    })
    it('url', () => {
      const {errors} = validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        url: 'abc'
      }).error
      expect(errors.some(p => p.match(/url must/))).to.be.true
      expect(validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        url: 'http://github.com'
      }).value.url).to.exist
    })

    it('geo', () => {
      expect(validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        geo: 'abc'
      }).error.name === 'ValidationError')

      expect(validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        geo: {lat: 'thing', lon: 32.1},
      }).error.name === 'ValidationError')

      expect(validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        geo: {lat: 13.23, lon: 32.1},
      }).value.geo).to.exist
    })
    it('location', () => {
      const {errors} = validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        location: 1
      }).error
      expect(errors.some(p => p.match(/location must be a `string` type/))).to.be.true

      expect(validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        location: 'abc'
      }).value.location).to.exist
    })

    it('status', () => {
      expect(validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        status: 'tentativo'
      }).error).to.exist
      expect(validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        status: 'tentative'
      }).value.status).to.equal('tentative')
      expect(validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        status: 'cancelled'
      }).value.status).to.equal('cancelled')
      expect(validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        status: 'confirmed'
      }).value.status).to.equal('confirmed')
    })

    it('categories', () => {
      const {errors} = validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        categories: [1]
      }).error

      expect(errors.some(p => p.match(/categories\[0] must be a `string` type/))).to.be.true

      expect(validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        categories: ['foo', 'bar']
      }).value.categories).to.include('foo', 'bar')
    })

    it('organizer', () => {
      expect(validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        organizer: {name: 'Adam', email: 'adam@example.com'}
      }).value.organizer).to.include({name: 'Adam', email: 'adam@example.com'})

      const {errors} = validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        organizer: {foo: 'Adam'}
      }).error
      expect(errors.some(p => p === 'organizer field has unspecified keys: foo')).to.be.true
    })

    it('attendees', () => {
      expect(validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        attendees: [
          {name: 'Adam', email: 'adam@example.com'},
          {name: 'Brittany', email: 'brittany@example.com'}]
      }).value.attendees).to.be.an('array').that.is.not.empty

      const {errors} = validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        attendees: [
          {foo: 'Adam', email: 'adam@example.com'},
          {name: 'Brittany', email: 'brittany@example.com'}]
      }).error
      expect(errors.some(p => p === 'attendees[0] field has unspecified keys: foo')).to.be.true

      const res = validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        end: [2018, 12, 1, 11, 0],
        attendees: [
          {name: 'toto', email: 'toto@toto.fr', role: 'REQ-PARTICIPANT', partstat: 'ACCEPTED'}
        ]
      }).error
      expect(res).to.be.null
    })

    it('attendee partstat, role, cutype and scheduleAgent as parameter tokens only', () => {
      const event = (attendee) => ({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        attendees: [{name: 'Adam', email: 'adam@example.com', ...attendee}]
      })

      expect(validateHeaderAndEvent(event({
        role: 'X-CUSTOM-ROLE', partstat: 'NEEDS-ACTION', cutype: 'individual', scheduleAgent: 'SERVER'
      })).error).to.be.null
      expect(validateHeaderAndEvent(event({ scheduleAgent: 'X-CUSTOM' })).error).to.be.null
      expect(validateHeaderAndEvent(event({ role: '' })).error).to.be.null

      const {errors} = validateHeaderAndEvent(event({
        role: 'A;B',
        partstat: 'ACCEPTED:mailto:attacker@example.com',
        cutype: '"INDIVIDUAL"',
        scheduleAgent: 'SERVER;X-INJECTED=1'
      })).error
      expect(errors).to.include('attendees[0].role must contain only letters, digits and hyphens')
      expect(errors).to.include('attendees[0].partstat must contain only letters, digits and hyphens')
      expect(errors).to.include('attendees[0].cutype must contain only letters, digits and hyphens')
      expect(errors).to.include('attendees[0].scheduleAgent must contain only letters, digits and hyphens')

      expect(validateHeaderAndEvent(event({ role: 'REQ PARTICIPANT' })).error).not.to.be.null
    })

    it('organizer and attendee emails with non-ASCII characters', () => {
      expect(validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        organizer: {name: 'Admin', email: 'admin@exämple.com'},
        attendees: [{name: 'Adam', email: 'àdam@example.com'}]
      }).error).to.be.null

      const {errors} = validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        organizer: {name: 'Admin', email: 'admin'},
        attendees: [{name: 'Adam', email: 'àdam@'}]
      }).error
      expect(errors).to.include('organizer.email must be a valid email')
      expect(errors).to.include('attendees[0].email must be a valid email')
    })

    it('created', () => {
      expect(validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        created: [2018, 12, 1, 9, 30]
      }).value.created).to.exist
    })

    it('transp', () => {
      expect(validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        transp: 'TRANSPARENT'
      }).value.transp).to.exist
    })

    it('lastModified', () => {
      expect(validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        lastModified: [2018, 12, 1, 9, 30]
      }).value.lastModified).to.exist
    })

    it('calName', () => {
      expect(validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        calName: 'John\'s Calendar',
        start: [2018, 12, 1, 10, 30],
      }).value.calName).to.exist
    })

    it('htmlContent', () => {
      expect(validateHeaderAndEvent({
        title: 'foo',
        uid: 'foo',
        htmlContent: '<!DOCTYPE html><html><body><p>This is<br>test<br>html code.</p></body></html>',
        start: [2018, 12, 1, 10, 30],
      }).value.htmlContent).to.exist
    })
  })

  describe('may have one or more occurrences of', () => {
    it('alarm component', () => {
      const event = validateHeaderAndEvent({
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        duration: {hours: 1},
        alarms: [{
          action: 'audio',
          trigger: []
        }]
      })

      expect(event.error).to.be.null
      expect(event.value.alarms).to.be.an('array')
      expect(event.value.alarms[0]).to.have.all.keys('action', 'trigger')
    })

    it('attachments', () => {
      const event = (attachments) => ({
        uid: 'foo',
        start: [2018, 12, 1, 10, 30],
        duration: {hours: 1},
        attachments
      })

      expect(validateHeaderAndEvent(event([])).error).to.be.null
      expect(validateHeaderAndEvent(event([
        'https://example.com/agenda.pdf',
        'https://example.com/doc;v=1',
        { url: 'https://example.com/notes.pdf' },
        { url: 'https://example.com/doc;v=1', fmtType: 'application/pdf' },
        { url: 'https://example.com/notes.pdf', content: undefined },
        { content: 'YQ==' },
        { content: 'YWI=' },
        { content: 'YWJj' },
        { content: 'SGVsbG8=', fmtType: 'application/vnd.api+json' }
      ])).error).to.be.null

      const invalidCases = [
        ['not-a-url'],
        [{ url: 'not-a-url' }],
        ['https://example.com/a.pdf\nX-INJECTED:1'],
        [{ url: 'https://example.com/a.pdf\nX-INJECTED:1' }],
        [''],
        [{ content: 'abc' }],
        [{ content: '====' }],
        [{ content: 'ab!d' }],
        [{ content: '' }],
        [{ url: 'https://example.com/a.pdf', fmtType: 'text/plain;X=1' }],
        [{ url: 'https://example.com/a.pdf', fmtType: 'text/plain\r\nX:1' }],
        [{ url: 'https://example.com/a.pdf', fmtType: 'text/plain:foo' }],
        [{ url: 'https://example.com/a.pdf', fmtType: '' }],
        [{ url: 'https://example.com/a.pdf', fmtType: '+/+' }],
        [{ url: 'https://example.com/a.pdf', fmtType: `${'a'.repeat(128)}/plain` }],
        [{ url: 'https://example.com/a.pdf', content: 'SGVsbG8=' }],
        [{ url: 'https://example.com/a.pdf', content: '' }],
        [{}],
        [{ url: 'https://example.com/a.pdf', filename: 'a.pdf' }],
        [undefined],
        [null],
        [123],
        [[]],
        'https://example.com/a.pdf',
        {}
      ]

      invalidCases.forEach((attachments) => {
        expect(validateHeaderAndEvent(event(attachments)).error, String(attachments)).to.exist
      })
    })
  })
})
