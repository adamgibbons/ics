import formatDateTime from './format-date-time'
import foldLine from './fold-line'
import encodeNewLines from './encode-new-lines'
import setSummary from './set-summary'
import setDescription from './set-description'
import formatDuration from './format-duration'
import setContact from './set-contact'

function setTrigger (trigger) {
  let formattedString = ''
  if(Array.isArray(trigger) || typeof trigger === 'number' || typeof trigger === 'string') {
    formattedString = `TRIGGER;VALUE=DATE-TIME:${encodeNewLines(formatDateTime(trigger))}\r\n`
  } else {
    let alert = trigger.before ? '-' : ''
    formattedString = `TRIGGER:${encodeNewLines(alert+formatDuration(trigger))}\r\n`
  }

  return formattedString
}

function setAction (action){
  return action.toUpperCase()
}

export default function setAlarm(attributes = {}) {
  const {
    action,
    repeat,
    description,
    duration,
    attach,
    attachType,
    trigger,
    summary,
    attendee
  } = attributes

  let formattedString = 'BEGIN:VALARM\r\n'
  formattedString += foldLine(`ACTION:${encodeNewLines(setAction(action))}`) + '\r\n'
  formattedString += repeat ? foldLine(`REPEAT:${repeat}`) + '\r\n' : ''
  formattedString += description ? foldLine(`DESCRIPTION:${encodeNewLines(setDescription(description))}`) + '\r\n' : ''
  formattedString += duration ? foldLine(`DURATION:${formatDuration(duration)}`) + '\r\n' : ''
  let attachInfo = attachType ? attachType : 'FMTTYPE=audio/basic'
  formattedString += attach ? foldLine(encodeNewLines(`ATTACH;${attachInfo}:${attach}`)) + '\r\n' : ''
  formattedString += trigger ? (setTrigger(trigger)) : ''
  formattedString += summary ? (foldLine(`SUMMARY:${encodeNewLines(setSummary(summary))}`) + '\r\n') : ''
  // RFC 5545 allows ATTENDEE only in email alarms, and its value is the address
  formattedString += setAction(action) === 'EMAIL' && attendee?.email ? foldLine(`ATTENDEE;${encodeNewLines(setContact(attendee))}`) + '\r\n' : ''
  formattedString += 'END:VALARM\r\n'

  return formattedString
}

// Example:  A duration of 15 days, 5 hours, and 20 seconds would be:

// P15DT5H0M20S

// A duration of 7 weeks would be:

// P7W
