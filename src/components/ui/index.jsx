export function Badge({ children, variant = 'default', className = '' }) {
  const variants = {
    default: 'bg-surface-600 text-slate-300',
    success: 'bg-green-500/20 text-green-400 border border-green-500/30',
    warning: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
    danger: 'bg-red-500/20 text-red-400 border border-red-500/30',
    brand: 'bg-brand-600/20 text-brand-400 border border-brand-500/30',
    info: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]} ${className}`}>
      {children}
    </span>
  )
}

export function Card({ children, className = '', hover = false, glow = false }) {
  return (
    <div className={`bg-surface-800 border border-surface-600 rounded-xl
      ${hover ? 'hover:border-brand-500/50 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer' : ''}
      ${glow ? 'shadow-lg shadow-brand-600/10' : ''}
      ${className}`}>
      {children}
    </div>
  )
}

export function Spinner({ size = 'md' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' }
  return (
    <div className={`${sizes[size]} border-2 border-surface-500 border-t-brand-500 rounded-full animate-spin`} />
  )
}

export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="text-5xl mb-4 opacity-30">{icon}</div>
      <h3 className="font-display text-xl font-semibold text-slate-300 mb-2">{title}</h3>
      <p className="text-slate-500 text-sm max-w-xs mb-6">{description}</p>
      {action}
    </div>
  )
}

export function Modal({ open, onClose, title, children }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-surface-800 border border-surface-600 rounded-2xl p-6 w-full max-w-lg shadow-2xl animate-slide-up">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-xl font-bold text-white">{title}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors text-xl">✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function StatusBadge({ status }) {
  const map = {
    pending:   { variant: 'warning', label: 'Pending' },
    shipped:   { variant: 'info',    label: 'Shipped' },
    delivered: { variant: 'success', label: 'Delivered' },
    cancelled: { variant: 'danger',  label: 'Cancelled' },
  }
  const { variant, label } = map[status] || { variant: 'default', label: status }
  return <Badge variant={variant}>{label}</Badge>
}
