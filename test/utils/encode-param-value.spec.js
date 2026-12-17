import { expect } from 'chai';
import { encodeParamValue } from '../../src/utils'

describe('utils.encodeParamValue', () => {
  it('encodes correctly', () => {
    expect(encodeParamValue('test')).to.equal(`"test"`)
    expect(encodeParamValue('a"b"c')).to.equal(`"a^'b^'c"`)
  });
  it('encodes carets first so they are not encoded twice', () => {
    expect(encodeParamValue('a^b')).to.equal(`"a^^b"`)
    expect(encodeParamValue('a^b^c')).to.equal(`"a^^b^^c"`)
    expect(encodeParamValue(`^'`)).to.equal(`"^^'"`)
    expect(encodeParamValue('^n')).to.equal(`"^^n"`)
  });
  it('encodes line breaks', () => {
    expect(encodeParamValue('a\nb\r\nc\rd')).to.equal(`"a^nb^nc^nd"`)
  });
  it('leaves backslashes and separators as they are', () => {
    expect(encodeParamValue('a\\b;c,d:e')).to.equal(`"a\\b;c,d:e"`)
  });
})
