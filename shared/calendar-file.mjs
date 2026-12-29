// A one-time snapshot. No chat, delivery channel, assistant or account data leaves the device.
const encoder = new TextEncoder()
function fold(line) {
  let bytes = 0, result = ''
  for (const character of line) {
    const size = encoder.encode(character).length
    if (bytes + size > 75) {
      result += '\r\n '
      bytes = 1
    }
    result += character
    bytes += size
  }
  return result
}
const stamp = ms => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
export function calendarFile(task, now = Date.now()) {
  const due = Date.parse(task?.dueAt)
  const title = String(task?.title || '').trim().replace(/[\x00-\x1f\x7f]+/g, ' ')
  if (task?.status !== 'pending' || !title || !task.id || !Number.isFinite(due) ||
      !/(?:Z|[+-]\d\d:\d\d)$/i.test(task.dueAt) || Math.floor(due/1000) <= Math.floor(now/1000) ||
      new Date(due).getUTCFullYear() > 9999) return ''
  const text = title.replace(/[\\;,]/g, '\\$&')
  // Keep an event ID stable after editing the same reminder, including across time zones.
  return [
    'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MioBot//Reminder//ZH','CALSCALE:GREGORIAN',
    'BEGIN:VEVENT','UID:'+encodeURIComponent(task.id)+'@miobot.local','DTSTAMP:'+stamp(now),
    'DTSTART:'+stamp(due),'DURATION:PT5M','SUMMARY:'+text,'TRANSP:TRANSPARENT',
    'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0S','DESCRIPTION:'+text,'END:VALARM',
    'END:VEVENT','END:VCALENDAR',''
  ].map(fold).join('\r\n')
}
export function downloadCalendar(task) {
  const content = calendarFile(task)
  if (!content) return false
  const url = URL.createObjectURL(new Blob([content], {type:'text/calendar;charset=utf-8'}))
  const a = document.createElement('a')
  a.download = 'MioBot.ics'
  a.href = url
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
  return true
}
