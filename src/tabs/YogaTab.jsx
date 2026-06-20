import { useState } from 'react'
import { YOGA_SCHEDULE } from '../data/yoga.js'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

const STUDIO_COLORS = {
  Ekam: '#6A8A5A',
  Trini: '#5A6A8A',
  Dwe: '#8A7A5A',
}

function ClassCard({ cls }) {
  const studioColor = STUDIO_COLORS[cls.studio] || '#5A5A5A'
  return (
    <div style={{
      background: 'var(--surface2)', borderRadius: '10px', padding: '14px',
      borderLeft: `2px solid ${cls.recommended ? 'var(--accent)' : 'transparent'}`,
      display: 'flex', alignItems: 'flex-start', gap: '12px',
      border: `0.5px solid ${cls.recommended ? 'rgba(184,137,58,0.25)' : 'var(--border)'}`,
      borderLeftWidth: '2px',
      borderLeftColor: cls.recommended ? 'var(--accent)' : 'var(--border)',
    }}>
      <div style={{ minWidth: '48px', paddingTop: '1px' }}>
        <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums', letterSpacing: '0.02em' }}>
          {cls.time}
        </div>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '3px', flexWrap: 'wrap' }}>
          <span style={{
            fontFamily: 'var(--serif)', fontSize: '15px',
            fontWeight: cls.recommended ? '500' : '400',
            color: cls.recommended ? 'var(--text)' : 'var(--text)',
          }}>
            {cls.name}
          </span>
          {cls.recommended && (
            <span style={{ fontSize: '9px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent)', fontWeight: '600' }}>
              Rec
            </span>
          )}
          {cls.duration && (
            <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>{cls.duration}</span>
          )}
        </div>
        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{cls.teacher}</div>
      </div>
      <div style={{
        fontSize: '9px', fontWeight: '600', letterSpacing: '0.08em', textTransform: 'uppercase',
        color: studioColor, background: `${studioColor}18`,
        padding: '3px 7px', borderRadius: '4px', whiteSpace: 'nowrap', flexShrink: 0, marginTop: '2px',
      }}>
        {cls.studio}
      </div>
    </div>
  )
}

function Section({ title, classes }) {
  if (!classes?.length) return null
  return (
    <div style={{ marginBottom: '24px' }}>
      <div style={{ fontSize: '10px', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-dim)', marginBottom: '10px', fontWeight: '500' }}>
        {title}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
        {classes.map((cls, i) => <ClassCard key={i} cls={cls} />)}
      </div>
    </div>
  )
}

export default function YogaTab() {
  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' })
  const defaultDay = DAYS.includes(todayName) ? todayName : 'Monday'
  const [selectedDay, setSelectedDay] = useState(defaultDay)

  const schedule = YOGA_SCHEDULE[selectedDay]

  return (
    <div style={{ padding: '28px 18px 8px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontSize: '10px', letterSpacing: '0.22em', color: 'var(--text-dim)', fontWeight: '500', marginBottom: '8px', textTransform: 'uppercase' }}>
          Project Athletic
        </div>
        <h1 style={{ fontFamily: 'var(--serif)', fontSize: '30px', fontWeight: '400', color: 'var(--text)', lineHeight: 1.1, letterSpacing: '0.01em' }}>
          Yoga Schedule
        </h1>
      </div>

      {/* Day selector */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '28px' }}>
        {DAYS.map((day, i) => {
          const active = selectedDay === day
          const isToday = todayName === day
          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              style={{
                flex: 1, padding: '10px 4px', borderRadius: '10px', fontSize: '11px',
                fontWeight: '500', letterSpacing: '0.04em', textTransform: 'uppercase',
                background: active ? 'var(--accent)' : isToday ? 'var(--surface2)' : 'var(--surface)',
                color: active ? '#16140F' : isToday ? 'var(--accent)' : 'var(--text-muted)',
                border: `0.5px solid ${active ? 'var(--accent)' : isToday ? 'rgba(184,137,58,0.25)' : 'var(--border)'}`,
                transition: 'all 0.15s', minHeight: '42px',
              }}
            >
              {DAY_SHORT[i]}
            </button>
          )
        })}
      </div>

      {/* Selected day header */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ fontFamily: 'var(--serif)', fontSize: '20px', fontWeight: '400', color: 'var(--text)' }}>
          {selectedDay}
        </div>
        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
          {schedule?.AM?.filter(c => c.recommended).length + (schedule?.PM?.filter(c => c.recommended).length ?? 0)} recommended classes
        </div>
      </div>

      {/* Studio legend */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
        {Object.entries(STUDIO_COLORS).map(([name, color]) => (
          <div key={name} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: color }} />
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{name}</span>
          </div>
        ))}
      </div>

      {schedule ? (
        <>
          <Section title="Morning" classes={schedule.AM} />
          <Section title="Evening" classes={schedule.PM} />
        </>
      ) : (
        <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '40px', fontFamily: 'var(--serif)', fontStyle: 'italic' }}>
          No classes scheduled
        </div>
      )}

      <div style={{ height: '16px' }} />
    </div>
  )
}
