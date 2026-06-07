import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { FiHome, FiPlusCircle, FiList, FiBarChart2, FiLogOut, FiUser, FiMail, FiUserCheck, FiShield } from 'react-icons/fi'
import { MdApartment } from 'react-icons/md'
import { useState } from 'react'

const NAV = [
  { to: '/',        icon: <FiHome />,       label: 'Tableau de bord' },
  { to: '/ajouter', icon: <FiPlusCircle />,  label: 'Ajouter Appartement' },
  { to: '/liste',   icon: <FiList />,        label: 'Liste et Mise à jour' },
  { to: '/bilan',   icon: <FiBarChart2 />,   label: 'Bilan et Stats' },
]

const activeStyle = {
  background: 'linear-gradient(135deg, var(--accent) 0%, #e89c6c 100%)',
  color: '#fff',
  boxShadow: '0 2px 8px rgba(232,168,124,0.3)',
}

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [showConfirm, setShowConfirm] = useState(false)

  const handleLogoutClick = () => {
    setShowConfirm(true)
  }

  const handleConfirmLogout = () => {
    setShowConfirm(false)
    logout()
    navigate('/login')
  }

  const handleCancelLogout = () => {
    setShowConfirm(false)
  }

  const linkBase = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.7rem',
    padding: '0.5rem 0.7rem',
    borderRadius: '8px',
    color: 'var(--text-sidebar)',
    textDecoration: 'none',
    fontSize: '0.85rem',
    fontWeight: 500,
    transition: 'all 0.2s ease',
    position: 'relative',
    overflow: 'hidden',
  }

  // Déterminer si l'utilisateur est admin
  const isAdmin = user?.role === 'admin' || user?.isAdmin === true

  return (
    <>
      {open && (
        <div 
          onClick={onClose} 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            backdropFilter: 'blur(2px)',
            zIndex: 199,
            display: 'none',
          }} 
          className="mob-overlay" 
        />
      )}

      <aside className={`sidebar ${open ? 'open' : ''}`}>
        {/* Logo - plus compact */}
        <div style={{ 
          padding: '0.85rem 0.9rem 0.6rem', 
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          display: 'flex', 
          alignItems: 'center',
          minHeight: '50px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ 
              background: 'linear-gradient(135deg, var(--accent) 0%, #e89c6c 100%)',
              borderRadius: '6px', 
              padding: '0.35rem', 
              display: 'flex', 
              color: '#fff', 
              fontSize: '0.95rem',
              boxShadow: '0 2px 4px rgba(232,168,124,0.3)'
            }}>
              <MdApartment />
            </div>
            <div>
              <p style={{ 
                fontFamily: "'Inter', sans-serif", 
                fontSize: '0.85rem', 
                fontWeight: 700, 
                color: '#fff', 
                lineHeight: 1.2,
                letterSpacing: '-0.3px'
              }}>ImmoGest</p>
              <p style={{ 
                fontSize: '0.55rem', 
                color: 'rgba(255,255,255,0.4)', 
                letterSpacing: '0.05em', 
                textTransform: 'uppercase',
                marginTop: '1px'
              }}>Gestion</p>
            </div>
          </div>
        </div>

        {/* Nav - avec Bilan */}
        <nav style={{ 
          flex: 1, 
          padding: '0.6rem 0.5rem', 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '0.1rem', 
          overflowY: 'auto',
          scrollbarWidth: 'thin'
        }}>
          {NAV.map(({ to, icon, label }) => (
            <NavLink 
              key={to} 
              to={to} 
              end={to === '/'} 
              onClick={onClose}
              style={({ isActive }) => ({ 
                ...linkBase, 
                padding: '0.45rem 0.7rem',
                ...(isActive ? activeStyle : {}),
                transform: isActive ? 'translateX(2px)' : 'none'
              })}
            >
              <span style={{ fontSize: '0.9rem', display: 'flex', minWidth: '18px' }}>{icon}</span>
              <span style={{ fontSize: '0.8rem' }}>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Bottom - Admin + Actif + Déconnexion */}
        <div style={{ 
          padding: '0.5rem', 
          borderTop: '1px solid rgba(255,255,255,0.05)',
        }}>
          
        {/* User - version ultra compacte */}
        <div style={{ 
          padding: '0.6rem 0.7rem', 
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <div style={{ 
            width: 28, 
            height: 28, 
            borderRadius: '6px', 
            background: 'linear-gradient(135deg, var(--accent) 0%, #e89c6c 100%)',
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            color: '#fff', 
            fontWeight: 600, 
            fontSize: '0.75rem', 
            flexShrink: 0,
            boxShadow: '0 2px 4px rgba(232,168,124,0.3)'
          }}>
            {(user?.nom || user?.username || 'U')[0].toUpperCase()}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ 
              color: '#fff', 
              fontSize: '0.75rem', 
              fontWeight: 600,
              letterSpacing: '-0.2px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}>{user?.nom || user?.username || 'Utilisateur'}</p>
            {user?.email && (
              <p style={{ 
                fontSize: '0.55rem', 
                color: 'rgba(255,255,255,0.4)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}>{user.email.split('@')[0]}</p>
            )}
          </div>
        </div>
        
          {/* Bouton déconnexion avec confirmation */}
          <button 
            onClick={handleLogoutClick} 
            style={{ 
              ...linkBase, 
              padding: '0.45rem 0.7rem',
              background: 'rgba(231,76,60,0.08)', 
              color: '#e74c3c', 
              width: '100%', 
              border: 'none', 
              cursor: 'pointer', 
              fontWeight: 500,
              justifyContent: 'flex-start'
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(231,76,60,0.15)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(231,76,60,0.08)'}
          >
            <FiLogOut style={{ fontSize: '0.9rem', minWidth: '18px' }} />
            <span style={{ fontSize: '0.8rem' }}>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Modal de confirmation */}
      {showConfirm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.7)',
 backdropFilter: 'blur(4px)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }} onClick={handleCancelLogout}>
          <div style={{
            background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            borderRadius: '16px',
            padding: '1.5rem',
            width: '90%',
            maxWidth: '320px',
            boxShadow: '0 20px 35px rgba(0,0,0,0.3)',
            border: '1px solid rgba(255,255,255,0.1)'
          }} onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <div style={{
                width: '48px',
                height: '48px',
                background: 'rgba(231,76,60,0.15)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1rem'
              }}>
                <FiLogOut style={{ color: '#e74c3c', fontSize: '1.5rem' }} />
              </div>
              <h3 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                Déconnexion
              </h3>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem' }}>
                Êtes-vous sûr de vouloir vous déconnecter ?
              </p>
            </div>
            
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button
                onClick={handleCancelLogout}
                style={{
                  flex: 1,
                  padding: '0.6rem',
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '0.85rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
              >
                Annuler
              </button>
              <button
                onClick={handleConfirmLogout}
                style={{
                  flex: 1,
                  padding: '0.6rem',
                  background: '#e74c3c',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#c0392b'}
                onMouseLeave={e => e.currentTarget.style.background = '#e74c3c'}
              >
                Déconnecter
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .sidebar {
          position: fixed;
          left: 0;
          top: 0;
          bottom: 0;
          width: 220px;
          background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
          backdrop-filter: blur(10px);
          z-index: 200;
          transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          transform: translateX(0);
          display: flex;
          flex-direction: column;
          box-shadow: 2px 0 12px rgba(0,0,0,0.15);
        }

        @media (max-width: 1024px) {
          .sidebar {
            transform: translateX(-100%);
          }
          .sidebar.open {
            transform: translateX(0);
          }
          .mob-overlay { 
            display: block !important; 
          }
        }

        @media (max-width: 900px) {
          .sidebar {
            width: 200px;
          }
        }

        .sidebar ::-webkit-scrollbar {
          width: 3px;
        }
        
        .sidebar ::-webkit-scrollbar-track {
          background: rgba(255,255,255,0.05);
          border-radius: 3px;
        }
        
        .sidebar ::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.2);
          border-radius: 3px;
        }
        
        .sidebar ::-webkit-scrollbar-thumb:hover {
          background: rgba(255,255,255,0.3);
        }

        .sidebar a:not(.active):hover {
          background: rgba(255,255,255,0.05);
          transform: translateX(2px);
        }

        @media (max-width: 768px) {
          .sidebar {
            width: 100%;
            max-width: 260px;
          }
        }
      `}</style>
    </>
  )
}