import React, { useState } from 'react'
import { downloadCalendar } from '../shared/calendar-file.mjs'

export function CalendarExport({ task, busy, control: Control, mobile = false }) {
  const [feedback, setFeedback] = useState('')
  if (task.status !== 'pending') return null
  function save() {
    setFeedback(downloadCalendar(task)
      ? '已生成 .ics 文件。打开文件后，在日历里确认导入。'
      : '这条提醒已过期或时间不完整，请先核对时间。')
  }
  return <div className={mobile ? 'mm-note' : 'small muted'}>
    <Control secondary disabled={busy} onClick={save}>导出到日历</Control>
    <p role="status">{feedback || '下载单次提醒文件。改期、暂停或取消后，已导入的日历需要另行调整。'}</p>
  </div>
}
