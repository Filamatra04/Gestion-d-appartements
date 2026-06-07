import { useState } from 'react'
import { useAppartements } from '../hooks/useAppartements'
import { useToast } from '../context/ToastContext'
import ServerMessage from '../components/common/ServerMessage'
import { FiPlusCircle, FiRefreshCw } from 'react-icons/fi'

const EMPTY = { numApp: '', design: '', loyer: '' }

export default function AjoutPage() {
  const { create } = useAppartements()
  const { addToast } = useToast()
  const [form, setForm]       = useState(EMPTY)
  const [errors, setErrors]   = useState({})
  const [loading, setLoading] = useState(false)
  const [serverMsg, setServerMsg] = useState({ text: '', type: '' })

  const validate = () => {
    const e = {}
    if (!form.numApp.trim()) e.numApp = 'Champ requis'
    if (!form.design.trim()) e.design = 'Champ requis'
    if (!form.loyer)         e.loyer  = 'Champ requis'
    else if (isNaN(form.loyer) || Number(form.loyer) < 0) e.loyer = 'Nombre positif requis'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleChange = e => {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
    setErrors(er => ({ ...er, [name]: '' }))
    setServerMsg({ text:'', type:'' })
  }

  const handleSubmit = async e => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true); setServerMsg({ text:'', type:'' })
    try {
      const res = await create({ numApp: form.numApp.trim(), design: form.design.trim(), loyer: parseFloat(form.loyer) })
      setServerMsg({ text: res.message, type: 'success' })
      addToast(res.message, 'success')
      setForm(EMPTY)
    } catch (err) {
      const msg = err.response?.data?.message || 'Erreur lors de l\'ajout'
      setServerMsg({ text: msg, type: 'error' })
      addToast(msg, 'error')
    } finally { setLoading(false) }
  }

  const handleReset = () => { setForm(EMPTY); setErrors({}); setServerMsg({ text:'', type:'' }) }

  return (
    <div>
      <div style={{ marginBottom:'1.75rem' }}>
        <h1 className="page-title">Ajout Appartement</h1>
        <p className="page-subtitle">Enregistrer un nouvel appartement dans le système</p>
      </div>

      <div style={{ maxWidth: 560 }}>
        <div className="card" style={{ padding:'2rem' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1.75rem', paddingBottom:'1.25rem', borderBottom:'1px solid var(--border)' }}>
            <span style={{ background:'rgba(var(--accent-rgb),0.15)', color:'var(--accent)', borderRadius:'10px', padding:'0.6rem', fontSize:'1.2rem', display:'flex' }}><FiPlusCircle /></span>
            <div>
              <h2 style={{ fontSize:'1rem', fontWeight:700, color:'var(--text-primary)' }}>Nouvel Appartement</h2>
              <p style={{ fontSize:'0.78rem', color:'var(--text-secondary)' }}>Tous les champs sont obligatoires</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
            <div className="form-group">
              <label className="form-label">Numéro d'appartement *</label>
              <input
                name="numApp" value={form.numApp} onChange={handleChange}
                placeholder="Ex: APT-013"
                className={errors.numApp ? 'field-error' : ''}
              />
              {errors.numApp && <span className="form-hint" style={{color:'var(--error)'}}>{errors.numApp}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Désignation *</label>
              <input
                name="design" value={form.design} onChange={handleChange}
                placeholder="Ex: F3 Résidence Les Pins"
                className={errors.design ? 'field-error' : ''}
              />
              {errors.design && <span className="form-hint" style={{color:'var(--error)'}}>{errors.design}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Loyer mensuel (€) *</label>
              <input
                name="loyer" type="number" min="0" step="0.01"
                value={form.loyer} onChange={handleChange}
                placeholder="Ex: 1200"
                className={errors.loyer ? 'field-error' : ''}
              />
              {errors.loyer && <span className="form-hint" style={{color:'var(--error)'}}>{errors.loyer}</span>}
              {form.loyer && !errors.loyer && (
                <span className="form-hint">
                  Catégorie : {parseFloat(form.loyer) < 1000 ? '🟢 Bas' : parseFloat(form.loyer) <= 5000 ? '🟡 Moyen' : '🔴 Élevé'}
                </span>
              )}
            </div>

            <div style={{ display:'flex', gap:'0.75rem', paddingTop:'0.25rem' }}>
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex:1, justifyContent:'center' }}>
                {loading ? <span className="spinner spinner-white" style={{width:16,height:16}}/> : <><FiPlusCircle size={15}/> Ajouter</>}
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleReset} disabled={loading}>
                <FiRefreshCw size={14}/> Réinitialiser
              </button>
            </div>
          </form>

          <ServerMessage message={serverMsg.text} type={serverMsg.type} />
        </div>
      </div>
    </div>
  )
}
