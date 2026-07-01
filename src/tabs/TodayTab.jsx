import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../supabase.js'
import { generateSession } from '../data/recoveryEngine.js'
import { ExerciseSvgs } from '../data/exerciseSvgs.jsx'

// ── Helpers ───────────────────────────────────────────────────

function getToday() {
  const d = new Date()
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}

function formatDate() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

function buildCheckableIds(blocks) {
  const ids = []
  for (const block of blocks) {
    if (block.exercises?.length) {
      block.exercises.forEach((ex) => {
        if (ex) ids.push(`${block.id}_ex_${ex.id}`)
      })
    } else {
      ids.push(block.id)
    }
  }
  return ids
}

// Check-in answers are encoded as special rows in daily_logs (no schema changes needed).
// For each multi-option question we set the selected key completed=true, others false.
const META_BACK_KEYS = { good: 'meta_back_good', stiff: 'meta_back_stiff', flared: 'meta_back_flared' }
const META_TENNIS_KEYS = { yes: 'meta_tennis_yes', no: 'meta_tennis_no' }
const META_DAY_COMPLETE = 'meta_day_complete'
const ALL_META = new Set([
  ...Object.values(META_BACK_KEYS),
  ...Object.values(META_TENNIS_KEYS),
  META_DAY_COMPLETE,
])

// ── Shared UI atoms ───────────────────────────────────────────

const TYPE_LABELS = { physio: 'Physio', pool: 'Pool', foam: 'Foam Roll', tennis: 'Tennis', yoga: 'Yoga', rest: 'Rest' }
const TYPE_COLORS = { physio: '#B8893A', pool: '#5A7A8A', foam: '#8A7A5A', tennis: '#6A8A5A', yoga: '#5A6A8A', rest: '#4A4540' }

function Checkmark({ checked, onChange, size = 46 }) {
  return (
    <button
      onClick={onChange}
      style={{
        width: size, height: size, minWidth: size, borderRadius: '50%',
        border: checked ? 'none' : '0.5px solid var(--border)',
        background: checked ? 'var(--accent)' : 'transparent',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 0.2s ease', flexShrink: 0, cursor: 'pointer',
      }}
      aria-checked={checked} role="checkbox"
    >
      {checked && (
        <svg width="17" height="17" viewBox="0 0 18 18" fill="none">
          <path d="M4 9.5L7.5 13L14 6" stroke="#16140F" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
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
        onClick={() => setExpanded((e) => !e)}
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
            <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>{expanded ? '· less' : '· form cue'}</span>
          </div>
        </div>
        <Checkmark checked={checked} onChange={(e) => { e.stopPropagation(); onToggle() }} size={40} />
      </div>

      {expanded && (
        <div style={{ borderTop: '0.5px solid var(--border)', paddingTop: '14px', paddingBottom: '16px' }}>
          {Svg && (
            <div style={{ background: 'var(--bg)', borderRadius: '8px', padding: '10px 6px 6px', marginBottom: '12px', border: '0.5px solid var(--border)' }}>
              <Svg />
            </div>
          )}
          <p style={{ fontSize: '13px', lineHeight: '1.75', color: 'var(--text-muted)', fontFamily: 'var(--serif)', fontStyle: 'italic', margin: 0 }}>
            {exercise.cue}
          </p>
        </div>
      )}
    </div>
  )
}

function BlockCard({ block, completed, onToggle, exerciseChecked, onToggleExercise }) {
  const [expanded, setExpanded] = useState(false)
  const hasExercises = block.exercises?.length > 0
  const color = TYPE_COLORS[block.type] || '#4A4540'
  const typeLabel = block.required ? 'Required' : (TYPE_LABELS[block.type] || block.type)

  const validExercises = block.exercises?.filter(Boolean) ?? []
  const blockChecked = hasExercises
    ? validExercises.every((ex) => exerciseChecked(`${block.id}_ex_${ex.id}`))
    : completed
  const doneCount = hasExercises
    ? validExercises.filter((ex) => exerciseChecked(`${block.id}_ex_${ex.id}`)).length
    : 0

  return (
    <div style={{
      background: 'var(--surface)', borderRadius: '12px', overflow: 'hidden',
      border: `0.5px solid ${blockChecked ? 'rgba(184,137,58,0.4)' : block.required ? 'rgba(184,137,58,0.2)' : 'var(--border)'}`,
      transition: 'border-color 0.3s',
    }}>
      <div
        style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '16px', cursor: hasExercises ? 'pointer' : 'default' }}
        onClick={hasExercises ? () => setExpanded((e) => !e) : undefined}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', minWidth: '58px' }}>
          <span style={{
            fontSize: '9px', fontWeight: '600', letterSpacing: '0.1em', color,
            textTransform: 'uppercase', background: `${color}18`, padding: '2px 6px', borderRadius: '3px',
          }}>
            {typeLabel}
          </span>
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
          {hasExercises && (
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
              <span style={{ color: doneCount === validExercises.length ? 'var(--accent)' : 'var(--text-muted)' }}>
                {doneCount}/{validExercises.length}
              </span>
              {' '}exercises ·{' '}
              <span style={{ color: 'var(--accent)' }}>{expanded ? 'collapse' : 'expand'}</span>
            </div>
          )}
        </div>

        {!hasExercises && (
          <Checkmark checked={completed} onChange={(e) => { e.stopPropagation(); onToggle() }} />
        )}
        {hasExercises && (
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none"
            style={{ flexShrink: 0, transition: 'transform 0.22s', transform: expanded ? 'rotate(180deg)' : 'none' }}>
            <path d="M4 6.5L9 11.5L14 6.5" stroke="var(--text-dim)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>

      {hasExercises && expanded && (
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

// ── Check-in screen ───────────────────────────────────────────

async function saveCheckIn(today, backStatus, tennisYesterday) {
  const backUpserts = Object.entries(META_BACK_KEYS).map(([val, key]) =>
    supabase.from('daily_logs').upsert(
      { date: today, exercise_id: key, completed: val === backStatus },
      { onConflict: 'date,exercise_id', returning: 'minimal' },
    )
  )
  const tennisKey = tennisYesterday ? 'yes' : 'no'
  const tennisUpserts = Object.entries(META_TENNIS_KEYS).map(([val, key]) =>
    supabase.from('daily_logs').upsert(
      { date: today, exercise_id: key, completed: val === tennisKey },
      { onConflict: 'date,exercise_id', returning: 'minimal' },
    )
  )
  await Promise.all([...backUpserts, ...tennisUpserts])
}

function CheckInScreen({ today, onComplete }) {
  const [pendingBack, setPendingBack] = useState(null)
  const [pendingTennis, setPendingTennis] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (pendingBack !== null && pendingTennis !== null && !saving) {
      setSaving(true)
      saveCheckIn(today, pendingBack, pendingTennis).then(() => {
        onComplete({ back_status: pendingBack, tennis_yesterday: pendingTennis })
      })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingBack, pendingTennis])

  return (
    <div style={{ padding: '28px 18px 40px' }}>
      <div style={{ marginBottom: '36px' }}>
        <div style={{ fontSize: '10px', letterSpacing: '0.22em', color: 'var(--text-dim)', fontWeight: '500', marginBottom: '8px', textTransform: 'uppercase' }}>
          Project Athletic
        </div>
        <h1 style={{ fontFamily: 'var(--serif)', fontSize: '32px', fontWeight: '400', color: 'var(--text)', lineHeight: 1.1, marginBottom: '6px', letterSpacing: '0.01em' }}>
          Daily Check-In
        </h1>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)', letterSpacing: '0.03em' }}>{formatDate()}</div>
      </div>

      {/* Q1 — Back */}
      <div style={{ marginBottom: '36px' }}>
        <div style={{ fontSize: '11px', letterSpacing: '0.14em', color: 'var(--text-dim)', fontWeight: '600', textTransform: 'uppercase', marginBottom: '14px' }}>
          How's your back today?
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {[
            { value: 'good', label: 'Good', sub: 'Full range of motion, no restriction' },
            { value: 'stiff', label: 'Stiff', sub: 'Some tightness, manageable' },
            { value: 'flared', label: 'Flared', sub: 'Painful or significantly restricted' },
          ].map(({ value, label, sub }) => {
            const sel = pendingBack === value
            return (
              <button key={value} onClick={() => setPendingBack(value)} style={{
                padding: '18px 20px', borderRadius: '12px', textAlign: 'left', cursor: 'pointer', width: '100%',
                background: sel ? 'var(--accent)' : 'var(--surface)',
                border: sel ? 'none' : '0.5px solid var(--border)',
                color: sel ? '#16140F' : 'var(--text)',
                transition: 'all 0.18s ease',
              }}>
                <div style={{ fontFamily: 'var(--serif)', fontSize: '20px', fontWeight: sel ? '600' : '400', letterSpacing: '0.01em', marginBottom: '3px' }}>
                  {label}
                </div>
                <div style={{ fontSize: '12px', color: sel ? 'rgba(22,20,15,0.6)' : 'var(--text-muted)', letterSpacing: '0.02em' }}>
                  {sub}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Q2 — Tennis */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ fontSize: '11px', letterSpacing: '0.14em', color: 'var(--text-dim)', fontWeight: '600', textTransform: 'uppercase', marginBottom: '14px' }}>
          Did you play tennis yesterday?
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {[{ value: true, label: 'Yes' }, { value: false, label: 'No' }].map(({ value, label }) => {
            const sel = pendingTennis === value
            return (
              <button key={label} onClick={() => setPendingTennis(value)} style={{
                flex: 1, padding: '18px 20px', borderRadius: '12px', cursor: 'pointer',
                background: sel ? 'var(--accent)' : 'var(--surface)',
                border: sel ? 'none' : '0.5px solid var(--border)',
                color: sel ? '#16140F' : 'var(--text)',
                fontFamily: 'var(--serif)', fontSize: '20px', fontWeight: sel ? '600' : '400',
                letterSpacing: '0.01em', transition: 'all 0.18s ease',
              }}>
                {label}
              </button>
            )
          })}
        </div>
      </div>

      {saving && (
        <div style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-dim)', letterSpacing: '0.06em', marginTop: '24px' }}>
          Building your session…
        </div>
      )}
    </div>
  )
}

// ── Main component ────────────────────────────────────────────

export default function TodayTab() {
  const [checkIn, setCheckIn] = useState(null)      // { back_status, tennis_yesterday } or null
  const [checkInLoading, setCheckInLoading] = useState(true)
  const [completed, setCompleted] = useState({})
  const [loading, setLoading] = useState(true)
  const [saveError, setSaveError] = useState(false)
  const [dayComplete, setDayComplete] = useState(false)
  const [savingDayComplete, setSavingDayComplete] = useState(false)

  const today = getToday()

  useEffect(() => {
    async function load() {
      try {
        const { data, error } = await supabase
          .from('daily_logs')
          .select('exercise_id, completed')
          .eq('date', today)

        if (error) {
          console.error('[Athletic] SELECT error:', error.code, error.message)
          setCheckInLoading(false)
          setLoading(false)
          return
        }

        const rows = data ?? []

        // Decode check-in answers from meta rows
        const backStatus =
          rows.find((r) => r.exercise_id === META_BACK_KEYS.good && r.completed) ? 'good'
          : rows.find((r) => r.exercise_id === META_BACK_KEYS.stiff && r.completed) ? 'stiff'
          : rows.find((r) => r.exercise_id === META_BACK_KEYS.flared && r.completed) ? 'flared'
          : null

        const hasYes = rows.find((r) => r.exercise_id === META_TENNIS_KEYS.yes)
        const hasNo = rows.find((r) => r.exercise_id === META_TENNIS_KEYS.no)
        const tennisAnswered = hasYes !== undefined || hasNo !== undefined
        const tennisYesterday = hasYes?.completed === true ? true : hasNo?.completed === true ? false : null

        if (backStatus !== null && tennisAnswered) {
          setCheckIn({ back_status: backStatus, tennis_yesterday: tennisYesterday })
        }
        setCheckInLoading(false)

        // Exercise completion (exclude meta rows)
        const map = {}
        rows.forEach((row) => {
          if (!ALL_META.has(row.exercise_id) && row.completed) map[row.exercise_id] = true
        })
        setCompleted(map)

        if (rows.find((r) => r.exercise_id === META_DAY_COMPLETE && r.completed)) {
          setDayComplete(true)
        }
      } catch (err) {
        console.error('[Athletic] Load exception:', err)
        setCheckInLoading(false)
      }
      setLoading(false)
    }
    load()
  }, [today])

  const toggleItem = useCallback(async (id, newVal) => {
    setCompleted((prev) => ({ ...prev, [id]: newVal }))
    setSaveError(false)
    try {
      const { error } = await supabase
        .from('daily_logs')
        .upsert(
          { date: today, exercise_id: id, completed: newVal },
          { onConflict: 'date,exercise_id', returning: 'minimal' },
        )
      if (error) {
        console.error('[Athletic] UPSERT error:', error.code, error.message)
        setSaveError(true)
        setCompleted((prev) => ({ ...prev, [id]: !newVal }))
      }
    } catch (err) {
      console.error('[Athletic] Upsert exception:', err)
      setSaveError(true)
      setCompleted((prev) => ({ ...prev, [id]: !newVal }))
    }
  }, [today])

  const markDayComplete = useCallback(async () => {
    setSavingDayComplete(true)
    try {
      const { error } = await supabase
        .from('daily_logs')
        .upsert(
          { date: today, exercise_id: META_DAY_COMPLETE, completed: true },
          { onConflict: 'date,exercise_id', returning: 'minimal' },
        )
      if (!error) setDayComplete(true)
    } catch (err) {
      console.error('[Athletic] Day complete error:', err)
    }
    setSavingDayComplete(false)
  }, [today])

  const exerciseChecked = (id) => !!completed[id]

  // ── Loading ─────────────────────────────────────────────────

  if (checkInLoading) {
    return (
      <div style={{ padding: '28px 18px' }}>
        <div style={{ fontSize: '10px', letterSpacing: '0.22em', color: 'var(--text-dim)', fontWeight: '500', textTransform: 'uppercase', marginBottom: '8px' }}>
          Project Athletic
        </div>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Loading…</div>
      </div>
    )
  }

  // ── Check-in ────────────────────────────────────────────────

  if (!checkIn) {
    return (
      <CheckInScreen
        today={today}
        onComplete={(answers) => {
          setCheckIn(answers)
          setLoading(false)
        }}
      />
    )
  }

  // ── Session ─────────────────────────────────────────────────

  const { headerTitle, headerNote, blocks } = generateSession(
    checkIn.back_status,
    checkIn.tennis_yesterday,
  )

  const allIds = buildCheckableIds(blocks)
  const completedCount = allIds.filter((id) => completed[id]).length
  const totalCount = allIds.length
  const progress = totalCount > 0 ? completedCount / totalCount : 0

  const STATUS_COLORS = { good: '#6A8A5A', stiff: '#B8893A', flared: '#9E5050' }
  const statusColor = STATUS_COLORS[checkIn.back_status] || 'var(--text-dim)'
  const statusLabel = { good: 'Good', stiff: 'Stiff', flared: 'Flared' }[checkIn.back_status]

  return (
    <div style={{ padding: '28px 18px 8px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontSize: '10px', letterSpacing: '0.22em', color: 'var(--text-dim)', fontWeight: '500', marginBottom: '8px', textTransform: 'uppercase' }}>
          Project Athletic
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
          <h1 style={{ fontFamily: 'var(--serif)', fontSize: '28px', fontWeight: '400', color: 'var(--text)', lineHeight: 1.1, letterSpacing: '0.01em', margin: 0 }}>
            Today
          </h1>
          <span style={{
            fontSize: '10px', fontWeight: '600', letterSpacing: '0.08em',
            color: statusColor, background: `${statusColor}18`,
            padding: '3px 8px', borderRadius: '4px', textTransform: 'uppercase',
          }}>
            {statusLabel}{checkIn.tennis_yesterday ? ' · Tennis' : ''}
          </span>
        </div>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)', letterSpacing: '0.03em' }}>{formatDate()}</div>
        <div style={{ marginTop: '10px', fontSize: '13px', fontFamily: 'var(--serif)', fontStyle: 'italic', color: 'var(--text-muted)', lineHeight: 1.6 }}>
          {headerTitle}
        </div>
        {headerNote && (
          <div style={{ marginTop: '6px', fontSize: '12px', color: '#B8893A', letterSpacing: '0.03em' }}>
            {headerNote}
          </div>
        )}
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

      {/* Blocks */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {blocks.map((block) => (
          <BlockCard
            key={block.id}
            block={block}
            completed={!!completed[block.id]}
            onToggle={() => toggleItem(block.id, !completed[block.id])}
            exerciseChecked={exerciseChecked}
            onToggleExercise={(exId) => toggleItem(exId, !exerciseChecked(exId))}
          />
        ))}
      </div>

      {/* Mark session complete */}
      <div style={{ marginTop: '28px', marginBottom: '8px' }}>
        {dayComplete ? (
          <div style={{ textAlign: 'center', padding: '20px 0', fontFamily: 'var(--serif)', fontSize: '20px', fontStyle: 'italic', color: 'var(--accent)', letterSpacing: '0.03em' }}>
            Day complete.
          </div>
        ) : (
          <button
            onClick={markDayComplete}
            disabled={savingDayComplete}
            style={{
              width: '100%', padding: '18px', borderRadius: '12px',
              background: 'var(--surface)', border: '0.5px solid var(--accent)',
              color: 'var(--accent)', fontFamily: 'var(--serif)', fontSize: '16px',
              fontWeight: '500', letterSpacing: '0.04em',
              cursor: savingDayComplete ? 'default' : 'pointer',
              transition: 'all 0.2s ease', opacity: savingDayComplete ? 0.6 : 1,
            }}
          >
            {savingDayComplete ? 'Saving…' : "Mark today's session complete"}
          </button>
        )}
      </div>

      <div style={{ height: '16px' }} />
    </div>
  )
}
