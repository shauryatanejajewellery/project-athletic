import { useState } from 'react'
import { supabase } from '../supabase.js'

function getMonday() {
  const d = new Date()
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  const monday = new Date(d)
  monday.setDate(d.getDate() + diff)
  const y = monday.getFullYear()
  const m = String(monday.getMonth() + 1).padStart(2, '0')
  const dd = String(monday.getDate()).padStart(2, '0')
  return `${y}-${m}-${dd}`
}

const QUESTIONS = [
  {
    key: 'hip_status',
    label: 'Hips & back',
    options: [
      { value: 'significantly_better', label: 'Significantly better' },
      { value: 'slightly_better', label: 'Slightly better' },
      { value: 'same', label: 'Same' },
      { value: 'worse', label: 'Worse' },
    ],
  },
  {
    key: 'physio_consistency',
    label: 'Physio consistency',
    options: [
      { value: 'all', label: 'All sessions' },
      { value: 'most', label: 'Most' },
      { value: 'some', label: 'Some' },
      { value: 'barely', label: 'Barely' },
    ],
  },
  {
    key: 'yoga_sessions',
    label: 'Yoga sessions',
    options: [
      { value: '3', label: '3+' },
      { value: '2', label: '2' },
      { value: '1', label: '1' },
      { value: '0', label: '0' },
    ],
  },
  {
    key: 'tennis_sessions',
    label: 'Tennis sessions',
    options: [
      { value: '0', label: '0' },
      { value: '1-2', label: '1–2' },
      { value: '3', label: '3' },
      { value: '4+', label: '4+' },
    ],
  },
  {
    key: 'sleep_avg',
    label: 'Sleep average',
    options: [
      { value: '7+', label: '7h+' },
      { value: '6-7', label: '6–7h' },
      { value: 'under6', label: 'Under 6h' },
    ],
  },
  {
    key: 'energy_level',
    label: 'Energy on court',
    options: [
      { value: 'strong', label: 'Strong' },
      { value: 'decent', label: 'Decent' },
      { value: 'flat', label: 'Flat' },
      { value: 'didnt_play', label: "Didn't play" },
    ],
  },
]

function PillGroup({ options, value, onChange }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
      {options.map(opt => {
        const active = value === opt.value
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            style={{
              padding: '9px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: '500',
              border: `0.5px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
              background: active ? 'var(--accent-dim)' : 'var(--surface2)',
              color: active ? 'var(--accent)' : 'var(--text-muted)',
              transition: 'all 0.15s', letterSpacing: '0.02em',
              minHeight: '42px',
            }}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

export default function CheckInTab() {
  const [answers, setAnswers] = useState({})
  const [notes, setNotes] = useState('')
  const [status, setStatus] = useState('idle') // idle | saving | success | error

  const weekStart = getMonday()
  const weekLabel = new Date(weekStart + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

  const set = (key, val) => setAnswers(prev => ({ ...prev, [key]: val }))

  const canSubmit = QUESTIONS.every(q => answers[q.key])

  const handleSubmit = async () => {
    if (!canSubmit) return
    setStatus('saving')
    console.log('[Athletic] Check-in submit:', { week_start: weekStart, ...answers, notes })

    try {
      const { error } = await supabase
        .from('weekly_checkins')
        .upsert({
          week_start: weekStart,
          hip_status: answers.hip_status,
          physio_consistency: answers.physio_consistency,
          yoga_sessions: parseInt(answers.yoga_sessions) || answers.yoga_sessions,
          tennis_sessions: answers.tennis_sessions,
          sleep_avg: answers.sleep_avg,
          energy_level: answers.energy_level,
          notes: notes.trim() || null,
        }, { onConflict: 'week_start', returning: 'minimal' })

      if (error) {
        console.error('[Athletic] Check-in error:', error.code, error.message, error.details, error.hint)
        setStatus('error')
      } else {
        console.log('[Athletic] Check-in saved')
        setStatus('success')
      }
    } catch (err) {
      console.error('[Athletic] Check-in exception:', err)
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div style={{ padding: '28px 18px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', textAlign: 'center' }}>
        <div style={{ fontFamily: 'var(--serif)', fontSize: '32px', fontWeight: '400', color: 'var(--accent)', marginBottom: '12px', fontStyle: 'italic' }}>
          Logged.
        </div>
        <div style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '32px' }}>Week of {weekLabel}</div>
        <button
          onClick={() => { setStatus('idle'); setAnswers({}); setNotes('') }}
          style={{ fontSize: '13px', color: 'var(--text-muted)', borderBottom: '0.5px solid var(--border)', paddingBottom: '2px' }}
        >
          Edit response
        </button>
      </div>
    )
  }

  return (
    <div style={{ padding: '28px 18px 8px' }}>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ fontSize: '10px', letterSpacing: '0.22em', color: 'var(--text-dim)', fontWeight: '500', marginBottom: '8px', textTransform: 'uppercase' }}>
          Project Athletic
        </div>
        <h1 style={{ fontFamily: 'var(--serif)', fontSize: '30px', fontWeight: '400', color: 'var(--text)', lineHeight: 1.1, marginBottom: '6px', letterSpacing: '0.01em' }}>
          Weekly Check-in
        </h1>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Week of {weekLabel}</div>
      </div>

      {/* Questions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {QUESTIONS.map(q => (
          <div key={q.key}>
            <div style={{ fontSize: '12px', letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '10px', fontWeight: '500' }}>
              {q.label}
            </div>
            <PillGroup options={q.options} value={answers[q.key]} onChange={val => set(q.key, val)} />
          </div>
        ))}

        {/* Notes */}
        <div>
          <div style={{ fontSize: '12px', letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '10px', fontWeight: '500' }}>
            Notes
          </div>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="What stood out this week? Pain patterns, breakthroughs, adjustments needed…"
            style={{
              width: '100%', minHeight: '100px', background: 'var(--surface)', border: '0.5px solid var(--border)',
              borderRadius: '10px', padding: '13px 14px', color: 'var(--text)', fontSize: '14px',
              fontFamily: 'var(--serif)', lineHeight: '1.7', resize: 'vertical',
              outline: 'none', fontStyle: 'italic',
            }}
          />
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={!canSubmit || status === 'saving'}
          style={{
            width: '100%', padding: '16px', borderRadius: '10px', fontSize: '14px',
            fontWeight: '500', letterSpacing: '0.06em', textTransform: 'uppercase',
            background: canSubmit ? 'var(--accent)' : 'var(--surface2)',
            color: canSubmit ? '#16140F' : 'var(--text-dim)',
            border: 'none', transition: 'all 0.2s',
            opacity: status === 'saving' ? 0.7 : 1,
            minHeight: '52px',
          }}
        >
          {status === 'saving' ? 'Saving…' : 'Log This Week'}
        </button>

        {status === 'error' && (
          <div style={{ fontSize: '12px', color: '#9E5050', textAlign: 'center', letterSpacing: '0.03em' }}>
            Save failed — check console for details
          </div>
        )}
      </div>

      <div style={{ height: '16px' }} />
    </div>
  )
}
