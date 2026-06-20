import { useState } from 'react'
import { YOGA_SCHEDULE } from '../data/yoga.js'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

const studioColors = {
  Ekam: '#1D9E75',
  Trini: '#7C5CBF',
  Dwe: '#C47B2B',
}

function ClassCard({ cls }) {
  return (
    <div style={{
      background: 'var(--surface)',
      borderRadius: '12px',
      padding: '14px 16px',
      borderLeft: cls.recommended ? '3px solid var(--accent)' : '3px solid transparent',
      display: 'flex',
      alignItems: 'center',
      gap: '14px',
    }}>
      <div style={{ minWidth: '52px', textAlign: 'center' }}>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>{cls.time}</div>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
          <span style={{
            fontSize: '15px',
            fontWeight: cls.recommended ? '600' : '400',
            color: 'var(--text)',
          }}>
            {cls.name}
          </span>
          {cls.recommended && <span style={{ fontSize: '13px' }}>⭐</span>}
          {cls.duration && (
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: '2px' }}>{cls.duration}</span>
          )}
        </div>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{cls.teacher}</div>
      </div>
      <div style={{
        fontSize: '11px',
        fontWeight: '600',
        color: studioColors[cls.studio] || '#888',
        background: `${studioColors[cls.studio]}22` || 'rgba(136,136,136,0.13)',
        padding: '3px 8px',
        borderRadius: '6px',
        letterSpacing: '0.04em',
        whiteSpace: 'nowrap',
      }}>
        {cls.studio}
      </div>
    </div>
  )
}

function Section({ title, classes }) {
  if (!classes || classes.length === 0) return null
  return (
    <div style={{ marginBottom: '24px' }}>
      <div style={{
        fontSize: '11px',
        fontWeight: '700',
        letterSpacing: '0.12em',
        color: 'var(--text-muted)',
        marginBottom: '10px',
        textTransform: 'uppercase',
      }}>
        {title}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {classes.map((cls, i) => <ClassCard key={i} cls={cls} />)}
      </div>
    </div>
  )
}

export default function YogaTab() {
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' })
  const defaultDay = DAYS.includes(today) ? today : 'Monday'
  const [selectedDay, setSelectedDay] = useState(defaultDay)

  const schedule = YOGA_SCHEDULE[selectedDay]

  return (
    <div style={{ padding: '20px 16px' }}>
      {/* Header */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ fontSize: '11px', letterSpacing: '0.15em', color: 'var(--accent)', fontWeight: '600', marginBottom: '4px' }}>
          YOGA SCHEDULE
        </div>
        <div style={{ fontSize: '22px', fontWeight: '700', color: 'var(--text)' }}>
          {selectedDay}
        </div>
      </div>

      {/* Day selector */}
      <div style={{
        display: 'flex',
        gap: '8px',
        marginBottom: '24px',
        overflowX: 'auto',
        paddingBottom: '4px',
        msOverflowStyle: 'none',
        scrollbarWidth: 'none',
      }}>
        {DAYS.map(day => (
          <button
            key={day}
            onClick={() => setSelectedDay(day)}
            style={{
              padding: '8px 14px',
              borderRadius: '20px',
              fontSize: '13px',
              fontWeight: '500',
              whiteSpace: 'nowrap',
              flexShrink: 0,
              minHeight: '36px',
              background: selectedDay === day ? 'var(--accent)' : 'var(--surface)',
              color: selectedDay === day ? '#fff' : 'var(--text-muted)',
              transition: 'all 0.15s ease',
            }}
          >
            {day.slice(0, 3)}
          </button>
        ))}
      </div>

      {/* AM/PM sections */}
      {schedule ? (
        <>
          <Section title="Morning" classes={schedule.AM} />
          <Section title="Evening" classes={schedule.PM} />
        </>
      ) : (
        <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '40px' }}>
          No yoga classes scheduled
        </div>
      )}
    </div>
  )
}
