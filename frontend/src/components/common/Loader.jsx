export default function Loader({ text = 'Chargement…', size = 28 }) {
  return (
    <div className="page-loader">
      <span className="spinner" style={{ width: size, height: size }} />
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{text}</p>
    </div>
  )
}
