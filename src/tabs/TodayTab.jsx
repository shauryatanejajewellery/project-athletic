import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '../supabase.js'
import { generateSession } from '../data/recoveryEngine.js'
import { ExerciseSvgs } from '../data/exerciseSvgs.jsx'

// ── Date helpers ──────────────────────────────────────────────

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
    weekday: 'long', month: 'long', day: 'numeric',
  })
}

function buildCheckableIds(blocks) {
  const ids = []
  for (const block of blocks) {
    if (block.exercises?.length) {
      block.exercises.forEach((ex) => { if (ex) ids.push(`${block.id}_ex_${ex.id}`) })
    } else {
      ids.push(block.id)
    }
  }
  return ids
}

// ── localStorage — primary persistence ────────────────────────
// Keys are scoped to today's date so yesterday's data is automatically ignored.

const LS_CHECKIN   = (d) => `athletic_checkin_${d}`
const LS_COMPLETED = (d) => `athletic_completed_${d}`
const LS_DAYDONE   = (d) => `athletic_daydone_${d}`

function lsReadCheckIn(today) {
  try { return JSON.parse(localStorage.getItem(LS_CHECKIN(today))) } catch { return null }
}
function lsWriteCheckIn(today, val) {
  try { localStorage.setItem(LS_CHECKIN(today), JSON.stringify(val)) } catch {}
}
function lsReadCompleted(today) {
  try { return JSON.parse(localStorage.getItem(LS_COMPLETED(today))) || {} } catch { return {} }
}
function lsWriteCompleted(today, map) {
  try { localStorage.setItem(LS_COMPLETED(today), JSON.stringify(map)) } catch {}
}
function lsReadDayDone(today) {
  return localStorage.getItem(LS_DAYDONE(today)) === 'true'
}
function lsWriteDayDone(today) {
  try { localStorage.setItem(LS_DAYDONE(today), 'true') } catch {}
}

// ── Supabase — background sync only ──────────────────────────
// Uses SELECT → conditional INSERT/UPDATE to avoid needing a unique constraint
// (the previous onConflict: 'date,exercise_id' upsert required a UNIQUE constraint
// that almost certainly doesn't exist on the table, causing 42P10 errors).
// Errors here are non-fatal: localStorage already holds the data.

async function sbRowExists(today, id) {
  const { data } = await supabase
    .from('daily_logs')
    .select('exercise_id')
    .eq('date', today)
    .eq('exercise_id', id)
    .maybeSingle()
  return !!data
}

async function sbSaveRow(today, id, completed) {
  try {
    const exists = await sbRowExists(today, id)
    if (exists) {
      const { error } = await supabase.from('daily_logs')
        .update({ completed })
        .eq('date', today)
        .eq('exercise_id', id)
      return error
    } else {
      const { error } = await supabase.from('daily_logs')
        .insert({ date: today, exercise_id: id, completed })
      return error
    }
  } catch (err) {
    return { code: 'EXCEPTION', message: err.message }
  }
}

// Encode check-in answer as rows: meta_back_good / meta_back_stiff / meta_back_flared
// and meta_tennis_yes / meta_tennis_no. Selected key = true, others = false.
const META_BACK   = { good: 'meta_back_good', stiff: 'meta_back_stiff', flared: 'meta_back_flared' }
const META_TENNIS = { yes: 'meta_tennis_yes', no: 'meta_tennis_no' }
const META_DAY_COMPLETE = 'meta_day_complete'

async function sbSaveCheckIn(today, backStatus, tennisYesterday) {
  const tennisKey = tennisYesterday ? 'yes' : 'no'
  const rows = [
    ...Object.entries(META_BACK).map(([val, id]) => ({ id, completed: val === backStatus })),
    ...Object.entries(META_TENNIS).map(([val, id]) => ({ id, completed: val === tennisKey })),
  ]
  // Fire and forget — errors logged but don't block UI
  for (const row of rows) {
    sbSaveRow(today, row.id, row.completed).then((err) => {
      if (err) console.warn('[Athletic] Supabase sync error for', row.id, err.code, err.message)
    })
  }
}

async function sbLoad(today) {
  try {
    const { data, error } = await supabase
      .from('daily_logs')
      .select('exercise_id, completed')
      .eq('date', today)
    if (error || !data?.length) return null

    const ALL_META = new Set([
      ...Object.values(META_BACK),
      ...Object.values(META_TENNIS),
      META_DAY_COMPLETE,
    ])

    const backStatus =
      data.find((r) => r.exercise_id === META_BACK.good   && r.completed) ? 'good'  :
      data.find((r) => r.exercise_id === META_BACK.stiff  && r.completed) ? 'stiff' :
      data.find((r) => r.exercise_id === META_BACK.flared && r.completed) ? 'flared': null

    const hasYes = data.find((r) => r.exercise_id === META_TENNIS.yes)
    const hasNo  = data.find((r) => r.exercise_id === META_TENNIS.no)
    const tennisAnswered = hasYes !== undefined || hasNo !== undefined
    const tennisYesterday = hasYes?.completed === true ? true : hasNo?.completed === true ? false : null

    const checkIn = (backStatus && tennisAnswered)
      ? { back_status: backStatus, tennis_yesterday: tennisYesterday }
      : null

    const completed = {}
    data.forEach((r) => { if (!ALL_META.has(r.exercise_id) && r.completed) completed[r.exercise_id] = true })

    const dayComplete = !!data.find((r) => r.exercise_id === META_DAY_COMPLETE && r.completed)

    return { checkIn, completed, dayComplete }
  } catch {
    return null
  }
}

// ── UI atoms ──────────────────────────────────────────────────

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
              </span>{' '}exercises ·{' '}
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

function CheckInScreen({ today, onComplete }) {
  const [pendingBack, setPendingBack] = useState(null)
  const [pendingTennis, setPendingTennis] = useState(null)
  const fired = useRef(false)

  useEffect(() => {
    if (pendingBack !== null && pendingTennis !== null && !fired.current) {
      fired.current = true
      const answers = { back_status: pendingBack, tennis_yesterday: pendingTennis }
      // localStorage save is synchronous — call onComplete immediately, no spinner needed
      lsWriteCheckIn(today, answers)
      onComplete(answers)
      // Background Supabase sync (non-blocking)
      sbSaveCheckIn(today, pendingBack, pendingTennis)
    }
  }, [pendingBack, pendingTennis, today, onComplete])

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
            { value: 'good',   label: 'Good',   sub: 'Full range of motion, no restriction' },
            { value: 'stiff',  label: 'Stiff',  sub: 'Some tightness, manageable' },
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
    </div>
  )
}

// ── Main component ────────────────────────────────────────────

export default function TodayTab() {
  const today = getToday()

  // Load from localStorage synchronously so there's no loading flicker
  const [checkIn, setCheckIn]         = useState(() => lsReadCheckIn(today))
  const [completed, setCompleted]     = useState(() => lsReadCompleted(today))
  const [dayComplete, setDayComplete] = useState(() => lsReadDayDone(today))
  const [sbSyncError, setSbSyncError] = useState(null) // surface actual Supabase error string

  // Background: attempt to load from Supabase on mount.
  // If it has data (e.g. from a previous device), merge it in and update localStorage.
  useEffect(() => {
    sbLoad(today).then((sbState) => {
      if (!sbState) return
      if (sbState.checkIn && !lsReadCheckIn(today)) {
        setCheckIn(sbState.checkIn)
        lsWriteCheckIn(today, sbState.checkIn)
      }
      if (Object.keys(sbState.completed).length > 0) {
        setCompleted((prev) => {
          const merged = { ...sbState.completed, ...prev } // local takes precedence
          lsWriteCompleted(today, merged)
          return merged
        })
      }
      if (sbState.dayComplete && !lsReadDayDone(today)) {
        setDayComplete(true)
        lsWriteDayDone(today)
      }
    })
  }, [today])

  const toggleItem = useCallback((id, newVal) => {
    setCompleted((prev) => {
      const next = { ...prev, [id]: newVal }
      lsWriteCompleted(today, next) // synchronous localStorage save
      return next
    })
    // Background Supabase sync — surface error but don't block
    sbSaveRow(today, id, newVal).then((err) => {
      if (err) setSbSyncError(`${err.code}: ${err.message}`)
    })
  }, [today])

  const markDayComplete = useCallback(() => {
    lsWriteDayDone(today)
    setDayComplete(true)
    // Background Supabase sync
    sbSaveRow(today, META_DAY_COMPLETE, true).then((err) => {
      if (err) setSbSyncError(`${err.code}: ${err.message}`)
    })
  }, [today])

  const exerciseChecked = (id) => !!completed[id]

  // ── Check-in ────────────────────────────────────────────────

  if (!checkIn) {
    return (
      <CheckInScreen
        today={today}
        onComplete={(answers) => setCheckIn(answers)}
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
            {completedCount} of {totalCount} complete
          </span>
          <span style={{ fontFamily: 'var(--serif)', fontSize: '22px', fontWeight: '500', color: progress === 1 ? 'var(--accent)' : 'var(--text)' }}>
            {Math.round(progress * 100)}%
          </span>
        </div>
        <div style={{ height: '1.5px', background: 'var(--border)', borderRadius: '1px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progress * 100}%`, background: 'var(--accent)', transition: 'width 0.4s ease' }} />
        </div>
        {sbSyncError && (
          <div style={{ fontSize: '10px', color: '#9E5050', marginTop: '8px', letterSpacing: '0.02em', wordBreak: 'break-all' }}>
            Supabase sync: {sbSyncError}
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
            style={{
              width: '100%', padding: '18px', borderRadius: '12px',
              background: 'var(--surface)', border: '0.5px solid var(--accent)',
              color: 'var(--accent)', fontFamily: 'var(--serif)', fontSize: '16px',
              fontWeight: '500', letterSpacing: '0.04em', cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            Mark today's session complete
          </button>
        )}
      </div>

      <div style={{ height: '16px' }} />
    </div>
  )
}
