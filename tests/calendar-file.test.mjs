import test from 'node:test'
import assert from 'node:assert/strict'
import ICAL from 'ical.js'
import {calendarFile} from '../shared/calendar-file.mjs'

const now = Date.parse('2026-01-09T00:00:00Z')
const task = {id:'sample/001',dueAt:'2026-01-10T01:15:00+08:00',title:'对齐访谈,补充;纪要\\版本🌊'.repeat(7),status:'pending',channel:'secret'}
function event(t) {
  const file = calendarFile(t,now)
  assert.ok(file.split('\r\n').every(line=>Buffer.byteLength(line)<=75))
  assert.ok(!file.includes('secret'))
  return new ICAL.Component(ICAL.parse(file)).getFirstSubcomponent('vevent')
}
test('round-trip multilingual text, UTC day boundary, stable identity and one alarm',()=>{
  const item=event(task)
  const edited=event({...task,dueAt:'2026-01-11T09:00:00Z'})
  assert.equal(item.getFirstPropertyValue('summary'),task.title)
  assert.equal(item.getFirstPropertyValue('dtstart').toJSDate().toISOString(),'2026-01-09T17:15:00.000Z')
  assert.equal(item.getFirstPropertyValue('uid'),edited.getFirstPropertyValue('uid'))
  assert.notEqual(item.getFirstPropertyValue('dtstart').toString(),edited.getFirstPropertyValue('dtstart').toString())
  assert.equal(item.getAllSubcomponents('valarm').length,1)
  assert.equal(item.getFirstSubcomponent('valarm').getFirstPropertyValue('trigger').toSeconds(),0)
})
test('no export for inactive tasks, invalid dates, missing offsets or expired times',()=>{
  for(const status of ['draft','cancelled','done','sending','overdue','paused','failed'])assert.equal(calendarFile({...task,status},now),'')
  for(const dueAt of ['?','2026-01-09T00:00:00Z','2026-01-10T10:00:00','2020-02-02T00:00:00Z'])assert.equal(calendarFile({...task,dueAt},now),'')
})
test('user text cannot insert new calendar properties',()=>{
  const item=event({...task,title:'访谈\r\nATTENDEE:abc\nBEGIN:VALARM'})
  assert.equal(item.getAllProperties('attendee').length,0)
  assert.equal(item.getAllSubcomponents('valarm').length,1)
})
