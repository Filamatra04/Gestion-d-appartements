import axios from 'axios'

const api = axios.create({
  baseURL: '/api', // URL complète
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('immogest_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  console.log('📤 Requête:', config.method, config.url)
  return config
})

api.interceptors.response.use(
  res => {
    console.log('📥 Réponse:', res.status, res.data)
    return res
  },
  err => {
    console.error('❌ Erreur:', err.response?.status, err.response?.data)
    if (err.response?.status === 401) {
      localStorage.removeItem('immogest_token')
      localStorage.removeItem('immogest_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api