import { useEffect, useState } from 'react'
import { useAppartements } from '../hooks/useAppartements'
import { useToast } from '../context/ToastContext'
import Loader from '../components/common/Loader'
import ConfirmModal from '../components/common/ConfirmModal'
import ServerMessage from '../components/common/ServerMessage'
import { FiEdit2, FiTrash2, FiSearch, FiSave, FiX, FiRefreshCw } from 'react-icons/fi'

function getObs(loyer) {
  const v = parseFloat(loyer)
  if (v < 1000)  return { label:'Bas',   cls:'badge-bas'   }
  if (v <= 5000) return { label:'Moyen', cls:'badge-moyen' }
  return             { label:'Élevé', cls:'badge-eleve' }
}

export default function ListePage() {
  const { appartements, loading, error, fetchAll, update, remove } = useAppartements()
  const { addToast } = useToast()
  const [search,     setSearch]     = useState('')
  const [editId,     setEditId]     = useState(null)
  const [editForm,   setEditForm]   = useState({})
  const [editErrors, setEditErrors] = useState({})
  const [saving,     setSaving]     = useState(false)
  const [delId,      setDelId]      = useState(null)
  const [delLoading, setDelLoading] = useState(false)
  const [serverMsg,  setServerMsg]  = useState({ text:'', type:'' })

  useEffect(() => { fetchAll() }, [fetchAll])

  const filtered = appartements.filter(a =>
    a.numApp.toLowerCase().includes(search.toLowerCase()) ||
    a.design.toLowerCase().includes(search.toLowerCase())
  )

  const startEdit = a => {
    setEditId(a.id)
    setEditForm({ numApp: a.numApp, design: a.design, loyer: a.loyer })
    setEditErrors({})
    setServerMsg({ text:'', type:'' })
  }

  const cancelEdit = () => { setEditId(null); setEditForm({}) }

  const validateEdit = () => {
    const e = {}
    if (!editForm.numApp?.trim()) e.numApp = 'Requis'
    if (!editForm.design?.trim()) e.design = 'Requis'
    if (!editForm.loyer)          e.loyer  = 'Requis'
    else if (isNaN(editForm.loyer) || Number(editForm.loyer) < 0) e.loyer = 'Invalide'
    setEditErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = async id => {
    if (!validateEdit()) return
    setSaving(true); setServerMsg({ text:'', type:'' })
    try {
      const res = await update(id, { numApp: editForm.numApp.trim(), design: editForm.design.trim(), loyer: parseFloat(editForm.loyer) })
      setServerMsg({ text: res.message, type: 'success' })
      addToast(res.message, 'success')
      setEditId(null)
    } catch (err) {
      const msg = err.response?.data?.message || 'Erreur de modification'
      setServerMsg({ text: msg, type: 'error' })
      addToast(msg, 'error')
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDelLoading(true); setServerMsg({ text:'', type:'' })
    try {
      const res = await remove(delId)
      setServerMsg({ text: res.message, type: 'success' })
      addToast(res.message, 'success')
    } catch (err) {
      const msg = err.response?.data?.message || 'Erreur de suppression'
      setServerMsg({ text: msg, type: 'error' })
      addToast(msg, 'error')
    } finally { setDelLoading(false); setDelId(null) }
  }

  const fmt = v => parseFloat(v).toLocaleString('fr-FR', { style:'currency', currency:'EUR' })

  return (
    <div>
      <div style={{ marginBottom:'1.75rem' }}>
        <h1 className="page-title">Liste & Mise à jour</h1>
        <p className="page-subtitle">Consultez, modifiez ou supprimez les appartements</p>
      </div>

      {/* Search + refresh */}
      <div style={{ display:'flex', gap:'0.75rem', marginBottom:'1rem', flexWrap:'wrap' }}>
        <div style={{ position:'relative', flex:1, minWidth:200 }}>
          <FiSearch style={{ position:'absolute', left:'0.85rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-secondary)' }}/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher par n° ou désignation…" style={{ paddingLeft:'2.4rem' }}/>
        </div>
        <button className="btn btn-secondary" onClick={fetchAll} disabled={loading}>
          <FiRefreshCw size={14}/> Actualiser
        </button>
      </div>

      {loading ? <Loader /> : error ? (
        <div className="server-msg error"><span>{error}</span></div>
      ) : (
        <div className="card" style={{ overflow:'hidden' }}>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>N° Appt.</th>
                  <th>Désignation</th>
                  <th>Loyer</th>
                  <th>Observation</th>
                  <th style={{ textAlign:'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={5} style={{ textAlign:'center', padding:'2.5rem', color:'var(--text-secondary)' }}>
                    {search ? 'Aucun résultat pour cette recherche.' : 'Aucun appartement enregistré.'}
                  </td></tr>
                ) : filtered.map(a => {
                  const obs    = getObs(a.loyer)
                  const isEdit = editId === a.id
                  return (
                    <tr key={a.id}>
                      <td>
                        {isEdit
                          ? <input value={editForm.numApp} onChange={e=>setEditForm(f=>({...f,numApp:e.target.value}))} className={editErrors.numApp?'field-error':''} style={{width:120}}/>
                          : <strong>{a.numApp}</strong>
                        }
                        {isEdit && editErrors.numApp && <div style={{color:'var(--error)',fontSize:'0.72rem'}}>{editErrors.numApp}</div>}
                      </td>
                      <td>
                        {isEdit
                          ? <input value={editForm.design} onChange={e=>setEditForm(f=>({...f,design:e.target.value}))} className={editErrors.design?'field-error':''} style={{minWidth:200}}/>
                          : a.design
                        }
                        {isEdit && editErrors.design && <div style={{color:'var(--error)',fontSize:'0.72rem'}}>{editErrors.design}</div>}
                      </td>
                      <td>
                        {isEdit
                          ? <input type="number" min="0" step="0.01" value={editForm.loyer} onChange={e=>setEditForm(f=>({...f,loyer:e.target.value}))} className={editErrors.loyer?'field-error':''} style={{width:110}}/>
                          : <span style={{fontWeight:600}}>{fmt(a.loyer)}</span>
                        }
                        {isEdit && editErrors.loyer && <div style={{color:'var(--error)',fontSize:'0.72rem'}}>{editErrors.loyer}</div>}
                      </td>
                      <td><span className={`badge ${obs.cls}`}>{obs.label}</span></td>
                      <td>
                        <div style={{ display:'flex', gap:'0.5rem', justifyContent:'center' }}>
                          {isEdit ? (
                            <>
                              <button className="btn btn-primary btn-sm" onClick={()=>handleSave(a.id)} disabled={saving}>
                                {saving ? <span className="spinner spinner-white" style={{width:13,height:13}}/> : <><FiSave size={13}/> Sauver</>}
                              </button>
                              <button className="btn btn-secondary btn-sm" onClick={cancelEdit} disabled={saving}>
                                <FiX size={13}/> Annuler
                              </button>
                            </>
                          ) : (
                            <>
                              <button className="btn btn-edit btn-sm" onClick={()=>startEdit(a)} title="Modifier">
                                <FiEdit2 size={13}/> Modifier
                              </button>
                              <button className="btn btn-danger btn-sm" onClick={()=>setDelId(a.id)} title="Supprimer">
                                <FiTrash2 size={13}/> Supprimer
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {filtered.length > 0 && (
            <div style={{ padding:'0.75rem 1rem', borderTop:'1px solid var(--border)', fontSize:'0.78rem', color:'var(--text-secondary)' }}>
              {filtered.length} appartement{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}
              {search ? ` (filtrés sur ${appartements.length})` : ''}
            </div>
          )}
        </div>
      )}

      <ServerMessage message={serverMsg.text} type={serverMsg.type} />

      {delId && (
        <ConfirmModal
          message={`Êtes-vous sûr de vouloir supprimer l'appartement "${appartements.find(a=>a.id===delId)?.numApp}" ? Cette action est irréversible.`}
          onConfirm={handleDelete}
          onCancel={() => setDelId(null)}
          loading={delLoading}
        />
      )}
    </div>
  )
}
