export default function encodeNewLines (text) {
  return text.replace(/\r\n|\r|\n/g, "\\n")
}
