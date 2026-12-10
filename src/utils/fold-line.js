
import { runes } from 'runes2'

function utf8Length(str) {
  let n = 0
  for (const ch of str) {
    const cp = ch.codePointAt(0)
    n += cp < 0x80 ? 1 : cp < 0x800 ? 2 : cp < 0x10000 ? 3 : 4
  }
  return n
}

export default function foldLine(line) {
  const parts = []
  let length = 75

  let currentLine = ''
  let currentLength = 0
  for (const r of runes(line)) {
    const runeSize = utf8Length(r)

    if (currentLength + runeSize > length) {
      parts.push(currentLine)
      length = 74
      currentLine = ''
      currentLength = 0
    }

    currentLine += r
    currentLength += runeSize
  }

  parts.push(currentLine)
  return parts.join('\r\n\t')
}
