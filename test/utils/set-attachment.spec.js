import { expect } from 'chai'
import { setAttachment } from '../../src/utils'

describe('utils.setAttachment', () => {
  it('formats a string URI attachment', () => {
    expect(setAttachment('https://example.com/agenda.pdf'))
      .to.equal('ATTACH:https://example.com/agenda.pdf')
  })

  it('formats a URL object attachment with and without fmtType', () => {
    expect(setAttachment({ url: 'https://example.com/agenda.pdf' }))
      .to.equal('ATTACH:https://example.com/agenda.pdf')

    expect(setAttachment({
      url: 'https://example.com/agenda.pdf',
      fmtType: 'application/pdf'
    })).to.equal('ATTACH;FMTTYPE=application/pdf:https://example.com/agenda.pdf')

    expect(setAttachment({
      url: 'https://example.com/agenda.pdf',
      content: undefined
    })).to.equal('ATTACH:https://example.com/agenda.pdf')
  })

  it('formats an inline base64 attachment with and without fmtType', () => {
    expect(setAttachment({ content: 'SGVsbG8=' }))
      .to.equal('ATTACH;ENCODING=BASE64;VALUE=BINARY:SGVsbG8=')

    expect(setAttachment({
      content: 'SGVsbG8=',
      fmtType: 'text/plain'
    })).to.equal('ATTACH;FMTTYPE=text/plain;ENCODING=BASE64;VALUE=BINARY:SGVsbG8=')
  })

  it('returns an unfolded line without CRLF', () => {
    const longUrl = `https://example.com/${'a'.repeat(120)}.pdf`
    const result = setAttachment({ url: longUrl, fmtType: 'application/pdf' })
    expect(result).to.equal(`ATTACH;FMTTYPE=application/pdf:${longUrl}`)
    expect(result).to.not.match(/[\r\n]/)
  })
})
