import { Link } from 'react-router-dom'
import { ShoppingCart, Star, Heart } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../ui/Button'
import { useAuth } from '../../context/AuthContext'
import { useCartStore } from '../../context/cartStore'
import toast from 'react-hot-toast'

export function ProductCard({ product }) {
  const { user, profile } = useAuth()
  const addItem = useCartStore(s => s.addItem)
  const [adding, setAdding] = useState(false)

  const avgRating = product.reviews?.length
    ? (product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length).toFixed(1)
    : null

  const handleAddToCart = async (e) => {
    e.preventDefault()
    if (!user) { toast.error('Please login to add to cart'); return }
    if (profile?.role !== 'buyer') { toast.error('Only buyers can add to cart'); return }
    setAdding(true)
    try {
      await addItem(user.id, product.id)
      toast.success('Added to cart!')
    } catch { toast.error('Failed to add to cart') }
    finally { setAdding(false) }
  }

  return (
    <Link to={`/products/${product.id}`}>
      <div className="group bg-surface-800 border border-surface-600 rounded-xl overflow-hidden hover:border-brand-500/50 hover:-translate-y-1 transition-all duration-200">
        {/* Image */}
        <div className="relative aspect-square bg-surface-700 overflow-hidden">
          {product.image_url ? (
            <img src={product.image_url} alt={product.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl opacity-20">🛍️</div>
          )}
          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <button className="w-8 h-8 bg-surface-800/80 backdrop-blur rounded-full flex items-center justify-center text-slate-400 hover:text-red-400 transition-colors">
              <Heart size={14} />
            </button>
          </div>
          {product.category && (
            <span className="absolute top-3 left-3 bg-brand-600/80 backdrop-blur text-xs text-white px-2 py-0.5 rounded-full font-medium">
              {product.category}
            </span>
          )}
        </div>

        {/* Info */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-display font-semibold text-white text-sm leading-snug line-clamp-2">{product.title}</h3>
          </div>

          {product.profiles?.name && (
            <p className="text-xs text-slate-500 mb-2">by {product.profiles.name}</p>
          )}

          {avgRating && (
            <div className="flex items-center gap-1 mb-3">
              <Star size={12} className="text-yellow-400 fill-yellow-400" />
              <span className="text-xs text-yellow-400 font-medium">{avgRating}</span>
              <span className="text-xs text-slate-500">({product.reviews.length})</span>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-white text-lg">
              ₹{Number(product.price).toLocaleString('en-IN')}
            </span>
            {profile?.role === 'buyer' && (
              <button
                onClick={handleAddToCart}
                disabled={adding}
                className="w-8 h-8 bg-brand-600 hover:bg-brand-500 rounded-lg flex items-center justify-center text-white transition-colors disabled:opacity-50"
              >
                {adding
                  ? <span className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin" />
                  : <ShoppingCart size={14} />
                }
              </button>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
