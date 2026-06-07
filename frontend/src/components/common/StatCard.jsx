export default function StatCard({ icon, label, value, color = 'var(--accent)', sub }) {
  return (
    <div className="card" style={{ padding:'1.4rem', display:'flex', alignItems:'center', gap:'1.1rem', cursor:'default' }}>
      <div style={{ background:`color-mix(in srgb, ${color} 15%, transparent)`, color, borderRadius:'14px', padding:'0.85rem', fontSize:'1.4rem', display:'flex', flexShrink:0 }}>
        {icon}
      </div>
      <div style={{ minWidth:0 }}>
        <p style={{ fontSize:'0.72rem', fontWeight:700, color:'var(--text-secondary)', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:'0.25rem' }}>{label}</p>
        <p style={{ fontSize:'1.55rem', fontWeight:700, color:'var(--text-primary)', lineHeight:1.15 }}>{value}</p>
        {sub && <p style={{ fontSize:'0.72rem', color:'var(--text-secondary)', marginTop:'0.2rem' }}>{sub}</p>}
      </div>
    </div>
  )
}
