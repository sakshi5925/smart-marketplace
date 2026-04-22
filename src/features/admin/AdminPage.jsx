import { useEffect, useState } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { Users, Package, DollarSign, TrendingUp, RefreshCw } from 'lucide-react'
import { supabase } from '../../services/supabaseClient'
import { orderService } from '../../services/orderService'
import { Spinner, StatusBadge } from '../../components/ui/index'
import { Button } from '../../components/ui/Button'
import toast from 'react-hot-toast'

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd']

function StatCard({ icon, label, value, change, color }) {
  return (
    <div className="bg-surface-800 border border-surface-600 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-slate-400 text-sm">{label}</p>
        <div className={`w-9 h-9 rounded-lg ${color} flex items-center justify-center`}>{icon}</div>
      </div>
      <p className="font-display text-2xl font-bold text-white">{value}</p>
      {change && <p className="text-xs text-green-400 mt-1">{change}</p>}
    </div>
  )
}

export function AdminPage() {
  const [orders, setOrders] = useState([])
  const [profiles, setProfiles] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  const loadAll = async () => {
    setLoading(true)
    try {
      const [orderData, profileData, productData] = await Promise.all([
        orderService.getAll(),
        supabase.from('profiles').select('*').then(r => r.data || []),
        supabase.from('products').select('*').then(r => r.data || []),
      ])
      setOrders(orderData || [])
      setProfiles(profileData)
      setProducts(productData)
    } catch { toast.error('Failed to load admin data') }
    finally { setLoading(false) }
  }

  useEffect(() => { loadAll() }, [])

  const handleUpdateStatus = async (orderId, status) => {
    try {
      await orderService.updateStatus(orderId, status)
      toast.success(`Order marked as ${status}`)
      loadAll()
    } catch { toast.error('Update failed') }
  }

  if (loading) return <div className="flex justify-center py-40"><Spinner size="lg" /></div>

  const totalRevenue = orders.reduce((s, o) => s + Number(o.total_amount || 0), 0)
  const buyers = profiles.filter(p => p.role === 'buyer').length
  const sellers = profiles.filter(p => p.role === 'seller').length

  // Build revenue chart by day (last 7 days)
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i))
    return d.toISOString().split('T')[0]
  })
  const revenueByDay = last7.map(day => ({
    date: new Date(day).toLocaleDateString('en-IN', { weekday: 'short' }),
    revenue: orders
      .filter(o => o.created_at?.startsWith(day))
      .reduce((s, o) => s + Number(o.total_amount || 0), 0),
    orders: orders.filter(o => o.created_at?.startsWith(day)).length,
  }))

  const statusPie = [
    { name: 'Pending',   value: orders.filter(o => o.status === 'pending').length },
    { name: 'Shipped',   value: orders.filter(o => o.status === 'shipped').length },
    { name: 'Delivered', value: orders.filter(o => o.status === 'delivered').length },
  ].filter(s => s.value > 0)

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Admin Analytics</h1>
          <p className="text-slate-400 text-sm mt-1">Platform overview & order management</p>
        </div>
        <Button onClick={loadAll} variant="secondary" size="sm">
          <RefreshCw size={14} /> Refresh
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard icon={<DollarSign size={18} className="text-green-400" />} color="bg-green-500/20" label="Total Revenue" value={`₹${totalRevenue.toLocaleString('en-IN')}`} />
        <StatCard icon={<Package size={18} className="text-brand-400" />} color="bg-brand-600/20" label="Total Orders" value={orders.length} />
        <StatCard icon={<Users size={18} className="text-yellow-400" />} color="bg-yellow-500/20" label="Buyers" value={buyers} />
        <StatCard icon={<TrendingUp size={18} className="text-pink-400" />} color="bg-pink-500/20" label="Sellers" value={sellers} />
      </div>

      {/* Charts row */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        {/* Revenue chart */}
        <div className="md:col-span-2 bg-surface-800 border border-surface-600 rounded-xl p-6">
          <h2 className="font-display font-semibold text-white mb-6">Revenue (Last 7 Days)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenueByDay}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#22223a" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#1a1a26', border: '1px solid #22223a', borderRadius: 8, color: '#e2e8f0' }}
                formatter={(v) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']}
              />
              <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} fill="url(#revGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Order status pie */}
        <div className="bg-surface-800 border border-surface-600 rounded-xl p-6">
          <h2 className="font-display font-semibold text-white mb-6">Order Status</h2>
          {statusPie.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={statusPie} cx="50%" cy="45%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={3}>
                  {statusPie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
                <Tooltip contentStyle={{ background: '#1a1a26', border: '1px solid #22223a', borderRadius: 8, color: '#e2e8f0' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-40 text-slate-500 text-sm">No orders yet</div>
          )}
        </div>
      </div>

      {/* Orders management table */}
      <div className="bg-surface-800 border border-surface-600 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-surface-600">
          <h2 className="font-display font-semibold text-white">All Orders</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-600">
                {['Order ID', 'Customer', 'Amount', 'Date', 'Status', 'Action'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-slate-400 font-medium text-xs uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-700">
              {orders.slice(0, 20).map(o => (
                <tr key={o.id} className="hover:bg-surface-700/50 transition-colors">
                  <td className="px-5 py-4 font-mono text-xs text-slate-400">{o.id.slice(0, 10)}...</td>
                  <td className="px-5 py-4 text-white">{o.profiles?.name || '—'}</td>
                  <td className="px-5 py-4 font-bold text-white">₹{Number(o.total_amount).toLocaleString('en-IN')}</td>
                  <td className="px-5 py-4 text-slate-400 text-xs">{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
                  <td className="px-5 py-4"><StatusBadge status={o.status} /></td>
                  <td className="px-5 py-4">
                    <select
                      value={o.status}
                      onChange={e => handleUpdateStatus(o.id, e.target.value)}
                      className="bg-surface-700 border border-surface-500 rounded-lg px-2 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-brand-500"
                    >
                      <option value="pending">Pending</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 0 && (
            <div className="text-center py-12 text-slate-500 text-sm">No orders found</div>
          )}
        </div>
      </div>
    </div>
  )
}
