import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { productService } from '../../services/productService'
import { ProductCard } from '../../components/product/ProductCard'
import { Input, Select } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { Spinner, EmptyState } from '../../components/ui/index'

const CATEGORIES = ['', 'Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Toys', 'Beauty', 'Automotive']

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    minPrice: '',
    maxPrice: '',
    sort: 'newest',
  })

  const loadProducts = async () => {
    setLoading(true)
    try {
      const { data, count: total } = await productService.getAll({
        search: filters.search,
        category: filters.category,
        minPrice: filters.minPrice || undefined,
        maxPrice: filters.maxPrice || undefined,
        page,
        limit: 12,
      })
      setProducts(data || [])
      setCount(total || 0)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadProducts() }, [page, filters.category])

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(1)
    loadProducts()
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white mb-1">All Products</h1>
        <p className="text-slate-400 text-sm">{count} products found</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar filters */}
        <aside className="w-full lg:w-64 shrink-0">
          <div className="bg-surface-800 border border-surface-600 rounded-xl p-5 space-y-5 sticky top-20">
            <div className="flex items-center gap-2 font-display font-semibold text-white">
              <SlidersHorizontal size={16} className="text-brand-400" /> Filters
            </div>

            <Select
              label="Category"
              value={filters.category}
              onChange={e => { setFilters(f => ({ ...f, category: e.target.value })); setPage(1) }}
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{c || 'All Categories'}</option>)}
            </Select>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Price Range</label>
              <div className="flex gap-2">
                <input
                  type="number" placeholder="Min"
                  className="w-full bg-surface-700 border border-surface-500 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-brand-500"
                  value={filters.minPrice}
                  onChange={e => setFilters(f => ({ ...f, minPrice: e.target.value }))}
                />
                <input
                  type="number" placeholder="Max"
                  className="w-full bg-surface-700 border border-surface-500 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-brand-500"
                  value={filters.maxPrice}
                  onChange={e => setFilters(f => ({ ...f, maxPrice: e.target.value }))}
                />
              </div>
            </div>

            <Button onClick={() => { setPage(1); loadProducts() }} className="w-full" size="sm">
              Apply Filters
            </Button>

            <button onClick={() => { setFilters({ search: '', category: '', minPrice: '', maxPrice: '', sort: 'newest' }); setPage(1) }}
              className="w-full text-xs text-slate-500 hover:text-slate-300 flex items-center justify-center gap-1 transition-colors">
              <X size={12} /> Clear all filters
            </button>
          </div>
        </aside>

        {/* Products */}
        <div className="flex-1">
          {/* Search bar */}
          <form onSubmit={handleSearch} className="flex gap-3 mb-6">
            <Input
              placeholder="Search products..."
              icon={<Search size={16} />}
              value={filters.search}
              onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
              className="flex-1"
            />
            <Button type="submit" size="md">Search</Button>
          </form>

          {loading ? (
            <div className="flex justify-center py-20"><Spinner size="lg" /></div>
          ) : products.length === 0 ? (
            <EmptyState
              icon="🔍"
              title="No products found"
              description="Try adjusting your search or filters"
              action={<Button variant="secondary" onClick={() => setFilters({ search: '', category: '', minPrice: '', maxPrice: '', sort: 'newest' })}>Clear filters</Button>}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {products.map(p => <ProductCard key={p.id} product={p} />)}
              </div>

              {/* Pagination */}
              {count > 12 && (
                <div className="flex justify-center gap-2 mt-8">
                  <Button variant="secondary" disabled={page === 1} onClick={() => setPage(p => p - 1)} size="sm">Previous</Button>
                  <span className="px-4 py-2 text-sm text-slate-400">Page {page} of {Math.ceil(count / 12)}</span>
                  <Button variant="secondary" disabled={page >= Math.ceil(count / 12)} onClick={() => setPage(p => p + 1)} size="sm">Next</Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
