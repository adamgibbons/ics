import * as yup from 'yup'

// yup url validation blocks localhost, so use a more flexible regex instead
// taken from https://github.com/jquense/yup/issues/224#issuecomment-417172609
// This does mean that the url validation error is
// "url must match the following: ...." as opposed to "url must be a valid URL"
export const urlRegex = /^(?:([a-z0-9+.-]+):\/\/)(?:\S+(?::\S*)?@)?(?:(?:[1-9]\d?|1\d\d|2[01]\d|22[0-3])(?:\.(?:1?\d{1,2}|2[0-4]\d|25[0-5])){2}(?:\.(?:[1-9]\d?|1\d\d|2[0-4]\d|25[0-4]))|(?:(?:[a-z\u00a1-\uffff0-9]-*)*[a-z\u00a1-\uffff0-9]+)(?:\.(?:[a-z\u00a1-\uffff0-9]-*)*[a-z\u00a1-\uffff0-9]+)*\.?)(?::\d{2,5})?(?:[/?#]\S*)?$/

// yup 1.x email() uses the HTML spec regex, which rejects non-ASCII addresses,
// so use the same pattern with the \u00a1-\uffff range that urlRegex allows
const emailRegex = /^[a-zA-Z0-9\u00a1-\uffff.!#$%&'*+\/=?^_`{|}~-]+@[a-zA-Z0-9\u00a1-\uffff](?:[a-zA-Z0-9\u00a1-\uffff-]{0,61}[a-zA-Z0-9\u00a1-\uffff])?(?:\.[a-zA-Z0-9\u00a1-\uffff](?:[a-zA-Z0-9\u00a1-\uffff-]{0,61}[a-zA-Z0-9\u00a1-\uffff])?)*$/
const emailSchema = yup.string().matches(emailRegex, {
  name: 'email',
  message: '${path} must be a valid email',
  excludeEmptyString: true
})

// month, day, hour, minute, second, keyed by position in a date array.
// Second 60 is a leap second (RFC 5545 3.3.12).
const dateRanges = { 1: [1, 12], 2: [1, 31], 3: [0, 23], 4: [0, 59], 5: [0, 60] }

const dateTimeSchema = ({ required }) => yup.lazy((value) => {
  if (typeof value === 'number') {
    return yup.number().integer().min(0)
  }
  if (typeof value === 'string') {
    return yup.string().required()
  }
  if (!required && typeof value === 'undefined') {
    return yup.mixed().oneOf([undefined])
  }

  return yup.array().required().min(3).max(6).of(yup.number().integer()).test(function (date) {
    // checked by position here: yup.lazy() does not tell an item its index
    for (const [i, [min, max]] of Object.entries(dateRanges)) {
      const n = date?.[i]
      if (n < min || n > max) {
        return this.createError({ path: `${this.path}[${i}]`, message: `\${path} must be between ${min} and ${max}` })
      }
    }
    return true
  })
  }
)

const durationSchema = yup.object().shape({
  before: yup.boolean(),//option to set before alaram
  weeks: yup.number(),
  days: yup.number(),
  hours: yup.number(),
  minutes: yup.number(),
  seconds: yup.number()
}).noUnknown()

// ROLE, PARTSTAT, CUTYPE (RFC 5545) and SCHEDULE-AGENT (RFC 6638) are unquoted
// iana-token / x-name values, so they are written as-is. Restrict them to token
// characters so a value can't inject `;` (extra parameters) or `:` (a
// different cal-address).
const paramTokenSchema = yup.string().matches(/^[A-Za-z0-9-]+$/, {
  name: 'paramToken',
  message: '${path} must contain only letters, digits and hyphens',
  excludeEmptyString: true
})

const contactSchema = yup.object().shape({
  name: yup.string(),
  email: emailSchema,
  rsvp: yup.boolean(),
  dir: yup.string().matches(urlRegex),
  partstat: paramTokenSchema,
  role: paramTokenSchema,
  scheduleAgent: paramTokenSchema,
  cutype: paramTokenSchema,
  xNumGuests: yup.number()
}).noUnknown()

const organizerSchema = yup.object().shape({
  name: yup.string(),
  email: emailSchema,
  dir: yup.string(),
  sentBy: yup.string()
}).noUnknown()

const alarmSchema = yup.object().shape({
  action: yup.string().matches(/^(audio|display|email)$/).required(),
  trigger: yup.mixed().required(),
  description: yup.string(),
  duration: durationSchema,
  repeat: yup.number(),
  attach: yup.string(),
  attachType: yup.string(),
  summary: yup.string(),
  attendee: contactSchema,
  'x-prop': yup.mixed(),
  'iana-prop': yup.mixed()
}).noUnknown()

// RFC 4288/6838 §4.2 restricted-name syntax (max 127 chars per segment) so
// FMTTYPE cannot inject `;` parameters, `:` values, or line breaks.
const mediaTypeRegex = /^[A-Za-z0-9][A-Za-z0-9!#$&^_.+-]{0,126}\/[A-Za-z0-9][A-Za-z0-9!#$&^_.+-]{0,126}$/
const mediaTypeSchema = yup.string().matches(mediaTypeRegex, {
  name: 'mediaType',
  message: '${path} must be a valid media type',
  excludeEmptyString: false
})

// Standard RFC 4648 padded base64 (non-empty, length multiple of 4).
const base64Regex = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=|[A-Za-z0-9+/]{4})$/

const attachmentSchema = yup.lazy((value) => {
  if (typeof value === 'string') {
    return yup.string().matches(urlRegex)
  }

  return yup.object().shape({
    url: yup.string().matches(urlRegex),
    content: yup.string().matches(base64Regex, {
      name: 'base64',
      message: '${path} must be valid base64',
      excludeEmptyString: false
    }),
    fmtType: mediaTypeSchema
  }).defined().noUnknown().test(
    'xor',
    'attachment must have url or content (but not both)',
    (v) => !v || (v.url !== undefined) !== (v.content !== undefined)
  )
})

const headerShape = {
  productId: yup.string(),
  method: yup.string(),
  calName: yup.string()
}

const headerSchema = yup.object().shape(headerShape).noUnknown()

const eventShape = {
  summary: yup.string(),
  timestamp: dateTimeSchema({ required: false }),
  title: yup.string(),
  uid: yup.string(),
  sequence: yup.number().integer().max(2_147_483_647),
  start: dateTimeSchema({ required: true }),
  duration: durationSchema,
  startType: yup.string().matches(/^(utc|local)$/),
  startInputType: yup.string().matches(/^(utc|local)$/),
  startOutputType: yup.string().matches(/^(utc|local)$/),
  end: dateTimeSchema({ required: false }),
  endInputType: yup.string().matches(/^(utc|local)$/),
  endOutputType: yup.string().matches(/^(utc|local)$/),
  description: yup.string(),
  url: yup.string().matches(urlRegex),
  geo: yup.object().shape({lat: yup.number(), lon: yup.number()}),
  location: yup.string(),
  status: yup.string().matches(/^(TENTATIVE|CANCELLED|CONFIRMED)$/i),
  categories: yup.array().of(yup.string()),
  organizer: organizerSchema,
  attendees: yup.array().of(contactSchema),
  attachments: yup.array().of(attachmentSchema),
  alarms: yup.array().of(alarmSchema),
  recurrenceRule: yup.string(),
  busyStatus: yup.string().matches(/^(TENTATIVE|FREE|BUSY|OOF)$/i),
  transp: yup.string().matches(/^(TRANSPARENT|OPAQUE)$/i),
  classification: yup.string(),
  created: dateTimeSchema({ required: false }),
  lastModified: dateTimeSchema({ required: false }),
  exclusionDates: yup.array().of(dateTimeSchema({ required: true })),
  htmlContent: yup.string(),
  recurrenceId : dateTimeSchema({ required: false })
}

const headerAndEventSchema = yup.object().shape({ ...headerShape, ...eventShape }).test('xor', `object should have end or duration (but not both)`, val => {
  const hasEnd = !!val.end
  const hasDuration = !!val.duration
  return ((hasEnd && !hasDuration) || (!hasEnd && hasDuration) || (!hasEnd && !hasDuration))
}).noUnknown()


export function validateHeader (candidate) {
  try {
    const value = headerSchema.validateSync(candidate, {abortEarly: false, strict: true})
    return {error: null, value}
  } catch (error) {
    return {error: Object.assign({}, error), value: undefined}
  }
}

export function validateHeaderAndEvent (candidate) {
  try {
    const value = headerAndEventSchema.validateSync(candidate, {abortEarly: false, strict: true})
    return {error: null, value}
  } catch (error) {
    return {error: Object.assign({}, error), value: undefined}
  }
}
