import { useEffect, useState } from 'react'
import { Plus, Package, TrendingUp, DollarSign, Edit, Trash2, Upload, X } from 'lucide-react'
import { productService } from '../../services/productService'
import { orderService } from '../../services/orderService'
import { storageService } from '../../services/storageService'
import { useAuth } from '../../context/AuthContext'
import { Button } from '../../components/ui/Button'
import { Input, Textarea, Select } from '../../components/ui/Input'
import { Modal, StatusBadge, Spinner } from '../../components/ui/index'
import toast from 'react-hot-toast'

const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Toys', 'Beauty', 'Automotive']

const EMPTY_FORM = { title: '', description: '', price: '', category: '', image_url: '' }

function StatCard({ icon, label, value, sub, color }) {
  return (
    <div className="bg-surface-800 border border-surface-600 rounded-xl p-5">
      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3`}>{icon}</div>
      <p className="text-slate-400 text-sm mb-1">{label}</p>
      <p className="font-display text-2xl font-bold text-white">{value}</p>
      {sub && <p className="text-slate-500 text-xs mt-1">{sub}</p>}
    </div>
  )
}

export function DashboardPage() {
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [imageFile, setImageFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const [tab, setTab] = useState('products')

  const loadData = async () => {
    if (!user) return
    setLoading(true)
    try {
      const [prods, ords] = await Promise.all([
        productService.getBySeller(user.id),
        orderService.getAll(),
      ])
      setProducts(prods || [])
      // filter orders containing seller's products
      const sellerProductIds = new Set((prods || []).map(p => p.id))
      const myOrders = (ords || []).filter(o =>
        o.order_items?.some(i => sellerProductIds.has(i.product_id))
      )
      setOrders(myOrders)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [user])

  const openAdd = () => { setEditingProduct(null); setForm(EMPTY_FORM); setImageFile(null); setModal(true) }
  const openEdit = (p) => { setEditingProduct(p); setForm({ title: p.title, description: p.description, price: p.price, category: p.category || '', image_url: p.image_url || '' }); setModal(true) }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      let imageUrl = form.image_url
      if (imageFile) {
        imageUrl = await storageService.uploadProductImage(imageFile, user.id)
      }
      const payload = { ...form, price: parseFloat(form.price), image_url: imageUrl, seller_id: user.id }

      if (editingProduct) {
        await productService.update(editingProduct.id, payload)
        toast.success('Product updated!')
      } else {
        await productService.create(payload)
        toast.success('Product created!')
      }
      setModal(false)
      loadData()
    } catch (err) {
      toast.error(err.message || 'Failed to save product')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return
    try {
      await productService.delete(id)
      toast.success('Product deleted')
      loadData()
    } catch { toast.error('Failed to delete') }
  }

  const totalRevenue = orders.reduce((s, o) => {
    const mine = o.order_items?.filter(i => products.some(p => p.id === i.product_id))
    const rev = mine?.reduce((r, i) => r + (i.price * i.quantity), 0) || 0
    return s + rev
  }, 0)

  if (loading) return <div className="flex justify-center py-40"><Spinner size="lg" /></div>

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Seller Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">Manage your store</p>
        </div>
        <Button onClick={openAdd}>
          <Plus size={16} /> Add Product
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard icon={<Package size={18} className="text-brand-400" />} color="bg-brand-600/20" label="Products" value={products.length} />
        <StatCard icon={<Package size={18} className="text-yellow-400" />} color="bg-yellow-500/20" label="Orders" value={orders.length} />
        <StatCard icon={<DollarSign size={18} className="text-green-400" />} color="bg-green-500/20" label="Revenue" value={`₹${totalRevenue.toLocaleString('en-IN')}`} />
        <StatCard icon={<TrendingUp size={18} className="text-pink-400" />} color="bg-pink-500/20" label="Avg Order" value={orders.length ? `₹${Math.round(totalRevenue / orders.length).toLocaleString('en-IN')}` : '—'} />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-800 p-1 rounded-xl border border-surface-600 w-fit mb-6">
        {['products', 'orders'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all capitalize
              ${tab === t ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'products' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map(p => (
            <div key={p.id} className="bg-surface-800 border border-surface-600 rounded-xl overflow-hidden group">
              <div className="aspect-video bg-surface-700 overflow-hidden">
                {p.image_url
                  ? <img src={p.image_url} alt={p.title} className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center text-4xl opacity-20">🛍️</div>
                }
              </div>
              <div className="p-4">
                <h3 className="font-display font-semibold text-white truncate mb-1">{p.title}</h3>
                <p className="text-brand-400 font-bold mb-3">₹{Number(p.price).toLocaleString('en-IN')}</p>
                <div className="flex gap-2">
                  <Button onClick={() => openEdit(p)} variant="secondary" size="sm" className="flex-1">
                    <Edit size={13} /> Edit
                  </Button>
                  <Button onClick={() => handleDelete(p.id)} variant="danger" size="sm">
                    <Trash2 size={13} />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-3">
          {orders.length === 0 && <p className="text-center text-slate-500 py-12">No orders yet</p>}
          {orders.map(o => (
            <div key={o.id} className="bg-surface-800 border border-surface-600 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="font-mono text-xs text-slate-400">#{o.id.slice(0, 10)}</p>
                <p className="text-white font-medium text-sm mt-0.5">{o.profiles?.name || 'Customer'}</p>
                <p className="text-xs text-slate-500">{new Date(o.created_at).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold text-white">₹{Number(o.total_amount).toLocaleString('en-IN')}</span>
                <StatusBadge status={o.status} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={editingProduct ? 'Edit Product' : 'Add New Product'}>
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Title" placeholder="Product name" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
          <Textarea label="Description" placeholder="Describe your product..." rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Price (₹)" type="number" placeholder="0.00" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} required min="0" step="0.01" />
            <Select label="Category" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
              <option value="">Select category</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </Select>
          </div>

          {/* Image upload */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Product Image</label>
            <div className="border-2 border-dashed border-surface-500 rounded-lg p-4 text-center hover:border-brand-500 transition-colors">
              {imageFile ? (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-300">{imageFile.name}</span>
                  <button type="button" onClick={() => setImageFile(null)} className="text-slate-400 hover:text-red-400"><X size={16} /></button>
                </div>
              ) : (
                <label className="cursor-pointer">
                  <Upload size={20} className="mx-auto mb-2 text-slate-400" />
                  <p className="text-sm text-slate-400">Click to upload image</p>
                  <input type="file" accept="image/*" className="hidden" onChange={e => setImageFile(e.target.files[0])} />
                </label>
              )}
            </div>
            {!imageFile && (
              <Input placeholder="Or paste image URL" value={form.image_url} onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))} />
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModal(false)} className="flex-1">Cancel</Button>
            <Button type="submit" loading={saving} className="flex-1">{editingProduct ? 'Save Changes' : 'Create Product'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
