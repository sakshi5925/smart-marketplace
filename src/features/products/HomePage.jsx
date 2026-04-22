import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ShieldCheck, Zap, Package, TrendingUp } from 'lucide-react'
import { productService } from '../../services/productService'
import { ProductCard } from '../../components/product/ProductCard'
import { Button } from '../../components/ui/Button'
import { Spinner } from '../../components/ui/index'

const FEATURES = [
  { icon: <Zap size={20} className="text-brand-400" />, title: 'Fast Delivery', desc: 'Orders processed and shipped within 24 hours' },
  { icon: <ShieldCheck size={20} className="text-green-400" />, title: 'Secure Payments', desc: 'End-to-end encrypted transactions' },
  { icon: <Package size={20} className="text-yellow-400" />, title: 'Easy Returns', desc: '30-day hassle-free return policy' },
  { icon: <TrendingUp size={20} className="text-pink-400" />, title: 'Seller Analytics', desc: 'Real-time insights for sellers' },
]

const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Toys', 'Beauty', 'Automotive']

export function HomePage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    productService.getAll({ limit: 8 }).then(({ data }) => {
      setProducts(data || [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative min-h-[85vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-50" />
        <div className="absolute top-20 right-20 w-96 h-96 bg-brand-600/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-20 w-64 h-64 bg-indigo-800/20 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 py-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-brand-600/20 border border-brand-500/30 rounded-full text-brand-400 text-xs font-medium mb-6">
              <span className="w-1.5 h-1.5 bg-brand-400 rounded-full animate-pulse" />
              The Smart Way to Shop & Sell
            </div>

            <h1 className="font-display text-5xl md:text-7xl font-extrabold text-white leading-tight mb-6">
              Your Digital{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-indigo-400">
                Marketplace
              </span>
            </h1>

            <p className="text-slate-400 text-lg md:text-xl leading-relaxed mb-10 max-w-xl">
              Browse thousands of products, connect with top sellers, and get everything delivered to your door. Fast. Safe. Smart.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link to="/products">
                <Button size="xl" className="group">
                  Shop Now
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link to="/register">
                <Button size="xl" variant="secondary">Become a Seller</Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-8 mt-14">
              {[['10K+', 'Products'], ['2K+', 'Sellers'], ['50K+', 'Buyers'], ['99%', 'Satisfaction']].map(([num, label]) => (
                <div key={label}>
                  <div className="font-display text-2xl font-bold text-white">{num}</div>
                  <div className="text-slate-500 text-sm">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="font-display text-2xl font-bold text-white mb-6">Browse Categories</h2>
        <div className="flex flex-wrap gap-3">
          {CATEGORIES.map(cat => (
            <Link key={cat} to={`/products?category=${cat}`}
              className="px-4 py-2 bg-surface-700 border border-surface-500 rounded-full text-sm text-slate-300 hover:border-brand-500 hover:text-white transition-all">
              {cat}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-display text-2xl font-bold text-white">Featured Products</h2>
          <Link to="/products" className="text-sm text-brand-400 hover:text-brand-300 flex items-center gap-1">
            View all <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      {/* Features */}
      <section className="border-t border-surface-700">
        <div className="max-w-7xl mx-auto px-4 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {FEATURES.map(f => (
              <div key={f.title} className="text-center p-6 rounded-xl bg-surface-800 border border-surface-600">
                <div className="w-10 h-10 rounded-xl bg-surface-700 flex items-center justify-center mx-auto mb-3">{f.icon}</div>
                <h3 className="font-display font-semibold text-white text-sm mb-1">{f.title}</h3>
                <p className="text-slate-500 text-xs">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
