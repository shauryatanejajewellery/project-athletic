import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../supabase.js'
import { DAILY_SCHEDULE, NIGHTLY_FOAM } from '../data/schedule.js'

const TYPE_COLORS = {
  foam: '#6B9FD4',
  physio: '#1D9E75',
  tennis: '#E8A838',
  yoga: '#9B7FD4',
  rest: '#888',
  routine: '#888',
  pool: '#6B9FD4',
}

const TYPE_ICONS = {
  foam: '🫁',
  physio: '💪',
  tennis: '🎾',
  yoga: '🧘',
  rest: '😴',
  routine: '☀️',
  pool: '🏊',
}

function getToday() {
  const d = new Date()
  return d.toISOString().split('T')[0]
}

function getDayOfWeek() {
  return new Date().getDay()
}

function formatDate() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

// Build a flat list of all checkable item IDs for today
function buildCheckableIds(blocks) {
  const ids = []
  for (const block of blocks) {
    if (block.type === 'physio' && block.exercises) {
      block.exercises.forEach((ex, i) => {
        if (ex) ids.push(`${block.id}_ex_${ex.id}`)
      })
    } else {
      ids.push(block.exerciseId || block.id)
    }
  }
  return ids
}

function Checkbox({ checked, onChange, size = 44 }) {
  return (
    <button
      onClick={onChange}
      style={{
        width: size,
        height: size,
        minWidth: size,
        borderRadius: '50%',
        border: checked ? 'none' : '2px solid var(--border)',
        background: checked ? 'var(--accent)' : 'transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.18s ease',
        flexShrink: 0,
      }}
      aria-checked={checked}
      role="checkbox"
    >
      {checked && (
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <path d="M4 9.5L7.5 13L14 6" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      )}
    </button>
  )
}

function ExerciseRow({ exercise, checked, onToggle }) {
  if (!exercise) return null
  return (
    <div style={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: '12px',
      padding: '10px 0',
      borderBottom: '1px solid var(--border)',
    }}>
      <div style={{ flex: 1, paddingTop: '2px' }}>
        <div style={{ fontSize: '14px', fontWeight: '500', color: checked ? 'var(--text-muted)' : 'var(--text)', marginBottom: '4px' }}>
          {exercise.name}
        </div>
        <div style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.5', marginBottom: '3px' }}>
          {exercise.cue}
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{
            fontSize: '11px',
            color: 'var(--accent)',
            background: 'var(--accent-dim)',
            padding: '2px 8px',
            borderRadius: '4px',
            fontWeight: '600',
          }}>{exercise.sets}</span>
          {exercise.note && (
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>· {exercise.note}</span>
          )}
        </div>
      </div>
      <Checkbox checked={checked} onChange={onToggle} size={36} />
    </div>
  )
}

function BlockCard({ block, completed, onToggle, exerciseChecked, onToggleExercise }) {
  const [expanded, setExpanded] = useState(false)
  const isPhysio = block.type === 'physio' && block.exercises && block.exercises.length > 0
  const color = TYPE_COLORS[block.type] || '#888'
  const icon = TYPE_ICONS[block.type] || '•'

  // For physio blocks, checked means all exercises done
  const blockChecked = isPhysio
    ? block.exercises.filter(Boolean).every(ex => exerciseChecked(`${block.id}_ex_${ex.id}`))
    : completed

  return (
    <div style={{
      background: 'var(--surface)',
      borderRadius: '14px',
      overflow: 'hidden',
      border: '1px solid var(--border)',
      transition: 'border-color 0.2s',
      borderColor: blockChecked ? 'var(--accent)' : 'var(--border)',
    }}>
      {/* Main row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '14px 16px',
          cursor: isPhysio ? 'pointer' : 'default',
        }}
        onClick={isPhysio ? () => setExpanded(e => !e) : undefined}
      >
        {/* Time + icon column */}
        <div style={{ minWidth: '52px', textAlign: 'center' }}>
          <div style={{
            fontSize: '11px',
            color: color,
            fontWeight: '600',
            marginBottom: '3px',
            letterSpacing: '0.03em',
          }}>
            {block.time}
          </div>
          <div style={{ fontSize: '18px' }}>{icon}</div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{
              fontSize: '15px',
              fontWeight: '600',
              color: blockChecked ? 'var(--text-muted)' : 'var(--text)',
              textDecoration: blockChecked ? 'line-through' : 'none',
            }}>
              {block.label}
            </span>
            {block.optional && (
              <span style={{
                fontSize: '10px',
                color: 'var(--accent)',
                background: 'var(--accent-dim)',
                padding: '2px 6px',
                borderRadius: '4px',
                fontWeight: '600',
                opacity: 0.8,
              }}>
                OPTIONAL
              </span>
            )}
          </div>
          {block.sublabel && (
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>
              {block.sublabel}
            </div>
          )}
          {isPhysio && (
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
              {block.exercises.filter(Boolean).filter(ex => exerciseChecked(`${block.id}_ex_${ex.id}`)).length}/{block.exercises.filter(Boolean).length} done
              {' · '}
              <span style={{ color: 'var(--accent)' }}>{expanded ? 'tap to close' : 'tap to expand'}</span>
            </div>
          )}
        </div>

        {/* Checkbox — only for non-physio blocks */}
        {!isPhysio && (
          <Checkbox
            checked={completed}
            onChange={(e) => { e.stopPropagation(); onToggle() }}
          />
        )}

        {/* Expand chevron for physio */}
        {isPhysio && (
          <div style={{
            color: 'var(--text-muted)',
            fontSize: '14px',
            transform: expanded ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.2s',
            padding: '8px',
          }}>
            ▾
          </div>
        )}
      </div>

      {/* Expanded exercises */}
      {isPhysio && expanded && (
        <div style={{ padding: '0 16px 12px 16px', borderTop: '1px solid var(--border)' }}>
          {block.exercises.filter(Boolean).map((ex) => {
            const exId = `${block.id}_ex_${ex.id}`
            return (
              <ExerciseRow
                key={exId}
                exercise={ex}
                checked={exerciseChecked(exId)}
                onToggle={() => onToggleExercise(exId)}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function TodayTab() {
  const [completed, setCompleted] = useState({}) // { [id]: true }
  const [loading, setLoading] = useState(true)

  const today = getToday()
  const dayOfWeek = getDayOfWeek()
  const daySchedule = DAILY_SCHEDULE[dayOfWeek]
  const allBlocks = [...(daySchedule?.blocks || []), NIGHTLY_FOAM]

  // Build full list of checkable IDs
  const allIds = buildCheckableIds(allBlocks)
  const completedCount = allIds.filter(id => completed[id]).length
  const totalCount = allIds.length
  const progress = totalCount > 0 ? completedCount / totalCount : 0

  // Load from Supabase
  useEffect(() => {
    async function loadLogs() {
      try {
        const { data, error } = await supabase
          .from('daily_logs')
          .select('exercise_id, completed')
          .eq('date', today)
        if (error) {
          console.log('Supabase load error (table may not exist yet):', error.message)
          setLoading(false)
          return
        }
        if (data) {
          const map = {}
          data.forEach(row => {
            if (row.completed) map[row.exercise_id] = true
          })
          setCompleted(map)
        }
      } catch (err) {
        console.log('Supabase error:', err)
      }
      setLoading(false)
    }
    loadLogs()
  }, [today])

  const toggleItem = useCallback(async (id, newVal) => {
    setCompleted(prev => ({ ...prev, [id]: newVal }))
    try {
      const { error } = await supabase
        .from('daily_logs')
        .upsert(
          { date: today, exercise_id: id, completed: newVal },
          { onConflict: 'date,exercise_id' }
        )
      if (error) {
        console.log('Supabase upsert error:', error.message)
      }
    } catch (err) {
      console.log('Supabase error:', err)
    }
  }, [today])

  const isCompleted = (id) => !!completed[id]
  const exerciseChecked = (id) => !!completed[id]

  return (
    <div style={{ padding: '20px 16px' }}>
      {/* Header */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{
          fontSize: '11px',
          letterSpacing: '0.2em',
          color: 'var(--accent)',
          fontWeight: '700',
          marginBottom: '4px',
          textTransform: 'uppercase',
        }}>
          Project Athletic
        </div>
        <div style={{ fontSize: '22px', fontWeight: '700', color: 'var(--text)', marginBottom: '2px' }}>
          {daySchedule?.label || formatDate()}
        </div>
        <div style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
          {formatDate()}
        </div>
      </div>

      {/* Progress bar */}
      <div style={{
        background: 'var(--surface)',
        borderRadius: '12px',
        padding: '14px 16px',
        marginBottom: '20px',
        border: '1px solid var(--border)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            {loading ? 'Loading...' : `${completedCount} / ${totalCount} completed`}
          </span>
          <span style={{ fontSize: '13px', fontWeight: '700', color: progress === 1 ? 'var(--accent)' : 'var(--text)' }}>
            {Math.round(progress * 100)}%
          </span>
        </div>
        <div style={{
          height: '6px',
          background: 'var(--border)',
          borderRadius: '3px',
          overflow: 'hidden',
        }}>
          <div style={{
            height: '100%',
            width: `${progress * 100}%`,
            background: 'var(--accent)',
            borderRadius: '3px',
            transition: 'width 0.3s ease',
          }} />
        </div>
      </div>

      {/* Schedule blocks */}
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
        <div style={{
          textAlign: 'center',
          padding: '24px',
          marginTop: '20px',
          color: 'var(--accent)',
          fontSize: '18px',
          fontWeight: '600',
        }}>
          All done for today!
        </div>
      )}

      <div style={{ height: '20px' }} />
    </div>
  )
}
