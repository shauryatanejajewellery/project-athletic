import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../supabase.js'
import { DAILY_SCHEDULE, NIGHTLY_FOAM } from '../data/schedule.js'
import { ExerciseSvgs } from '../data/exerciseSvgs.jsx'

function getToday() {
  const d = new Date()
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getDayOfWeek() { return new Date().getDay() }

function formatDate() {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}

function buildCheckableIds(blocks) {
  const ids = []
  for (const block of blocks) {
    if (block.type === 'physio' && block.exercises) {
      block.exercises.forEach(ex => { if (ex) ids.push(`${block.id}_ex_${ex.id}`) })
    } else {
      ids.push(block.exerciseId || block.id)
    }
  }
  return ids
}

const TYPE_LABELS = { foam: 'Foam Roll', physio: 'Physio', tennis: 'Tennis', yoga: 'Yoga', rest: 'Rest', routine: 'Routine', pool: 'Pool' }
const TYPE_COLORS = { foam: '#8A7A5A', physio: '#B8893A', tennis: '#6A8A5A', yoga: '#5A6A8A', rest: '#4A4540', routine: '#4A4540', pool: '#5A7A8A' }

function Checkmark({ checked, onChange, size = 46 }) {
  return (
    <button
      onClick={onChange}
      style={{
        width: size, height: size, minWidth: size, borderRadius: '50%',
        border: checked ? 'none' : '0.5px solid var(--border)',
        background: checked ? 'var(--accent)' : 'transparent',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 0.2s ease', flexShrink: 0,
      }}
      aria-checked={checked} role="checkbox"
    >
      {checked && (
        <svg width="17" height="17" viewBox="0 0 18 18" fill="none">
          <path d="M4 9.5L7.5 13L14 6" stroke="#16140F" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      )}
    </button>
  )
}

function ExerciseRow({ exercise, checked, onToggle, isLast }) {
  const [expanded, setExpanded] = useState(false)
  if (!exercise) return null
  const Svg = ExerciseSvgs[exercise.id]

  return (
    <div style={{ borderBottom: isLast ? 'none' : '0.5px solid var(--border)' }}>
      <div
        style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 0', cursor: 'pointer' }}
        onClick={() => setExpanded(e => !e)}
      >
        <div style={{ flex: 1 }}>
          <div style={{
            fontSize: '14px', fontWeight: '500', letterSpacing: '0.01em', marginBottom: '3px',
            color: checked ? 'var(--text-dim)' : 'var(--text)',
            textDecoration: checked ? 'line-through' : 'none',
          }}>
            {exercise.name}
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '11px', color: 'var(--accent)', letterSpacing: '0.04em' }}>{exercise.sets}</span>
            {exercise.note && <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>· {exercise.note}</span>}
            <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>{expanded ? '· less' : '· form cues'}</span>
          </div>
        </div>
        <Checkmark checked={checked} onChange={(e) => { e.stopPropagation(); onToggle() }} size={40} />
      </div>

      {expanded && (
        <div style={{ padding: '0 0 16px 0', borderTop: '0.5px solid var(--border)', paddingTop: '14px' }}>
          {Svg && (
            <div style={{ background: 'var(--bg)', borderRadius: '8px', padding: '10px 6px 6px', marginBottom: '12px', border: '0.5px solid var(--border)' }}>
              <Svg />
            </div>
          )}
          <p style={{ fontSize: '13px', lineHeight: '1.75', color: 'var(--text-muted)', fontFamily: 'var(--serif)', fontStyle: 'italic' }}>
            {exercise.cue}
          </p>
        </div>
      )}
    </div>
  )
}

function BlockCard({ block, completed, onToggle, exerciseChecked, onToggleExercise }) {
  const [expanded, setExpanded] = useState(false)
  const isPhysio = block.type === 'physio' && block.exercises?.length > 0
  const isRest = block.type === 'rest'
  const color = TYPE_COLORS[block.type] || '#4A4540'
  const typeLabel = TYPE_LABELS[block.type] || block.type

  const validExercises = block.exercises?.filter(Boolean) ?? []
  const blockChecked = isPhysio
    ? validExercises.every(ex => exerciseChecked(`${block.id}_ex_${ex.id}`))
    : completed
  const doneCount = isPhysio ? validExercises.filter(ex => exerciseChecked(`${block.id}_ex_${ex.id}`)).length : 0

  return (
    <div style={{
      background: 'var(--surface)', borderRadius: '12px', overflow: 'hidden',
      border: `0.5px solid ${blockChecked ? 'rgba(184,137,58,0.4)' : 'var(--border)'}`,
      transition: 'border-color 0.3s',
    }}>
      <div
        style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '16px', cursor: isPhysio ? 'pointer' : 'default' }}
        onClick={isPhysio ? () => setExpanded(e => !e) : undefined}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', minWidth: '58px' }}>
          <span style={{
            fontSize: '9px', fontWeight: '600', letterSpacing: '0.1em', color,
            textTransform: 'uppercase', background: `${color}18`, padding: '2px 6px', borderRadius: '3px',
          }}>
            {typeLabel}
          </span>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.02em' }}>{block.time}</span>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '3px' }}>
            <span style={{
              fontSize: '15px', fontFamily: 'var(--serif)', fontWeight: '500', letterSpacing: '0.01em',
              color: blockChecked ? 'var(--text-dim)' : 'var(--text)',
              textDecoration: blockChecked ? 'line-through' : 'none',
            }}>
              {block.label}
            </span>
            {block.optional && (
              <span style={{ fontSize: '9px', letterSpacing: '0.08em', color: 'var(--text-dim)', border: '0.5px solid var(--border)', padding: '2px 6px', borderRadius: '3px', textTransform: 'uppercase' }}>
                Optional
              </span>
            )}
          </div>
          {block.sublabel && <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{block.sublabel}</div>}
          {isPhysio && (
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
              <span style={{ color: doneCount === validExercises.length ? 'var(--accent)' : 'var(--text-muted)' }}>{doneCount}/{validExercises.length}</span>
              {' '}exercises ·{' '}
              <span style={{ color: 'var(--accent)' }}>{expanded ? 'collapse' : 'expand'}</span>
            </div>
          )}
        </div>

        {!isPhysio && !isRest && (
          <Checkmark checked={completed} onChange={(e) => { e.stopPropagation(); onToggle() }} />
        )}
        {isPhysio && (
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none"
            style={{ flexShrink: 0, transition: 'transform 0.22s', transform: expanded ? 'rotate(180deg)' : 'none' }}>
            <path d="M4 6.5L9 11.5L14 6.5" stroke="var(--text-dim)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </div>

      {isPhysio && expanded && (
        <div style={{ padding: '0 16px 4px 16px', borderTop: '0.5px solid var(--border)' }}>
          {validExercises.map((ex, idx) => (
            <ExerciseRow
              key={ex.id}
              exercise={ex}
              checked={exerciseChecked(`${block.id}_ex_${ex.id}`)}
              onToggle={() => onToggleExercise(`${block.id}_ex_${ex.id}`)}
              isLast={idx === validExercises.length - 1}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default function TodayTab() {
  const [completed, setCompleted] = useState({})
  const [loading, setLoading] = useState(true)
  const [saveError, setSaveError] = useState(false)

  const today = getToday()
  const dayOfWeek = getDayOfWeek()
  const daySchedule = DAILY_SCHEDULE[dayOfWeek]
  const allBlocks = [...(daySchedule?.blocks || []), NIGHTLY_FOAM]
  const allIds = buildCheckableIds(allBlocks)
  const completedCount = allIds.filter(id => completed[id]).length
  const totalCount = allIds.length
  const progress = totalCount > 0 ? completedCount / totalCount : 0

  useEffect(() => {
    async function loadLogs() {
      console.log('[Athletic] Loading logs for', today)
      try {
        const { data, error } = await supabase
          .from('daily_logs')
          .select('exercise_id, completed')
          .eq('date', today)

        if (error) {
          console.error('[Athletic] SELECT error:', error.code, error.message, error.details, error.hint)
          setLoading(false)
          return
        }

        console.log('[Athletic] Loaded', data?.length ?? 0, 'rows:', data)
        const map = {}
        data?.forEach(row => { if (row.completed) map[row.exercise_id] = true })
        setCompleted(map)
      } catch (err) {
        console.error('[Athletic] Load exception:', err)
      }
      setLoading(false)
    }
    loadLogs()
  }, [today])

  const toggleItem = useCallback(async (id, newVal) => {
    setCompleted(prev => ({ ...prev, [id]: newVal }))
    setSaveError(false)
    console.log('[Athletic] Upsert:', { date: today, exercise_id: id, completed: newVal })

    try {
      const { error } = await supabase
        .from('daily_logs')
        .upsert(
          { date: today, exercise_id: id, completed: newVal },
          { onConflict: 'date,exercise_id', returning: 'minimal' }
        )

      if (error) {
        console.error('[Athletic] UPSERT error:', error.code, error.message, error.details, error.hint)
        setSaveError(true)
        setCompleted(prev => ({ ...prev, [id]: !newVal }))
      } else {
        console.log('[Athletic] Upsert OK')
      }
    } catch (err) {
      console.error('[Athletic] Upsert exception:', err)
      setSaveError(true)
      setCompleted(prev => ({ ...prev, [id]: !newVal }))
    }
  }, [today])

  const isCompleted = (id) => !!completed[id]
  const exerciseChecked = (id) => !!completed[id]

  return (
    <div style={{ padding: '28px 18px 8px' }}>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ fontSize: '10px', letterSpacing: '0.22em', color: 'var(--text-dim)', fontWeight: '500', marginBottom: '8px', textTransform: 'uppercase' }}>
          Project Athletic
        </div>
        <h1 style={{ fontFamily: 'var(--serif)', fontSize: '32px', fontWeight: '400', color: 'var(--text)', lineHeight: 1.1, marginBottom: '6px', letterSpacing: '0.01em' }}>
          {daySchedule?.label || 'Today'}
        </h1>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)', letterSpacing: '0.03em' }}>{formatDate()}</div>
      </div>

      {/* Progress */}
      <div style={{ background: 'var(--surface)', borderRadius: '10px', padding: '16px', marginBottom: '24px', border: '0.5px solid var(--border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '12px' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
            {loading ? 'Loading…' : `${completedCount} of ${totalCount} complete`}
          </span>
          <span style={{ fontFamily: 'var(--serif)', fontSize: '22px', fontWeight: '500', color: progress === 1 ? 'var(--accent)' : 'var(--text)' }}>
            {Math.round(progress * 100)}%
          </span>
        </div>
        <div style={{ height: '1.5px', background: 'var(--border)', borderRadius: '1px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progress * 100}%`, background: 'var(--accent)', transition: 'width 0.4s ease' }} />
        </div>
        {saveError && (
          <div style={{ fontSize: '11px', color: '#9E5050', marginTop: '8px', letterSpacing: '0.03em' }}>
            Save failed — check console (F12) for details
          </div>
        )}
      </div>

      {/* Schedule */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {allBlocks.map(block => {
          const simpleId = block.exerciseId || block.id
          return (
            <BlockCard
              key={block.id}
              block={block}
              completed={isCompleted(simpleId)}
              onToggle={() => toggleItem(simpleId, !isCompleted(simpleId))}
              exerciseChecked={exerciseChecked}
              onToggleExercise={(exId) => toggleItem(exId, !exerciseChecked(exId))}
            />
          )
        })}
      </div>

      {completedCount === totalCount && totalCount > 0 && (
        <div style={{ textAlign: 'center', padding: '32px 0 16px', fontFamily: 'var(--serif)', fontSize: '20px', fontStyle: 'italic', color: 'var(--accent)', letterSpacing: '0.03em' }}>
          Day complete.
        </div>
      )}
      <div style={{ height: '16px' }} />
    </div>
  )
}
