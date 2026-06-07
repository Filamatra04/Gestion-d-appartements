import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FiUser, FiLock, FiLogIn, FiAlertCircle, FiUserPlus, FiX, FiMail, FiUserCheck, FiKey, FiSend, FiCheckCircle } from 'react-icons/fi'
import { MdApartment } from 'react-icons/md'

export default function LoginPage() {
  const { login, loading, register, forgotPassword, verifyResetCode, resetPassword, forgotLoading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [registerForm, setRegisterForm] = useState({ username: '', password: '', nom: '', email: '' })
  const [error, setError] = useState('')
  const [registerError, setRegisterError] = useState('')
  const [registerSuccess, setRegisterSuccess] = useState('')
  const [shake, setShake] = useState(false)
  const [fieldError, setFieldError] = useState(false)
  const [showRegister, setShowRegister] = useState(false)
  const [registerLoading, setRegisterLoading] = useState(false)
  
  // États pour mot de passe oublié
  const [showForgot, setShowForgot] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotCode, setForgotCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [forgotStep, setForgotStep] = useState(1) // 1: email, 2: code, 3: nouveau mot de passe
  const [forgotError, setForgotError] = useState('')
  const [forgotSuccess, setForgotSuccess] = useState('')
  const [resetToken, setResetToken] = useState('')
  
  const formRef = useRef(null)

  const triggerShake = () => {
    setShake(true)
    setTimeout(() => setShake(false), 500)
  }

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setFieldError(false)
    if (!form.username.trim() || !form.password.trim()) {
      setError('Veuillez remplir tous les champs.')
      setFieldError(true)
      triggerShake()
      return
    }
    const res = await login(form.username, form.password)
    if (res.success) {
      navigate('/')
    } else {
      setError(res.message)
      setFieldError(true)
      triggerShake()
    }
  }

  const handleRegister = async e => {
    e.preventDefault()
    setRegisterError('')
    setRegisterSuccess('')
    
    if (!registerForm.username.trim() || !registerForm.password.trim() || !registerForm.email.trim()) {
      setRegisterError('Veuillez remplir tous les champs obligatoires.')
      return
    }
    
    if (registerForm.password.length < 6) {
      setRegisterError('Le mot de passe doit contenir au moins 6 caractères.')
      return
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(registerForm.email)) {
      setRegisterError('Veuillez entrer une adresse email valide.')
      return
    }
    
    setRegisterLoading(true)
    const res = await register(registerForm.username, registerForm.password, registerForm.nom, registerForm.email)
    setRegisterLoading(false)
    
    if (res.success) {
      setRegisterSuccess('Compte créé avec succès ! Vous pouvez maintenant vous connecter.')
      setRegisterForm({ username: '', password: '', nom: '', email: '' })
      setTimeout(() => {
        setShowRegister(false)
        setRegisterSuccess('')
      }, 3000)
    } else {
      setRegisterError(res.message || 'Erreur lors de la création du compte')
    }
  }

  const handleForgotPassword = async () => {
    setForgotError('')
    setForgotSuccess('')
    
    if (!forgotEmail) {
      setForgotError('Veuillez entrer votre adresse email.')
      return
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(forgotEmail)) {
      setForgotError('Veuillez entrer une adresse email valide.')
      return
    }
    
    const res = await forgotPassword(forgotEmail)
    
    if (res.success) {
      setForgotSuccess(res.message)
      setForgotStep(2)
    } else {
      setForgotError(res.message)
    }
  }

  const handleVerifyCode = async () => {
    setForgotError('')
    
    if (!forgotCode) {
      setForgotError('Veuillez entrer le code de vérification.')
      return
    }
    
    const res = await verifyResetCode(forgotEmail, forgotCode)
    
    if (res.success) {
      setResetToken(res.token)
      setForgotStep(3)
      setForgotSuccess('Code vérifié. Veuillez choisir un nouveau mot de passe.')
    } else {
      setForgotError(res.message)
    }
  }

  const handleResetPassword = async () => {
    setForgotError('')
    
    if (!newPassword || !confirmPassword) {
      setForgotError('Veuillez remplir tous les champs.')
      return
    }
    
    if (newPassword.length < 6) {
      setForgotError('Le mot de passe doit contenir au moins 6 caractères.')
      return
    }
    
    if (newPassword !== confirmPassword) {
      setForgotError('Les mots de passe ne correspondent pas.')
      return
    }
    
    const res = await resetPassword(forgotEmail, resetToken, newPassword)
    
    if (res.success) {
      setForgotSuccess('Mot de passe réinitialisé avec succès ! Vous pouvez maintenant vous connecter.')
      setTimeout(() => {
        setShowForgot(false)
        setForgotStep(1)
        setForgotEmail('')
        setForgotCode('')
        setNewPassword('')
        setConfirmPassword('')
        setResetToken('')
        setForgotSuccess('')
      }, 3000)
    } else {
      setForgotError(res.message)
    }
  }

  const resetForgotForm = () => {
    setShowForgot(false)
    setForgotStep(1)
    setForgotEmail('')
    setForgotCode('')
    setNewPassword('')
    setConfirmPassword('')
    setForgotError('')
    setForgotSuccess('')
    setResetToken('')
  }

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg-primary)', display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }}>
      <div style={{ width:'100%', maxWidth:420 }}>
        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:'2rem' }}>
          <div style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', background:'var(--accent)', borderRadius:'20px', padding:'1rem', fontSize:'2rem', color:'#fff', marginBottom:'1rem', boxShadow:'0 8px 24px rgba(232,168,124,0.4)' }}>
            <MdApartment />
          </div>
          <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:'2rem', fontWeight:700, color:'var(--text-primary)' }}>ImmoGest</h1>
          <p style={{ color:'var(--text-secondary)', fontSize:'0.875rem', marginTop:'0.25rem' }}>Gestion des Appartements</p>
        </div>

        {/* Card Login */}
        {!showRegister && !showForgot ? (
          <div className={`card ${shake ? 'shake' : ''}`} ref={formRef} style={{ padding:'2rem' }}>
            <h2 style={{ fontSize:'1.2rem', fontWeight:700, color:'var(--text-primary)', marginBottom:'0.3rem' }}>Connexion</h2>
            <p style={{ fontSize:'0.82rem', color:'var(--text-secondary)', marginBottom:'1.5rem' }}>Entrez vos identifiants pour accéder au tableau de bord</p>

            {error && (
              <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', background:'rgba(231,76,60,0.1)', border:'1px solid rgba(231,76,60,0.25)', color:'#E74C3C', padding:'0.75rem 1rem', borderRadius:'var(--radius-sm)', marginBottom:'1.25rem', fontSize:'0.875rem', fontWeight:500, animation:'fadeIn 0.3s ease' }}>
                <FiAlertCircle size={16} style={{ flexShrink:0 }} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1.1rem' }}>
              <div className="form-group">
                <label className="form-label">Nom d'utilisateur</label>
                <div style={{ position:'relative' }}>
                  <FiUser style={{ position:'absolute', left:'0.85rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-secondary)', fontSize:'0.95rem' }} />
                  <input
                    type="text"
                    placeholder="Votre nom d'utilisateur"
                    value={form.username}
                    onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                    className={fieldError ? 'field-error' : ''}
                    style={{ paddingLeft:'2.4rem' }}
                    autoComplete="username"
                    autoFocus
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Mot de passe</label>
                <div style={{ position:'relative' }}>
                  <FiLock style={{ position:'absolute', left:'0.85rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-secondary)', fontSize:'0.95rem' }} />
                  <input
                    type="password"
                    placeholder="Votre mot de passe"
                    value={form.password}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    className={fieldError ? 'field-error' : ''}
                    style={{ paddingLeft:'2.4rem' }}
                    autoComplete="current-password"
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}
                style={{ width:'100%', justifyContent:'center', padding:'0.75rem', fontSize:'0.95rem', marginTop:'0.25rem' }}>
                {loading ? <span className="spinner spinner-white" style={{width:18,height:18}} /> : <><FiLogIn size={16}/> Se connecter</>}
              </button>
            </form>

            <div style={{ marginTop:'1rem', textAlign:'right' }}>
              <button
                onClick={() => setShowForgot(true)}
                style={{
                  background:'transparent',
                  border:'none',
                  color:'var(--text-secondary)',
                  cursor:'pointer',
                  fontSize:'0.75rem',
                  transition:'all 0.2s'
                }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}
              >
                Mot de passe oublié ?
              </button>
            </div>

            <div style={{ marginTop:'1.5rem', textAlign:'center', borderTop:'1px solid var(--border)', paddingTop:'1.25rem' }}>
              <button
                onClick={() => setShowRegister(true)}
                style={{
                  background:'transparent',
                  border:'none',
                  color:'var(--accent)',
                  cursor:'pointer',
                  fontSize:'0.85rem',
                  fontWeight:500,
                  display:'inline-flex',
                  alignItems:'center',
                  gap:'0.5rem',
                  transition:'all 0.2s'
                }}
                onMouseEnter={e => e.currentTarget.style.opacity = '0.8'}
                onMouseLeave={e => e.currentTarget.style.opacity = '1'}
              >
                <FiUserPlus size={14} />
                Créer un compte
              </button>
            </div>
          </div>
        ) : showForgot ? (
          /* Card Mot de passe oublié */
          <div className="card" style={{ padding:'2rem', position:'relative' }}>
            <button onClick={resetForgotForm} style={{
              position:'absolute', top:'1rem', right:'1rem', background:'rgba(255,255,255,0.1)',
              border:'none', borderRadius:'8px', padding:'0.4rem', cursor:'pointer', display:'flex',
              color:'var(--text-secondary)', transition:'all 0.2s'
            }}><FiX size={18} /></button>
            
            <h2 style={{ fontSize:'1.2rem', fontWeight:700, color:'var(--text-primary)', marginBottom:'0.3rem' }}>Mot de passe oublié</h2>
            <p style={{ fontSize:'0.82rem', color:'var(--text-secondary)', marginBottom:'1.5rem' }}>
              {forgotStep === 1 && 'Entrez votre email pour recevoir un code de réinitialisation'}
              {forgotStep === 2 && 'Entrez le code reçu par email'}
              {forgotStep === 3 && 'Choisissez un nouveau mot de passe'}
            </p>

            {forgotError && (
              <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', background:'rgba(231,76,60,0.1)', border:'1px solid rgba(231,76,60,0.25)', color:'#E74C3C', padding:'0.75rem 1rem', borderRadius:'var(--radius-sm)', marginBottom:'1.25rem', fontSize:'0.875rem' }}>
                <FiAlertCircle size={16} />
                <span>{forgotError}</span>
              </div>
            )}

            {forgotSuccess && (
              <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', background:'rgba(46,204,113,0.1)', border:'1px solid rgba(46,204,113,0.25)', color:'#2ecc71', padding:'0.75rem 1rem', borderRadius:'var(--radius-sm)', marginBottom:'1.25rem', fontSize:'0.875rem' }}>
                <FiCheckCircle size={16} />
                <span>{forgotSuccess}</span>
              </div>
            )}

            {forgotStep === 1 && (
              <div className="form-group">
                <label className="form-label">Adresse email</label>
                <div style={{ position:'relative' }}>
                  <FiMail style={{ position:'absolute', left:'0.85rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-secondary)', fontSize:'0.95rem' }} />
                  <input
                    type="email"
                    placeholder="votre@email.com"
                    value={forgotEmail}
                    onChange={e => setForgotEmail(e.target.value)}
                    style={{ paddingLeft:'2.4rem' }}
                  />
                </div>
              </div>
            )}

            {forgotStep === 2 && (
              <div className="form-group">
                <label className="form-label">Code de vérification</label>
                <div style={{ position:'relative' }}>
                  <FiKey style={{ position:'absolute', left:'0.85rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-secondary)', fontSize:'0.95rem' }} />
                  <input
                    type="text"
                    placeholder="Code à 6 chiffres"
                    value={forgotCode}
                    onChange={e => setForgotCode(e.target.value)}
                    maxLength={6}
                    style={{ paddingLeft:'2.4rem', letterSpacing:'2px', fontSize:'1rem' }}
                  />
                </div>
                <p style={{ fontSize:'0.7rem', color:'var(--text-secondary)', marginTop:'0.5rem' }}>
                  Un code a été envoyé à {forgotEmail}
                </p>
              </div>
            )}

            {forgotStep === 3 && (
              <>
                <div className="form-group">
                  <label className="form-label">Nouveau mot de passe</label>
                  <div style={{ position:'relative' }}>
                    <FiLock style={{ position:'absolute', left:'0.85rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-secondary)', fontSize:'0.95rem' }} />
                    <input
                      type="password"
                      placeholder="Minimum 6 caractères"
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      style={{ paddingLeft:'2.4rem' }}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Confirmer le mot de passe</label>
                  <div style={{ position:'relative' }}>
                    <FiLock style={{ position:'absolute', left:'0.85rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-secondary)', fontSize:'0.95rem' }} />
                    <input
                      type="password"
                      placeholder="Confirmez votre mot de passe"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      style={{ paddingLeft:'2.4rem' }}
                    />
                  </div>
                </div>
              </>
            )}

            <button 
              onClick={forgotStep === 1 ? handleForgotPassword : forgotStep === 2 ? handleVerifyCode : handleResetPassword}
              className="btn btn-primary" 
              disabled={forgotLoading}
              style={{ width:'100%', justifyContent:'center', padding:'0.75rem', fontSize:'0.95rem', marginTop:'0.25rem' }}
            >
              {forgotLoading ? <span className="spinner spinner-white" style={{width:18,height:18}} /> : (
                <>
                  {forgotStep === 1 && <><FiSend size={16}/> Envoyer le code</>}
                  {forgotStep === 2 && <><FiKey size={16}/> Vérifier le code</>}
                  {forgotStep === 3 && <><FiCheckCircle size={16}/> Réinitialiser</>}
                </>
              )}
            </button>

            {forgotStep !== 1 && (
              <div style={{ marginTop:'1rem', textAlign:'center' }}>
                <button
                  onClick={() => setForgotStep(1)}
                  style={{
                    background:'transparent',
                    border:'none',
                    color:'var(--accent)',
                    cursor:'pointer',
                    fontSize:'0.75rem'
                  }}
                >
                  ← Retour à l'email
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Card Register avec email */
          <div className="card" style={{ padding:'2rem', position:'relative' }}>
            <button
              onClick={() => {
                setShowRegister(false)
                setRegisterError('')
                setRegisterSuccess('')
              }}
              style={{
                position:'absolute',
                top:'1rem',
                right:'1rem',
                background:'rgba(255,255,255,0.1)',
                border:'none',
                borderRadius:'8px',
                padding:'0.4rem',
                cursor:'pointer',
                display:'flex',
                color:'var(--text-secondary)',
                transition:'all 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
            >
              <FiX size={18} />
            </button>
            
            <h2 style={{ fontSize:'1.2rem', fontWeight:700, color:'var(--text-primary)', marginBottom:'0.3rem' }}>Créer un compte</h2>
            <p style={{ fontSize:'0.82rem', color:'var(--text-secondary)', marginBottom:'1.5rem' }}>Inscrivez-vous pour accéder à la plateforme</p>

            {registerError && (
              <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', background:'rgba(231,76,60,0.1)', border:'1px solid rgba(231,76,60,0.25)', color:'#E74C3C', padding:'0.75rem 1rem', borderRadius:'var(--radius-sm)', marginBottom:'1.25rem', fontSize:'0.875rem', fontWeight:500 }}>
                <FiAlertCircle size={16} style={{ flexShrink:0 }} />
                <span>{registerError}</span>
              </div>
            )}

            {registerSuccess && (
              <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', background:'rgba(46,204,113,0.1)', border:'1px solid rgba(46,204,113,0.25)', color:'#2ecc71', padding:'0.75rem 1rem', borderRadius:'var(--radius-sm)', marginBottom:'1.25rem', fontSize:'0.875rem', fontWeight:500 }}>
                <FiUserCheck size={16} style={{ flexShrink:0 }} />
                <span>{registerSuccess}</span>
              </div>
            )}

            <form onSubmit={handleRegister} style={{ display:'flex', flexDirection:'column', gap:'1.1rem' }}>
              <div className="form-group">
                <label className="form-label">Nom complet <span style={{ color:'var(--text-secondary)', fontSize:'0.7rem' }}>(optionnel)</span></label>
                <div style={{ position:'relative' }}>
                  <FiUser style={{ position:'absolute', left:'0.85rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-secondary)', fontSize:'0.95rem' }} />
                  <input
                    type="text"
                    placeholder="Votre nom et prénom"
                    value={registerForm.nom}
                    onChange={e => setRegisterForm(f => ({ ...f, nom: e.target.value }))}
                    style={{ paddingLeft:'2.4rem' }}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Email <span style={{ color:'#e74c3c' }}>*</span></label>
                <div style={{ position:'relative' }}>
                  <FiMail style={{ position:'absolute', left:'0.85rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-secondary)', fontSize:'0.95rem' }} />
                  <input
                    type="email"
                    placeholder="votre@email.com"
                    value={registerForm.email}
                    onChange={e => setRegisterForm(f => ({ ...f, email: e.target.value }))}
                    style={{ paddingLeft:'2.4rem' }}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Nom d'utilisateur <span style={{ color:'#e74c3c' }}>*</span></label>
                <div style={{ position:'relative' }}>
                  <FiUser style={{ position:'absolute', left:'0.85rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-secondary)', fontSize:'0.95rem' }} />
                  <input
                    type="text"
                    placeholder="Nom d'utilisateur unique"
                    value={registerForm.username}
                    onChange={e => setRegisterForm(f => ({ ...f, username: e.target.value }))}
                    style={{ paddingLeft:'2.4rem' }}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Mot de passe <span style={{ color:'#e74c3c' }}>*</span></label>
                <div style={{ position:'relative' }}>
                  <FiLock style={{ position:'absolute', left:'0.85rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-secondary)', fontSize:'0.95rem' }} />
                  <input
                    type="password"
                    placeholder="Minimum 6 caractères"
                    value={registerForm.password}
                    onChange={e => setRegisterForm(f => ({ ...f, password: e.target.value }))}
                    style={{ paddingLeft:'2.4rem' }}
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={registerLoading}
                style={{ width:'100%', justifyContent:'center', padding:'0.75rem', fontSize:'0.95rem', marginTop:'0.25rem' }}>
                {registerLoading ? <span className="spinner spinner-white" style={{width:18,height:18}} /> : <><FiUserPlus size={16}/> Créer mon compte</>}
              </button>
            </form>

            <div style={{ marginTop:'1.5rem', textAlign:'center' }}>
              <p style={{ fontSize:'0.75rem', color:'var(--text-secondary)' }}>
                Déjà un compte ?{' '}
                <button
                  onClick={() => {
                    setShowRegister(false)
                    setRegisterError('')
                    setRegisterSuccess('')
                  }}
                  style={{
                    background:'transparent',
                    border:'none',
                    color:'var(--accent)',
                    cursor:'pointer',
                    fontWeight:500,
                    fontSize:'0.75rem'
                  }}
                >
                  Se connecter
                </button>
              </p>
            </div>
          </div>
        )}

        <p style={{ textAlign:'center', marginTop:'1.5rem', fontSize:'0.78rem', color:'var(--text-secondary)' }}>
          © {new Date().getFullYear()} ImmoGest – Tous droits réservés
        </p>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}