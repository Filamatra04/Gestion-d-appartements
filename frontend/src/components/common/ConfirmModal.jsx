import { FiAlertTriangle } from 'react-icons/fi'

export default function ConfirmModal({ message, onConfirm, onCancel, loading }) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div style={{ display:'flex', alignItems:'center', gap:'1rem', marginBottom:'1rem' }}>
          <span style={{ background:'rgba(231,76,60,0.12)', color:'#E74C3C', borderRadius:'50%', padding:'0.6rem', fontSize:'1.4rem', display:'flex' }}>
            <FiAlertTriangle />
          </span>
          <h3 style={{ fontSize:'1.05rem', fontWeight:700, color:'var(--text-primary)' }}>Confirmation requise</h3>
        </div>
        <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem', lineHeight:1.65, marginBottom:'1.5rem' }}>{message}</p>
        <div style={{ display:'flex', gap:'0.75rem', justifyContent:'flex-end' }}>
          <button className="btn btn-secondary" onClick={onCancel} disabled={loading}>Annuler</button>
          <button
            onClick={onConfirm} disabled={loading}
            className="btn"
            style={{ background:'#E74C3C', color:'#fff' }}
          >
            {loading ? <span className="spinner spinner-white" style={{width:16,height:16}} /> : 'Supprimer'}
          </button>
        </div>
      </div>
    </div>
  )
}
