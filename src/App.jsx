import { useState } from 'react'
import TodayTab from './tabs/TodayTab.jsx'
import WeekTab from './tabs/WeekTab.jsx'
import ProtocolTab from './tabs/ProtocolTab.jsx'
import YogaTab from './tabs/YogaTab.jsx'
import CheckInTab from './tabs/CheckInTab.jsx'

function IconToday({ active }) {
  const c = active ? 'var(--accent)' : 'var(--text-dim)'
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <rect x="2.5" y="4" width="15" height="13" rx="2" stroke={c} strokeWidth="1.4"/>
      <line x1="6" y1="2.5" x2="6" y2="6" stroke={c} strokeWidth="1.4" strokeLinecap="round"/>
      <line x1="14" y1="2.5" x2="14" y2="6" stroke={c} strokeWidth="1.4" strokeLinecap="round"/>
      <line x1="2.5" y1="8.5" x2="17.5" y2="8.5" stroke={c} strokeWidth="1.4"/>
      <circle cx="7" cy="12.5" r="1.2" fill={c}/>
      <circle cx="10" cy="12.5" r="1.2" fill={c}/>
      <circle cx="13" cy="12.5" r="1.2" fill={c}/>
    </svg>
  )
}

function IconWeek({ active }) {
  const c = active ? 'var(--accent)' : 'var(--text-dim)'
  const heights = [7, 8, 9, 11, 9, 8, 6]
  const base = 16
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      {heights.map((h, i) => (
        <rect key={i} x={1.5 + i * 2.5} y={base - h} width="1.8" height={h} rx="0.9"
          fill={i === 4 ? 'var(--accent)' : c} opacity={i === 4 ? 1 : 0.7}/>
      ))}
    </svg>
  )
}

function IconProtocol({ active }) {
  const c = active ? 'var(--accent)' : 'var(--text-dim)'
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <line x1="3" y1="5" x2="17" y2="5" stroke={c} strokeWidth="1.4" strokeLinecap="round"/>
      <line x1="3" y1="9" x2="17" y2="9" stroke={c} strokeWidth="1.4" strokeLinecap="round"/>
      <line x1="3" y1="13" x2="10" y2="13" stroke={c} strokeWidth="1.4" strokeLinecap="round"/>
      <circle cx="15" cy="14.5" r="3" stroke={c} strokeWidth="1.3"/>
      <line x1="14" y1="14.5" x2="16" y2="14.5" stroke={c} strokeWidth="1.2" strokeLinecap="round"/>
      <line x1="15" y1="13.5" x2="15" y2="15.5" stroke={c} strokeWidth="1.2" strokeLinecap="round"/>
    </svg>
  )
}

function IconYoga({ active }) {
  const c = active ? 'var(--accent)' : 'var(--text-dim)'
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="3.5" r="1.8" stroke={c} strokeWidth="1.3"/>
      <path d="M10 5.5 L10 11.5" stroke={c} strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M10 8 L6.5 11.5" stroke={c} strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M10 8 L13.5 11.5" stroke={c} strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M10 11.5 L8.5 16.5" stroke={c} strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M10 11.5 L11.5 16.5" stroke={c} strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  )
}

function IconCheckIn({ active }) {
  const c = active ? 'var(--accent)' : 'var(--text-dim)'
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <rect x="2.5" y="2.5" width="15" height="15" rx="3" stroke={c} strokeWidth="1.4"/>
      <path d="M6 10 L8.5 12.5 L14 7.5" stroke={c} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

const TABS = [
  { id: 'today', label: 'Today', Icon: IconToday, component: TodayTab },
  { id: 'week', label: 'Week', Icon: IconWeek, component: WeekTab },
  { id: 'protocol', label: 'Protocol', Icon: IconProtocol, component: ProtocolTab },
  { id: 'yoga', label: 'Yoga', Icon: IconYoga, component: YogaTab },
  { id: 'checkin', label: 'Check-in', Icon: IconCheckIn, component: CheckInTab },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('today')
  const ActiveComponent = TABS.find(t => t.id === activeTab)?.component || TodayTab

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100svh',
      background: 'var(--bg)',
      maxWidth: '430px',
      margin: '0 auto',
      position: 'relative',
    }}>
      <div style={{
        flex: 1,
        overflowY: 'auto',
        overflowX: 'hidden',
        paddingBottom: 'calc(72px + env(safe-area-inset-bottom, 0px))',
        WebkitOverflowScrolling: 'touch',
      }}>
        <ActiveComponent />
      </div>

      <div style={{
        position: 'fixed',
        bottom: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100%',
        maxWidth: '430px',
        background: 'rgba(22, 20, 15, 0.97)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderTop: '0.5px solid var(--border)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'stretch' }}>
          {TABS.map(tab => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '10px 4px',
                  minHeight: '58px',
                  gap: '4px',
                }}
              >
                <tab.Icon active={isActive} />
                <span style={{
                  fontSize: '9px',
                  fontWeight: '500',
                  letterSpacing: '0.07em',
                  color: isActive ? 'var(--accent)' : 'var(--text-dim)',
                  textTransform: 'uppercase',
                  lineHeight: 1,
                  transition: 'color 0.15s',
                }}>
                  {tab.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
