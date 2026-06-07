import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppartements } from '../hooks/useAppartements'
import { useAuth } from '../context/AuthContext'
import StatCard from '../components/common/StatCard'
import Loader from '../components/common/Loader'
import { FiHome, FiDollarSign, FiTrendingDown, FiTrendingUp, FiPlusCircle, FiList, FiBarChart2 } from 'react-icons/fi'

export default function DashboardPage() {
  const { appartements, loading, fetchAll } = useAppartements()
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => { fetchAll() }, [fetchAll])

  const total    = appartements.length
  const loyerSum = appartements.reduce((s, a) => s + parseFloat(a.loyer), 0)
  const loyerMin = total ? Math.min(...appartements.map(a => parseFloat(a.loyer))) : 0
  const loyerMax = total ? Math.max(...appartements.map(a => parseFloat(a.loyer))) : 0
  const fmt = v => v.toLocaleString('fr-FR', { style:'currency', currency:'EUR', maximumFractionDigits:0 })

  const bas    = appartements.filter(a => a.loyer < 1000).length
  const moyen  = appartements.filter(a => a.loyer >= 1000 && a.loyer <= 5000).length
  const eleve  = appartements.filter(a => a.loyer > 5000).length

  const quickActions = [
    { icon:<FiPlusCircle/>, label:'Ajouter un appartement', to:'/ajouter', color:'var(--accent)' },
    { icon:<FiList/>,       label:'Voir la liste complète',  to:'/liste',   color:'var(--info)' },
    { icon:<FiBarChart2/>,  label:'Consulter le bilan',      to:'/bilan',   color:'var(--success)' },
  ]

  return (
    <div>
      {/* Welcome */}
      <div style={{ marginBottom:'1.75rem' }}>
        <h1 className="page-title">Tableau de bord</h1>
        <p className="page-subtitle">Bienvenue, {user?.nom || user?.username} 👋 — Vue d'ensemble de votre parc immobilier</p>
      </div>

      {loading ? <Loader text="Chargement des données…" /> : (
        <>
          {/* Stats */}
          <div className="grid-4" style={{ marginBottom:'1.5rem' }}>
            <StatCard icon={<FiHome/>}         label="Total Appartements" value={total}       color="var(--accent)"   sub={`${bas} bas · ${moyen} moyen · ${eleve} élevé`}/>
            <StatCard icon={<FiDollarSign/>}   label="Loyer Total"        value={fmt(loyerSum)} color="var(--success)" sub="Revenus locatifs cumulés"/>
            <StatCard icon={<FiTrendingDown/>} label="Loyer Minimum"      value={fmt(loyerMin)} color="var(--info)"    sub="Appartement le moins cher"/>
            <StatCard icon={<FiTrendingUp/>}   label="Loyer Maximum"      value={fmt(loyerMax)} color="var(--error)"   sub="Appartement le plus cher"/>
          </div>

          {/* Quick actions */}
          <div style={{ marginBottom:'1.5rem' }}>
            <h2 style={{ fontSize:'1rem', fontWeight:700, marginBottom:'1rem', color:'var(--text-primary)' }}>Actions rapides</h2>
            <div className="grid-2" style={{ gridTemplateColumns:'repeat(3,1fr)' }}>
              {quickActions.map(({ icon, label, to, color }) => (
                <button key={to} onClick={() => navigate(to)} className="card" style={{
                  padding:'1.2rem', display:'flex', alignItems:'center', gap:'0.85rem',
                  border:'none', cursor:'pointer', textAlign:'left', width:'100%',
                  transition:'all 0.2s',
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='var(--shadow-md)' }}
                  onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='' }}
                >
                  <span style={{ fontSize:'1.4rem', color, background:`color-mix(in srgb, ${color} 15%, transparent)`, padding:'0.65rem', borderRadius:'12px', display:'flex' }}>{icon}</span>
                  <span style={{ fontSize:'0.875rem', fontWeight:600, color:'var(--text-primary)' }}>{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Recent */}
          {appartements.length > 0 && (
            <div className="card" style={{ padding:'1.5rem' }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1rem' }}>
                <h2 style={{ fontSize:'1rem', fontWeight:700, color:'var(--text-primary)' }}>Appartements récents</h2>
                <button onClick={() => navigate('/liste')} className="btn btn-secondary btn-sm">Voir tout</button>
              </div>
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>N° Appt.</th><th>Désignation</th><th>Loyer</th><th>Observation</th></tr></thead>
                  <tbody>
                    {appartements.slice(0,5).map(a => {
                      const loyer = parseFloat(a.loyer)
                      const obs   = loyer < 1000 ? { label:'Bas',   cls:'badge-bas'   }
                                  : loyer <= 5000 ? { label:'Moyen', cls:'badge-moyen' }
                                  :                 { label:'Élevé', cls:'badge-eleve' }
                      return (
                        <tr key={a.id}>
                          <td><strong>{a.numApp}</strong></td>
                          <td>{a.design}</td>
                          <td style={{ fontWeight:600 }}>{loyer.toLocaleString('fr-FR',{style:'currency',currency:'EUR'})}</td>
                          <td><span className={`badge ${obs.cls}`}>{obs.label}</span></td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
