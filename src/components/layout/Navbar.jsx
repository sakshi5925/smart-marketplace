import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, Package, LayoutDashboard, LogOut, User, Store, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useCartStore } from '../../context/cartStore'
import toast from 'react-hot-toast'

export function Navbar() {
  const { user, profile, signOut } = useAuth()
  const cartCount = useCartStore(s => s.items.reduce((n, i) => n + i.quantity, 0))
  const navigate = useNavigate()
  const [dropOpen, setDropOpen] = useState(false)

  const handleSignOut = async () => {
    try {
      await signOut()
      navigate('/')
      toast.success('Signed out')
    } catch { toast.error('Sign out failed') }
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 glass border-b border-surface-600">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center glow">
            <Store size={16} className="text-white" />
          </div>
          <span className="font-display font-bold text-xl text-white">
            Smart<span className="text-brand-400">Market</span>
          </span>
        </Link>

        {/* Center links */}
        <div className="hidden md:flex items-center gap-6">
          <Link to="/products" className="text-slate-400 hover:text-white text-sm font-medium transition-colors">Products</Link>
          {profile?.role === 'seller' && (
            <Link to="/dashboard" className="text-slate-400 hover:text-white text-sm font-medium transition-colors">Dashboard</Link>
          )}
          {profile?.role === 'admin' && (
            <Link to="/admin" className="text-slate-400 hover:text-white text-sm font-medium transition-colors">Admin</Link>
          )}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          {user ? (
            <>
              {profile?.role === 'buyer' && (
                <Link to="/cart" className="relative p-2 text-slate-400 hover:text-white transition-colors">
                  <ShoppingCart size={20} />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-brand-600 rounded-full text-xs text-white flex items-center justify-center font-bold">
                      {cartCount}
                    </span>
                  )}
                </Link>
              )}
              <Link to="/orders" className="p-2 text-slate-400 hover:text-white transition-colors">
                <Package size={20} />
              </Link>

              {/* User menu */}
              <div className="relative">
                <button
                  onClick={() => setDropOpen(o => !o)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg bg-surface-700 border border-surface-500 hover:border-brand-500/50 transition-all"
                >
                  <div className="w-7 h-7 rounded-full bg-brand-600 flex items-center justify-center text-xs font-bold text-white">
                    {profile?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="text-sm text-slate-300 hidden sm:block">{profile?.name || 'User'}</span>
                  <ChevronDown size={14} className="text-slate-400" />
                </button>

                {dropOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-surface-800 border border-surface-600 rounded-xl shadow-2xl overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-surface-600">
                      <p className="text-xs text-slate-500">Signed in as</p>
                      <p className="text-sm font-medium text-white truncate">{user.email}</p>
                      <span className="text-xs text-brand-400 font-medium capitalize">{profile?.role}</span>
                    </div>
                    <div className="p-1.5">
                      <Link to="/profile" onClick={() => setDropOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-surface-700 hover:text-white transition-colors">
                        <User size={15} /> Profile
                      </Link>
                      {profile?.role === 'seller' && (
                        <Link to="/dashboard" onClick={() => setDropOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-surface-700 hover:text-white transition-colors">
                          <LayoutDashboard size={15} /> Dashboard
                        </Link>
                      )}
                      <button onClick={handleSignOut}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-colors">
                        <LogOut size={15} /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="text-sm text-slate-300 hover:text-white px-3 py-2 transition-colors">Login</Link>
              <Link to="/register" className="text-sm bg-brand-600 hover:bg-brand-500 text-white px-4 py-2 rounded-lg transition-colors font-medium">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
