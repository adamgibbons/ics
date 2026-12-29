export default function setAttachment(attachment) {
  if (typeof attachment === 'string') {
    return `ATTACH:${attachment}`
  }

  const { url, content, fmtType } = attachment
  const fmtTypeParam = fmtType ? `;FMTTYPE=${fmtType}` : ''

  if (content !== undefined) {
    return `ATTACH${fmtTypeParam};ENCODING=BASE64;VALUE=BINARY:${content}`
  }

  return `ATTACH${fmtTypeParam}:${url}`
}
