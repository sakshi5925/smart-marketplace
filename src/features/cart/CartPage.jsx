import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import { useCartStore } from '../../context/cartStore'
import { orderService } from '../../services/orderService'
import { useAuth } from '../../context/AuthContext'
import { Button } from '../../components/ui/Button'
import { EmptyState, Spinner } from '../../components/ui/index'
import toast from 'react-hot-toast'

export function CartPage() {
  const { user } = useAuth()
  const { items, loading, fetchCart, updateQty, removeItem, clearCart } = useCartStore()
  const navigate = useNavigate()
  const [checkingOut, setCheckingOut] = useState(false)

  useEffect(() => {
    if (user) fetchCart(user.id)
  }, [user])

  const total = items.reduce((s, i) => s + (i.products?.price || 0) * i.quantity, 0)

  const handleCheckout = async () => {
    if (items.length === 0) return
    setCheckingOut(true)
    try {
      const orderItems = items.map(i => ({
        product_id: i.product_id,
        quantity: i.quantity,
        price: i.products?.price || 0,
      }))
      const order = await orderService.createOrder({ userId: user.id, items: orderItems, totalAmount: total })
      clearCart()
      toast.success('Order placed successfully!')
      navigate(`/orders/${order.id}`)
    } catch (err) {
      toast.error(err.message || 'Checkout failed')
    } finally {
      setCheckingOut(false)
    }
  }

  if (loading) return <div className="flex justify-center py-40"><Spinner size="lg" /></div>

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 animate-fade-in">
      <h1 className="font-display text-3xl font-bold text-white mb-8">Your Cart</h1>

      {items.length === 0 ? (
        <EmptyState
          icon="🛒"
          title="Your cart is empty"
          description="Start shopping and add some products to your cart"
          action={<Link to="/products"><Button>Browse Products</Button></Link>}
        />
      ) : (
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Items */}
          <div className="flex-1 space-y-4">
            {items.map(item => (
              <div key={item.id} className="flex gap-4 bg-surface-800 border border-surface-600 rounded-xl p-4">
                {/* Image */}
                <div className="w-20 h-20 rounded-lg bg-surface-700 overflow-hidden shrink-0">
                  {item.products?.image_url
                    ? <img src={item.products.image_url} alt={item.products.title} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-2xl opacity-30">🛍️</div>
                  }
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${item.product_id}`}>
                    <h3 className="font-display font-semibold text-white hover:text-brand-400 transition-colors truncate">
                      {item.products?.title}
                    </h3>
                  </Link>
                  <p className="text-brand-400 font-bold mt-1">
                    ₹{Number(item.products?.price).toLocaleString('en-IN')}
                  </p>
                </div>

                {/* Qty + Remove */}
                <div className="flex flex-col items-end gap-3">
                  <button
                    onClick={() => removeItem(user.id, item.id)}
                    className="text-slate-500 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                  <div className="flex items-center gap-2 bg-surface-700 border border-surface-500 rounded-lg">
                    <button
                      onClick={() => updateQty(user.id, item.id, item.quantity - 1)}
                      className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-white text-lg"
                    >−</button>
                    <span className="w-6 text-center text-sm font-medium text-white">{item.quantity}</span>
                    <button
                      onClick={() => updateQty(user.id, item.id, item.quantity + 1)}
                      className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-white text-lg"
                    >+</button>
                  </div>
                  <p className="text-sm font-semibold text-white">
                    ₹{(item.products?.price * item.quantity).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="w-full lg:w-80 shrink-0">
            <div className="bg-surface-800 border border-surface-600 rounded-xl p-6 sticky top-24">
              <h2 className="font-display font-bold text-white text-lg mb-6">Order Summary</h2>

              <div className="space-y-3 text-sm mb-6">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal ({items.length} items)</span>
                  <span>₹{total.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Delivery</span>
                  <span className="text-green-400">Free</span>
                </div>
                <div className="border-t border-surface-600 pt-3 flex justify-between font-bold text-white text-base">
                  <span>Total</span>
                  <span>₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <Button onClick={handleCheckout} loading={checkingOut} className="w-full" size="lg">
                <ShoppingBag size={18} /> Place Order
              </Button>

              <Link to="/products">
                <Button variant="ghost" className="w-full mt-3" size="sm">
                  Continue Shopping
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
