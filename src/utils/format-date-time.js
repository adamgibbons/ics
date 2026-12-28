import formatDate from './format-date'

// For properties that only take a DATE-TIME: a date-only array is read as
// midnight local time instead of being written as a DATE
export default function formatDateTime(value) {
  return formatDate(Array.isArray(value) && value.length === 3 ? [...value, 0] : value)
}
