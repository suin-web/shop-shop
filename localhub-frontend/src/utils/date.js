function parseDateParts(value) {
  if (!value) {
    return null
  }

  const normalizedValue = String(value).replace(' ', 'T')
  const [datePart, timePart = ''] = normalizedValue.split('T')
  const [year, month, day] = datePart.split('-')

  if (!year || !month || !day) {
    return null
  }

  const [hour = '00', minute = '00'] = timePart.split(':')

  return {
    year,
    month,
    day,
    hour,
    minute,
  }
}

export function formatShortDate(value) {
  const parts = parseDateParts(value)

  if (!parts) {
    return '-'
  }

  return `${parts.month}.${parts.day}`
}

export function formatDateTime(value) {
  const parts = parseDateParts(value)

  if (!parts) {
    return '-'
  }

  return `${parts.year}.${parts.month}.${parts.day} ${parts.hour}:${parts.minute}`
}