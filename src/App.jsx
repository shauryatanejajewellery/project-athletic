import { useState } from 'react'
import TodayTab from './tabs/TodayTab.jsx'
import WeekTab from './tabs/WeekTab.jsx'
import ProtocolTab from './tabs/ProtocolTab.jsx'
import YogaTab from './tabs/YogaTab.jsx'
import CheckInTab from './tabs/CheckInTab.jsx'

const TABS = [
  { id: 'today', label: 'TODAY', icon: '📅', component: TodayTab },
  { id: 'week', label: 'WEEK', icon: '📊', component: WeekTab },
  { id: 'protocol', label: 'PROTOCOL', icon: '📋', component: ProtocolTab },
  { id: 'yoga', label: 'YOGA', icon: '🧘', component: YogaTab },
  { id: 'checkin', label: 'CHECK-IN', icon: '✅', component: CheckInTab },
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
      {/* Scrollable content area */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        overflowX: 'hidden',
        paddingBottom: 'calc(68px + env(safe-area-inset-bottom, 0px))',
        WebkitOverflowScrolling: 'touch',
      }}>
        <ActiveComponent />
      </div>

      {/* Bottom tab bar */}
      <div style={{
        position: 'fixed',
        bottom: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100%',
        maxWidth: '430px',
        background: 'rgba(10, 10, 10, 0.92)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderTop: '1px solid var(--border)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        zIndex: 100,
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'stretch',
        }}>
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
                  minHeight: '56px',
                  gap: '3px',
                  color: isActive ? 'var(--accent)' : 'var(--text-muted)',
                  transition: 'color 0.15s ease',
                  WebkitTapHighlightColor: 'transparent',
                }}
              >
                <span style={{ fontSize: '18px', lineHeight: 1 }}>{tab.icon}</span>
                <span style={{
                  fontSize: '9px',
                  fontWeight: '700',
                  letterSpacing: '0.06em',
                  lineHeight: 1,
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
