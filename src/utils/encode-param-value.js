// RFC 5545 does not allow DQUOTE inside a quoted parameter value and defines
// no backslash escape for it, so use the RFC 6868 caret encoding instead.
export default function encodeParamValue (value) {
  const encoded = value
    .replace(/\^/g, '^^') // first, so the carets added below are not encoded again
    .replace(/"/g, "^'")
    .replace(/\r\n|\r|\n/g, '^n')
  return `"${encoded}"`
}
