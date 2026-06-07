import { createContext, useContext, useState, useCallback } from 'react'
import api from '../utils/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('immogest_user')) } catch { return null }
  })
  const [loading, setLoading] = useState(false)
  const [registerLoading, setRegisterLoading] = useState(false)
  const [forgotLoading, setForgotLoading] = useState(false)

  const login = useCallback(async (username, password) => {
    console.log('🔵 [LOGIN] Tentative de connexion pour:', username)
    setLoading(true)
    try {
      const res = await api.post('/login.php', { username, password })
      console.log('🟢 [LOGIN] Réponse reçue:', res.data)
      const { token, user: u } = res.data.data
      localStorage.setItem('immogest_token', token)
      localStorage.setItem('immogest_user', JSON.stringify(u))
      setUser(u)
      console.log('✅ [LOGIN] Connexion réussie pour:', u.username)
      return { success: true }
    } catch (err) {
      console.error('🔴 [LOGIN] Erreur:', err)
      console.error('🔴 [LOGIN] Réponse erreur:', err.response?.data)
      console.error('🔴 [LOGIN] Status:', err.response?.status)
      return { success: false, message: err.response?.data?.message || 'Erreur de connexion' }
    } finally { setLoading(false) }
  }, [])

  const register = useCallback(async (username, password, nom, email) => {
    console.log('🔵 [REGISTER] Tentative d\'inscription:', { username, nom, email })
    setRegisterLoading(true)
    try {
      const res = await api.post('/register.php', { 
        username, 
        password, 
        nom: nom || null,
        email: email || null
      })
      console.log('🟢 [REGISTER] Réponse reçue:', res.data)
      
      if (res.data.success) {
        console.log('✅ [REGISTER] Inscription réussie pour:', username)
        return { success: true, message: res.data.message || 'Compte créé avec succès' }
      } else {
        console.log('❌ [REGISTER] Échec:', res.data.message)
        return { success: false, message: res.data.message || 'Erreur lors de l\'inscription' }
      }
    } catch (err) {
      console.error('🔴 [REGISTER] Erreur:', err)
      console.error('🔴 [REGISTER] Réponse erreur:', err.response?.data)
      console.error('🔴 [REGISTER] Status:', err.response?.status)
      return { 
        success: false, 
        message: err.response?.data?.message || 'Erreur réseau, veuillez réessayer' 
      }
    } finally { setRegisterLoading(false) }
  }, [])

  // Réinitialisation de mot de passe avec un seul fichier PHP
  const forgotPassword = useCallback(async (email) => {
    console.log('🔵 [FORGOT] Demande de réinitialisation pour:', email)
    setForgotLoading(true)
    try {
      const res = await api.post('/reset-password.php', { 
        action: 'forgot',
        email 
      })
      console.log('🟢 [FORGOT] Réponse reçue:', res.data)
      console.log('🟢 [FORGOT] Success:', res.data.success)
      console.log('🟢 [FORGOT] Message:', res.data.message)
      return { 
        success: res.data.success, 
        message: res.data.message 
      }
    } catch (err) {
      console.error('🔴 [FORGOT] Erreur complète:', err)
      console.error('🔴 [FORGOT] Message erreur:', err.message)
      console.error('🔴 [FORGOT] Réponse:', err.response)
      console.error('🔴 [FORGOT] Status:', err.response?.status)
      console.error('🔴 [FORGOT] Headers:', err.response?.headers)
      console.error('🔴 [FORGOT] Data:', err.response?.data)
      return { 
        success: false, 
        message: err.response?.data?.message || 'Erreur réseau, veuillez réessayer' 
      }
    } finally { 
      setForgotLoading(false)
      console.log('🔵 [FORGOT] Fin de la requête, loading:', false)
    }
  }, [])

  const verifyResetCode = useCallback(async (email, code) => {
    console.log('🔵 [VERIFY] Vérification du code pour:', email)
    console.log('🔵 [VERIFY] Code:', code)
    setForgotLoading(true)
    try {
      const res = await api.post('/reset-password.php', { 
        action: 'verify',
        email, 
        code 
      })
      console.log('🟢 [VERIFY] Réponse reçue:', res.data)
      console.log('🟢 [VERIFY] Success:', res.data.success)
      console.log('🟢 [VERIFY] Token reçu:', res.data.token ? 'Oui' : 'Non')
      return { 
        success: res.data.success, 
        message: res.data.message,
        token: res.data.token 
      }
    } catch (err) {
      console.error('🔴 [VERIFY] Erreur:', err)
      console.error('🔴 [VERIFY] Réponse:', err.response?.data)
      return { 
        success: false, 
        message: err.response?.data?.message || 'Code invalide ou expiré' 
      }
    } finally { setForgotLoading(false) }
  }, [])

  const resetPassword = useCallback(async (email, token, newPassword) => {
    console.log('🔵 [RESET] Réinitialisation du mot de passe pour:', email)
    console.log('🔵 [RESET] Token:', token?.substring(0, 20) + '...')
    setForgotLoading(true)
    try {
      const res = await api.post('/reset-password.php', { 
        action: 'reset',
        email, 
        token, 
        newPassword 
      })
      console.log('🟢 [RESET] Réponse reçue:', res.data)
      console.log('🟢 [RESET] Success:', res.data.success)
      console.log('🟢 [RESET] Message:', res.data.message)
      return { 
        success: res.data.success, 
        message: res.data.message 
      }
    } catch (err) {
      console.error('🔴 [RESET] Erreur:', err)
      console.error('🔴 [RESET] Réponse:', err.response?.data)
      return { 
        success: false, 
        message: err.response?.data?.message || 'Erreur lors de la réinitialisation' 
      }
    } finally { setForgotLoading(false) }
  }, [])

  const logout = useCallback(() => {
    console.log('🔵 [LOGOUT] Déconnexion de l\'utilisateur:', user?.username)
    localStorage.removeItem('immogest_token')
    localStorage.removeItem('immogest_user')
    setUser(null)
    console.log('✅ [LOGOUT] Déconnexion réussie')
  }, [user])

  console.log('🟢 [AUTH] État actuel - isAuth:', !!user, 'user:', user?.username)

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      register,
      forgotPassword,
      verifyResetCode,
      resetPassword,
      logout, 
      loading, 
      registerLoading,
      forgotLoading,
      isAuth: !!user 
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    console.error('🔴 [AUTH] useAuth doit être utilisé à l\'intérieur d\'un AuthProvider')
  }
  return context
}