import { useEffect, useState } from 'react'
import { useAppartements } from '../hooks/useAppartements'
import StatCard from '../components/common/StatCard'
import Loader from '../components/common/Loader'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  ArcElement, Tooltip, Legend, Title
} from 'chart.js'
import { Bar, Doughnut } from 'react-chartjs-2'
import { FiHome, FiDollarSign, FiTrendingDown, FiTrendingUp, FiBarChart2, FiPieChart } from 'react-icons/fi'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend, Title)

export default function BilanPage() {
  const { appartements, loading, fetchAll } = useAppartements()
  const [chartType, setChartType] = useState('bar')

  useEffect(() => { fetchAll() }, [fetchAll])

  const total    = appartements.length
  const loyerArr = appartements.map(a => parseFloat(a.loyer))
  const loyerSum = loyerArr.reduce((s, v) => s + v, 0)
  const loyerMin = total ? Math.min(...loyerArr) : 0
  const loyerMax = total ? Math.max(...loyerArr) : 0
  const fmt = v => v.toLocaleString('fr-FR', { style:'currency', currency:'EUR', maximumFractionDigits:0 })

  const bas   = appartements.filter(a => a.loyer < 1000).length
  const moyen = appartements.filter(a => a.loyer >= 1000 && a.loyer <= 5000).length
  const eleve = appartements.filter(a => a.loyer > 5000).length

  const COLORS = ['#27AE60', '#E67E22', '#E74C3C']

  const barData = {
    labels: appartements.map(a => a.numApp),
    datasets: [{
      label: 'Loyer (€)',
      data: appartements.map(a => parseFloat(a.loyer)),
      backgroundColor: appartements.map(a => {
        const l = parseFloat(a.loyer)
        return l < 1000 ? 'rgba(39,174,96,0.75)' : l <= 5000 ? 'rgba(230,126,34,0.75)' : 'rgba(231,76,60,0.75)'
      }),
      borderColor: appartements.map(a => {
        const l = parseFloat(a.loyer)
        return l < 1000 ? '#27AE60' : l <= 5000 ? '#E67E22' : '#E74C3C'
      }),
      borderWidth: 1.5,
      borderRadius: 6,
    }],
  }

  const doughnutData = {
    labels: ['Bas (< 1 000 €)', 'Moyen (1 000 – 5 000 €)', 'Élevé (> 5 000 €)'],
    datasets: [{
      data: [bas, moyen, eleve],
      backgroundColor: COLORS.map(c => c + 'CC'),
      borderColor: COLORS,
      borderWidth: 2,
      hoverOffset: 8,
    }],
  }

  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { font: { family:'DM Sans', size:12 }, padding:20 } },
      title: { display: false },
      tooltip: { callbacks: { label: ctx => ` ${ctx.parsed.y !== undefined ? ctx.parsed.y.toLocaleString('fr-FR',{style:'currency',currency:'EUR'}) : ctx.parsed + ' appt.'}` } },
    },
    scales: chartType === 'bar' ? {
      y: { beginAtZero:true, grid:{color:'rgba(0,0,0,0.06)'}, ticks:{callback:v=>v.toLocaleString('fr-FR')+'€'} },
      x: { grid:{display:false} },
    } : {},
  }

  return (
    <div>
      <div style={{ marginBottom:'1.75rem' }}>
        <h1 className="page-title">Bilan & Graphiques</h1>
        <p className="page-subtitle">Synthèse financière et visualisations de votre parc immobilier</p>
      </div>

      {loading ? <Loader /> : (
        <>
          {/* Stats */}
          <div className="grid-4" style={{ marginBottom:'1.5rem' }}>
            <StatCard icon={<FiHome/>}         label="Total Appartements" value={total}       color="var(--accent)"/>
            <StatCard icon={<FiDollarSign/>}   label="Loyer Total"        value={fmt(loyerSum)} color="var(--success)"/>
            <StatCard icon={<FiTrendingDown/>} label="Loyer Minimum"      value={fmt(loyerMin)} color="var(--info)"/>
            <StatCard icon={<FiTrendingUp/>}   label="Loyer Maximum"      value={fmt(loyerMax)} color="var(--error)"/>
          </div>

          {/* Répartition */}
          <div className="grid-2" style={{ marginBottom:'1.5rem' }}>
            {[
              { label:'Bas (< 1 000 €)',         val:bas,   cls:'badge-bas',   color:'#27AE60' },
              { label:'Moyen (1 000 – 5 000 €)', val:moyen, cls:'badge-moyen', color:'#E67E22' },
              { label:'Élevé (> 5 000 €)',        val:eleve, cls:'badge-eleve', color:'#E74C3C' },
            ].map(({ label, val, cls, color }) => (
              <div key={label} className="card" style={{ padding:'1rem 1.3rem', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                <span className={`badge ${cls}`} style={{ fontSize:'0.8rem' }}>{label}</span>
                <span style={{ fontWeight:700, fontSize:'1.3rem', color }}>{val}</span>
              </div>
            ))}
            <div className="card" style={{ padding:'1rem 1.3rem', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <span style={{ fontSize:'0.8rem', fontWeight:600, color:'var(--text-secondary)' }}>Loyer moyen</span>
              <span style={{ fontWeight:700, fontSize:'1.2rem', color:'var(--accent)' }}>{total ? fmt(loyerSum / total) : '—'}</span>
            </div>
          </div>

          {/* Chart */}
          {total > 0 && (
            <div className="card" style={{ padding:'1.5rem' }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.25rem', flexWrap:'wrap', gap:'0.75rem' }}>
                <div>
                  <h2 style={{ fontSize:'1rem', fontWeight:700, color:'var(--text-primary)' }}>Visualisation des loyers</h2>
                  <p style={{ fontSize:'0.78rem', color:'var(--text-secondary)', marginTop:'0.15rem' }}>
                    {chartType === 'bar' ? 'Histogramme par appartement' : 'Répartition par catégorie'}
                  </p>
                </div>
                <div style={{ display:'flex', gap:'0.5rem' }}>
                  <button
                    className={`btn btn-sm ${chartType==='bar' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setChartType('bar')}
                    style={{ gap:'0.4rem' }}
                  >
                    <FiBarChart2 size={14}/> Histogramme
                  </button>
                  <button
                    className={`btn btn-sm ${chartType==='doughnut' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setChartType('doughnut')}
                    style={{ gap:'0.4rem' }}
                  >
                    <FiPieChart size={14}/> Camembert
                  </button>
                </div>
              </div>
              <div style={{ height: chartType === 'bar' ? 340 : 320, position:'relative' }}>
                {chartType === 'bar'
                  ? <Bar data={barData} options={chartOptions} />
                  : <Doughnut data={doughnutData} options={{ ...chartOptions, plugins: { ...chartOptions.plugins, tooltip: { callbacks: { label: ctx => ` ${ctx.label} : ${ctx.parsed} appartement${ctx.parsed>1?'s':''}` } } } }} />
                }
              </div>
            </div>
          )}

          {total === 0 && (
            <div className="card" style={{ padding:'3rem', textAlign:'center' }}>
              <p style={{ color:'var(--text-secondary)', fontSize:'1rem' }}>Aucune donnée disponible pour générer les graphiques.</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
