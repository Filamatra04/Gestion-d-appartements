import { useState, useCallback } from 'react'
import api from '../utils/api'

export function useAppartements() {
  const [appartements, setAppartements] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchAll = useCallback(async () => {
    setLoading(true); setError(null)
    try {
      const res = await api.get('/appartements.php')
      setAppartements(res.data.data || [])
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur de chargement')
    } finally { setLoading(false) }
  }, [])

  const create = useCallback(async data => {
    const res = await api.post('/appartements.php', data)
    await fetchAll()
    return res.data
  }, [fetchAll])

  const update = useCallback(async (id, data) => {
    const res = await api.put(`/appartements.php?id=${id}`, data)
    await fetchAll()
    return res.data
  }, [fetchAll])

  const remove = useCallback(async id => {
    const res = await api.delete(`/appartements.php?id=${id}`)
    await fetchAll()
    return res.data
  }, [fetchAll])

  return { appartements, loading, error, fetchAll, create, update, remove }
}
