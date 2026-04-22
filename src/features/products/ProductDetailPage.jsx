import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Star, ShoppingCart, ArrowLeft, User } from 'lucide-react'
import { productService } from '../../services/productService'
import { reviewService } from '../../services/reviewService'
import { useCartStore } from '../../context/cartStore'
import { useAuth } from '../../context/AuthContext'
import { Button } from '../../components/ui/Button'
import { Textarea } from '../../components/ui/Input'
import { Spinner, StatusBadge } from '../../components/ui/index'
import toast from 'react-hot-toast'

function StarRating({ value, onChange }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} type="button" onClick={() => onChange(n)}>
          <Star size={24} className={n <= value ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'} />
        </button>
      ))}
    </div>
  )
}

export function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, profile } = useAuth()
  const addItem = useCartStore(s => s.addItem)

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [qty, setQty] = useState(1)
  const [review, setReview] = useState({ rating: 5, comment: '' })
  const [submittingReview, setSubmittingReview] = useState(false)

  useEffect(() => {
    productService.getById(id)
      .then(setProduct)
      .catch(() => toast.error('Product not found'))
      .finally(() => setLoading(false))
  }, [id])

  const handleAddToCart = async () => {
    if (!user) { toast.error('Please login first'); return }
    if (profile?.role !== 'buyer') { toast.error('Only buyers can add to cart'); return }
    setAdding(true)
    try {
      await addItem(user.id, product.id, qty)
      toast.success(`${qty} item(s) added to cart!`)
    } catch { toast.error('Failed to add to cart') }
    finally { setAdding(false) }
  }

  const handleReview = async (e) => {
    e.preventDefault()
    if (!user) { toast.error('Please login'); return }
    setSubmittingReview(true)
    try {
      await reviewService.addReview({ productId: id, userId: user.id, ...review })
      toast.success('Review submitted!')
      const updated = await productService.getById(id)
      setProduct(updated)
      setReview({ rating: 5, comment: '' })
    } catch (err) { toast.error(err.message || 'Failed to submit review') }
    finally { setSubmittingReview(false) }
  }

  if (loading) return <div className="flex justify-center py-40"><Spinner size="lg" /></div>
  if (!product) return <div className="text-center py-40 text-slate-400">Product not found</div>

  const avgRating = product.reviews?.length
    ? (product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length).toFixed(1)
    : null

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="grid md:grid-cols-2 gap-10 mb-12">
        {/* Image */}
        <div className="aspect-square bg-surface-800 rounded-2xl border border-surface-600 overflow-hidden">
          {product.image_url
            ? <img src={product.image_url} alt={product.title} className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center text-8xl opacity-20">🛍️</div>
          }
        </div>

        {/* Details */}
        <div className="space-y-6">
          {product.category && (
            <span className="inline-block px-3 py-1 bg-brand-600/20 border border-brand-500/30 rounded-full text-brand-400 text-xs font-medium">
              {product.category}
            </span>
          )}
          <h1 className="font-display text-3xl font-bold text-white">{product.title}</h1>

          {product.profiles?.name && (
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <User size={14} /> Sold by <span className="text-white font-medium">{product.profiles.name}</span>
            </div>
          )}

          {avgRating && (
            <div className="flex items-center gap-2">
              <div className="flex">
                {[1,2,3,4,5].map(n => (
                  <Star key={n} size={16} className={n <= Math.round(avgRating) ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'} />
                ))}
              </div>
              <span className="text-yellow-400 font-medium">{avgRating}</span>
              <span className="text-slate-500 text-sm">({product.reviews?.length} reviews)</span>
            </div>
          )}

          <p className="text-slate-400 leading-relaxed">{product.description}</p>

          <div className="font-display text-4xl font-bold text-white">
            ₹{Number(product.price).toLocaleString('en-IN')}
          </div>

          {profile?.role === 'buyer' && (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-surface-700 border border-surface-500 rounded-lg">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-10 h-10 flex items-center justify-center text-slate-300 hover:text-white">−</button>
                <span className="w-8 text-center font-medium text-white">{qty}</span>
                <button onClick={() => setQty(q => q + 1)} className="w-10 h-10 flex items-center justify-center text-slate-300 hover:text-white">+</button>
              </div>
              <Button onClick={handleAddToCart} loading={adding} size="lg" className="flex-1">
                <ShoppingCart size={18} /> Add to Cart
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <div className="border-t border-surface-700 pt-12">
        <h2 className="font-display text-2xl font-bold text-white mb-8">Reviews</h2>

        {/* Write review */}
        {user && profile?.role === 'buyer' && (
          <div className="bg-surface-800 border border-surface-600 rounded-xl p-6 mb-8">
            <h3 className="font-display font-semibold text-white mb-4">Write a Review</h3>
            <form onSubmit={handleReview} className="space-y-4">
              <StarRating value={review.rating} onChange={r => setReview(v => ({ ...v, rating: r }))} />
              <Textarea
                placeholder="Share your experience..."
                rows={3}
                value={review.comment}
                onChange={e => setReview(v => ({ ...v, comment: e.target.value }))}
                required
              />
              <Button type="submit" loading={submittingReview} size="sm">Submit Review</Button>
            </form>
          </div>
        )}

        {product.reviews?.length === 0 && (
          <p className="text-slate-500 text-center py-10">No reviews yet. Be the first!</p>
        )}

        <div className="space-y-4">
          {product.reviews?.map((r, i) => (
            <div key={i} className="bg-surface-800 border border-surface-600 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-xs font-bold text-white">
                    {r.profiles?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="font-medium text-white text-sm">{r.profiles?.name || 'Anonymous'}</span>
                </div>
                <div className="flex gap-0.5">
                  {[1,2,3,4,5].map(n => (
                    <Star key={n} size={12} className={n <= r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'} />
                  ))}
                </div>
              </div>
              <p className="text-slate-400 text-sm">{r.comment}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
