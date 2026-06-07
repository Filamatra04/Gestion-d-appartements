import { FiCheckCircle, FiAlertCircle } from 'react-icons/fi'

export default function ServerMessage({ message, type }) {
  if (!message) return null
  return (
    <div className={`server-msg ${type}`}>
      {type === 'success' ? <FiCheckCircle size={16} /> : <FiAlertCircle size={16} />}
      <span>{message}</span>
    </div>
  )
}
