import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, ChevronRight } from 'lucide-react'
import { orderService } from '../../services/orderService'
import { useAuth } from '../../context/AuthContext'
import { Spinner, EmptyState, StatusBadge } from '../../components/ui/index'
import { Button } from '../../components/ui/Button'
import toast from 'react-hot-toast'

export function OrdersPage() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    orderService.getByUser(user.id)
      .then(setOrders)
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false))
  }, [user])

  if (loading) return <div className="flex justify-center py-40"><Spinner size="lg" /></div>

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 animate-fade-in">
      <h1 className="font-display text-3xl font-bold text-white mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <EmptyState
          icon="📦"
          title="No orders yet"
          description="When you place orders, they'll appear here"
          action={<Link to="/products"><Button>Start Shopping</Button></Link>}
        />
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <Link key={order.id} to={`/orders/${order.id}`}>
              <div className="bg-surface-800 border border-surface-600 hover:border-brand-500/50 rounded-xl p-5 transition-all">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Order ID</p>
                    <p className="font-mono text-sm text-white">{order.id.slice(0, 12)}...</p>
                  </div>
                  <StatusBadge status={order.status} />
                </div>

                {/* Items preview */}
                <div className="flex gap-2 mb-4">
                  {order.order_items?.slice(0, 4).map((item, i) => (
                    <div key={i} className="w-12 h-12 rounded-lg bg-surface-700 overflow-hidden">
                      {item.products?.image_url
                        ? <img src={item.products.image_url} alt={item.products.title} className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center text-lg opacity-30">🛍️</div>
                      }
                    </div>
                  ))}
                  {order.order_items?.length > 4 && (
                    <div className="w-12 h-12 rounded-lg bg-surface-700 flex items-center justify-center text-slate-400 text-xs">
                      +{order.order_items.length - 4}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div>
                    <p className="text-slate-500">{order.order_items?.length} item(s)</p>
                    <p className="text-xs text-slate-600">{new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-display font-bold text-white">₹{Number(order.total_amount).toLocaleString('en-IN')}</span>
                    <ChevronRight size={16} className="text-slate-500" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export function OrderDetailPage() {
  const { user } = useAuth()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const id = window.location.pathname.split('/').pop()

  useEffect(() => {
    if (!user) return
    orderService.getByUser(user.id)
      .then(orders => {
        const found = orders.find(o => o.id === id)
        setOrder(found)
      })
      .catch(() => toast.error('Failed to load order'))
      .finally(() => setLoading(false))
  }, [user, id])

  if (loading) return <div className="flex justify-center py-40"><Spinner size="lg" /></div>
  if (!order) return <div className="text-center py-40 text-slate-400">Order not found</div>

  const steps = ['pending', 'shipped', 'delivered']
  const stepIdx = steps.indexOf(order.status)

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 animate-fade-in">
      <Link to="/orders" className="text-slate-400 hover:text-white text-sm mb-6 inline-flex items-center gap-1 transition-colors">
        ← Back to Orders
      </Link>

      <div className="bg-surface-800 border border-surface-600 rounded-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="font-display text-xl font-bold text-white">Order Details</h1>
            <p className="font-mono text-xs text-slate-400 mt-1">#{order.id}</p>
          </div>
          <StatusBadge status={order.status} />
        </div>

        {/* Progress bar */}
        <div className="relative mt-6">
          <div className="flex justify-between mb-2">
            {steps.map((s, i) => (
              <div key={s} className={`text-xs font-medium capitalize ${i <= stepIdx ? 'text-brand-400' : 'text-slate-600'}`}>{s}</div>
            ))}
          </div>
          <div className="h-1.5 bg-surface-600 rounded-full">
            <div
              className="h-full bg-brand-600 rounded-full transition-all duration-700"
              style={{ width: `${((stepIdx + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="bg-surface-800 border border-surface-600 rounded-xl p-6 mb-6">
        <h2 className="font-display font-semibold text-white mb-4">Items Ordered</h2>
        <div className="space-y-4">
          {order.order_items?.map((item, i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-lg bg-surface-700 overflow-hidden shrink-0">
                {item.products?.image_url
                  ? <img src={item.products.image_url} alt={item.products.title} className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center text-xl opacity-30">🛍️</div>
                }
              </div>
              <div className="flex-1">
                <p className="text-white font-medium text-sm">{item.products?.title}</p>
                <p className="text-slate-500 text-xs">Qty: {item.quantity}</p>
              </div>
              <p className="font-bold text-white">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
            </div>
          ))}
        </div>
        <div className="border-t border-surface-600 mt-4 pt-4 flex justify-between">
          <span className="font-display font-bold text-white">Total</span>
          <span className="font-display font-bold text-xl text-white">₹{Number(order.total_amount).toLocaleString('en-IN')}</span>
        </div>
      </div>
    </div>
  )
}
