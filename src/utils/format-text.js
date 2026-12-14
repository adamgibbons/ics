export default function formatText (text) {
  return text
    .replace(/\\/gm, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/;/gm, "\\;")
    .replace(/,/gm, "\\,")
}
