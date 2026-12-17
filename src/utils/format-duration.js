export default function formatDuration ( attributes = {}) {
  const { weeks, days, hours, minutes, seconds } = attributes

  // RFC 5545 (3.3.6) only allows weeks on their own, as in "P1W", so weeks
  // combined with other values are written as days instead (1W = 7D).
  // Its dur-hour, dur-minute and dur-second rules also need the minutes
  // between hours and seconds, as in "PT1H0M30S".
  const weeksOnly = weeks && !days && !hours && !minutes && !seconds
  const totalDays = weeks && !weeksOnly ? weeks * 7 + Number(days || 0) : days

  let formattedDuration = 'P'
  formattedDuration += weeksOnly ? `${weeks}W` : ''
  formattedDuration += totalDays ? `${totalDays}D` : ''
  formattedDuration += hours || minutes || seconds ? 'T' : ''
  formattedDuration += hours ? `${hours}H` : ''
  formattedDuration += minutes || (hours && seconds) ? `${minutes || 0}M` : ''
  formattedDuration += seconds ? `${seconds}S` : ''

  return formattedDuration === 'P' ? 'PT0S' : formattedDuration
}
