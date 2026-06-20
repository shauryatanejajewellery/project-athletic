import { useState } from 'react'

const PHASES = [
  {
    id: 1,
    status: 'now',
    title: 'Phase 1',
    subtitle: 'Recovery',
    duration: 'Current phase',
    color: '#9E5050',
    items: [
      'Zero tennis — complete rest from court',
      'Daily Physio Block A (Exercises 1–5)',
      'Foam roll morning and before sleep',
      'Optional pool recovery sessions',
      'Focus: reduce inflammation, restore hip mobility',
    ],
  },
  {
    id: 2,
    status: 'next',
    title: 'Phase 2',
    subtitle: 'Rebuild',
    duration: 'Weeks 1–6',
    color: '#B8893A',
    items: [
      'Tennis max 3× per week, 90 min cap',
      'All 13 physio exercises across 4 weekly blocks',
      'Yoga 2–3× per week',
      'Gym strength 2× per week',
      'No plyometrics',
    ],
    blueprint: [
      { day: 'Mon', content: 'Physio Block A + Warm Stretch yoga' },
      { day: 'Tue', content: 'Physio Block B + Tennis + Hip protocol' },
      { day: 'Wed', content: 'Tennis + Hip protocol + Yin yoga (eve)' },
      { day: 'Thu', content: 'Physio Block C + Hatha Detox yoga' },
      { day: 'Fri', content: 'Yoga morning' },
      { day: 'Sat', content: 'Physio Block D + Tennis + Hip protocol + Pool' },
      { day: 'Sun', content: 'Rest — walk, pool, nothing structured' },
    ],
  },
  {
    id: 3,
    status: 'future',
    title: 'Phase 3',
    subtitle: 'Performance',
    duration: 'Week 7+',
    color: '#6A8A5A',
    items: [
      'Tennis 4–5× per week',
      'Plyometrics 2× per week',
      'Progressive strength 2× per week',
      'Yoga 2× per week',
      'Physio 3× per week (maintenance)',
    ],
  },
]

const NON_NEGOTIABLES = [
  'Hip protocol after every tennis session — non-negotiable',
  'Tennis cap: 3× per week maximum in Phase 2',
  '7–8 hours sleep every night',
  'Weekly Monday check-in to track progress',
]

function PhaseCard({ phase, open, onToggle }) {
  const statusColors = { now: '#9E5050', next: '#B8893A', future: '#6A8A5A' }
  const statusLabels = { now: 'Active', next: 'Next', future: 'Upcoming' }
  const c = phase.color

  return (
    <div style={{
      background: 'var(--surface)', borderRadius: '12px', overflow: 'hidden',
      border: `0.5px solid ${open ? `${c}44` : 'var(--border)'}`,
      transition: 'border-color 0.25s',
      marginBottom: '10px',
    }}>
      <button
        onClick={onToggle}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: '14px',
          padding: '18px 16px', textAlign: 'left',
        }}
      >
        {/* Number + status */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', minWidth: '36px' }}>
          <span style={{ fontFamily: 'var(--serif)', fontSize: '26px', fontWeight: '500', color: c, lineHeight: 1 }}>
            {phase.id}
          </span>
          <span style={{
            fontSize: '8px', fontWeight: '600', letterSpacing: '0.1em', textTransform: 'uppercase',
            color: c, background: `${c}18`, padding: '2px 5px', borderRadius: '3px',
          }}>
            {statusLabels[phase.status]}
          </span>
        </div>

        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: 'var(--serif)', fontSize: '20px', fontWeight: '500', color: 'var(--text)', lineHeight: 1.2 }}>
            {phase.title} — <em>{phase.subtitle}</em>
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '3px' }}>{phase.duration}</div>
        </div>

        <svg width="18" height="18" viewBox="0 0 18 18" fill="none"
          style={{ flexShrink: 0, transition: 'transform 0.22s', transform: open ? 'rotate(180deg)' : 'none' }}>
          <path d="M4 6.5L9 11.5L14 6.5" stroke="var(--text-dim)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {open && (
        <div style={{ padding: '0 16px 18px', borderTop: '0.5px solid var(--border)' }}>
          <div style={{ paddingTop: '16px' }}>
            {phase.items.map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '10px' }}>
                <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: c, marginTop: '7px', flexShrink: 0 }} />
                <span style={{ fontSize: '14px', color: 'var(--text)', lineHeight: '1.6', fontFamily: 'var(--serif)' }}>{item}</span>
              </div>
            ))}
          </div>

          {phase.blueprint && (
            <div style={{ marginTop: '20px' }}>
              <div style={{ fontSize: '10px', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-dim)', marginBottom: '12px', fontWeight: '500' }}>
                Weekly Blueprint
              </div>
              {phase.blueprint.map((row, i) => (
                <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '10px 0', borderBottom: i < phase.blueprint.length - 1 ? '0.5px solid var(--border)' : 'none' }}>
                  <span style={{ fontSize: '11px', fontWeight: '600', color: c, minWidth: '28px', paddingTop: '1px', letterSpacing: '0.04em' }}>
                    {row.day}
                  </span>
                  <span style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.6' }}>{row.content}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function ProtocolTab() {
  const [openPhase, setOpenPhase] = useState(1)

  return (
    <div style={{ padding: '28px 18px 8px' }}>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ fontSize: '10px', letterSpacing: '0.22em', color: 'var(--text-dim)', fontWeight: '500', marginBottom: '8px', textTransform: 'uppercase' }}>
          Project Athletic
        </div>
        <h1 style={{ fontFamily: 'var(--serif)', fontSize: '30px', fontWeight: '400', color: 'var(--text)', lineHeight: 1.1, letterSpacing: '0.01em', marginBottom: '6px' }}>
          Return to Performance
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.65', fontFamily: 'var(--serif)', fontStyle: 'italic' }}>
          Three-phase protocol: recover the hip, rebuild the foundation, return to peak performance.
        </p>
      </div>

      {/* Phase cards */}
      {PHASES.map(phase => (
        <PhaseCard
          key={phase.id}
          phase={phase}
          open={openPhase === phase.id}
          onToggle={() => setOpenPhase(openPhase === phase.id ? null : phase.id)}
        />
      ))}

      {/* Non-negotiables */}
      <div style={{ marginTop: '24px', background: 'var(--surface)', borderRadius: '12px', padding: '18px 16px', border: '0.5px solid var(--border)' }}>
        <div style={{ fontSize: '10px', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-dim)', marginBottom: '14px', fontWeight: '500' }}>
          Non-Negotiables
        </div>
        {NON_NEGOTIABLES.map((item, i) => (
          <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: i < NON_NEGOTIABLES.length - 1 ? '12px' : 0 }}>
            <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--accent)', marginTop: '7px', flexShrink: 0 }} />
            <span style={{ fontSize: '13px', color: 'var(--text)', lineHeight: '1.6' }}>{item}</span>
          </div>
        ))}
      </div>

      <div style={{ height: '16px' }} />
    </div>
  )
}
