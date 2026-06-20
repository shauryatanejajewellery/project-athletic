import { useState } from 'react'
import { DAILY_SCHEDULE, NIGHTLY_FOAM } from '../data/schedule.js'

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const DAY_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function getWeekDates() {
  const today = new Date()
  const dayOfWeek = today.getDay() // 0=Sun
  // Start Monday
  const monday = new Date(today)
  monday.setDate(today.getDate() - ((dayOfWeek + 6) % 7))
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    return d
  })
}

const TYPE_COLORS = { foam: '#8A7A5A', physio: '#B8893A', tennis: '#6A8A5A', yoga: '#5A6A8A', rest: '#4A4540', routine: '#4A4540', pool: '#5A7A8A' }
const TYPE_LABELS = { foam: 'Foam Roll', physio: 'Physio', tennis: 'Tennis', yoga: 'Yoga', rest: 'Rest', routine: 'Routine', pool: 'Pool' }

function ScheduleBlock({ block }) {
  const color = TYPE_COLORS[block.type] || '#4A4540'
  const label = TYPE_LABELS[block.type] || block.type
  const isPhysio = block.type === 'physio' && block.exercises?.length > 0
  const validExercises = block.exercises?.filter(Boolean) ?? []

  return (
    <div style={{
      background: 'var(--surface2)', borderRadius: '10px', padding: '13px 14px',
      border: '0.5px solid var(--border)', display: 'flex', gap: '12px', alignItems: 'flex-start',
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '56px' }}>
        <span style={{
          fontSize: '9px', fontWeight: '600', letterSpacing: '0.1em', color,
          textTransform: 'uppercase', background: `${color}18`, padding: '2px 5px', borderRadius: '3px',
        }}>
          {label}
        </span>
        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{block.time}</span>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: block.sublabel ? '3px' : 0 }}>
          <span style={{ fontSize: '14px', fontFamily: 'var(--serif)', fontWeight: '500', color: 'var(--text)' }}>
            {block.label}
          </span>
          {block.optional && (
            <span style={{ fontSize: '9px', color: 'var(--text-dim)', border: '0.5px solid var(--border)', padding: '2px 5px', borderRadius: '3px', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
              Optional
            </span>
          )}
        </div>
        {block.sublabel && <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{block.sublabel}</div>}
        {isPhysio && (
          <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
            {validExercises.map(ex => (
              <span key={ex.id} style={{
                fontSize: '10px', color: 'var(--text-muted)', background: 'var(--bg)',
                border: '0.5px solid var(--border)', padding: '2px 7px', borderRadius: '3px',
              }}>
                Ex {ex.id}. {ex.name.split(' ').slice(0, 2).join(' ')}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default function WeekTab() {
  const weekDates = getWeekDates()
  const todayIdx = new Date().getDay()
  // Map our weekDates index (0=Mon) to JS day (1=Mon)
  const [selectedIdx, setSelectedIdx] = useState(() => {
    // default to today's position in the Mon-Sun strip
    const jsDay = new Date().getDay() // 0=Sun
    return jsDay === 0 ? 6 : jsDay - 1 // convert to 0=Mon index
  })

  const selectedDate = weekDates[selectedIdx]
  const jsDay = selectedDate.getDay()
  const daySchedule = DAILY_SCHEDULE[jsDay]
  const allBlocks = [...(daySchedule?.blocks || []), NIGHTLY_FOAM]

  const isToday = (date) => {
    const t = new Date()
    return date.getDate() === t.getDate() && date.getMonth() === t.getMonth() && date.getFullYear() === t.getFullYear()
  }

  return (
    <div style={{ padding: '28px 18px 8px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontSize: '10px', letterSpacing: '0.22em', color: 'var(--text-dim)', fontWeight: '500', marginBottom: '8px', textTransform: 'uppercase' }}>
          Project Athletic
        </div>
        <h1 style={{ fontFamily: 'var(--serif)', fontSize: '30px', fontWeight: '400', color: 'var(--text)', lineHeight: 1.1, letterSpacing: '0.01em' }}>
          This Week
        </h1>
      </div>

      {/* 7-day strip */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '28px' }}>
        {weekDates.map((date, idx) => {
          const active = idx === selectedIdx
          const today = isToday(date)
          return (
            <button
              key={idx}
              onClick={() => setSelectedIdx(idx)}
              style={{
                flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
                padding: '10px 4px', borderRadius: '10px', gap: '5px', minHeight: '60px',
                background: active ? 'var(--accent)' : today ? 'var(--surface2)' : 'var(--surface)',
                border: `0.5px solid ${active ? 'var(--accent)' : today ? 'rgba(184,137,58,0.25)' : 'var(--border)'}`,
                transition: 'all 0.15s',
              }}
            >
              <span style={{ fontSize: '9px', letterSpacing: '0.06em', textTransform: 'uppercase', color: active ? 'rgba(22,20,15,0.7)' : 'var(--text-muted)', fontWeight: '500' }}>
                {DAY_NAMES[(idx + 1) % 7]}
              </span>
              <span style={{ fontFamily: 'var(--serif)', fontSize: '18px', fontWeight: '500', color: active ? '#16140F' : today ? 'var(--accent)' : 'var(--text)', lineHeight: 1 }}>
                {date.getDate()}
              </span>
            </button>
          )
        })}
      </div>

      {/* Selected day label */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '12px', color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
          {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
        <div style={{ fontFamily: 'var(--serif)', fontSize: '20px', fontWeight: '400', color: 'var(--text)', marginTop: '2px' }}>
          {DAY_FULL[jsDay]}
        </div>
      </div>

      {/* Blocks */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {allBlocks.map((block, i) => <ScheduleBlock key={i} block={block} />)}
      </div>
      <div style={{ height: '16px' }} />
    </div>
  )
}
