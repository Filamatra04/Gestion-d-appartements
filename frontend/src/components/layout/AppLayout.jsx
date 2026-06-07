import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import { FiMenu } from 'react-icons/fi'
import { useTheme } from '../../context/ThemeContext'
import { FiMoon, FiSun } from 'react-icons/fi'

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { dark, toggle } = useTheme()

  return (
    <div className="layout">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-content" style={{ marginLeft:'var(--sidebar-w)' }}>
        <header className="page-header">
          <button
            onClick={() => setSidebarOpen(true)}
            className="hamburger-btn"
            style={{ background:'none', border:'none', color:'var(--text-primary)', fontSize:'1.3rem', display:'flex', padding:'0.3rem', borderRadius:'8px', cursor:'pointer' }}
          >
            <FiMenu />
          </button>
          <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
            <button onClick={toggle} style={{
              background:'var(--bg-hover)', border:'1px solid var(--border)',
              color:'var(--text-primary)', borderRadius:'8px', padding:'0.45rem 0.7rem',
              cursor:'pointer', display:'flex', alignItems:'center', gap:'0.4rem',
              fontSize:'0.8rem', fontWeight:600,
            }}>
              {dark ? <FiSun size={15}/> : <FiMoon size={15}/>}
              <span style={{ display:'none' }} className="theme-label">{dark ? 'Clair' : 'Sombre'}</span>
            </button>
          </div>
        </header>
        <main className="page-body fade-in">
          <Outlet />
        </main>
      </div>
      <style>{`
        .hamburger-btn { display: none; }
        @media (max-width: 768px) {
          .hamburger-btn { display: flex !important; }
          .main-content { margin-left: 0 !important; }
          .theme-label { display: inline !important; }
        }
      `}</style>
    </div>
  )
}
