import { Routes, Route } from 'react-router-dom'
import { Layout } from '../components/layout/Layout'
import { ProtectedRoute } from '../components/ProtectedRoute'

import { HomePage } from '../features/products/HomePage'
import { ProductsPage } from '../features/products/ProductsPage'
import { ProductDetailPage } from '../features/products/ProductDetailPage'
import { LoginPage, RegisterPage } from '../features/auth/AuthPages'
import { CartPage } from '../features/cart/CartPage'
import { OrdersPage, OrderDetailPage } from '../features/orders/OrdersPage'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { AdminPage } from '../features/admin/AdminPage'

export function AppRoutes() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route path="/cart" element={
          <ProtectedRoute roles={['buyer']}>
            <CartPage />
          </ProtectedRoute>
        } />

        <Route path="/orders" element={
          <ProtectedRoute>
            <OrdersPage />
          </ProtectedRoute>
        } />

        <Route path="/orders/:id" element={
          <ProtectedRoute>
            <OrderDetailPage />
          </ProtectedRoute>
        } />

        <Route path="/dashboard" element={
          <ProtectedRoute roles={['seller']}>
            <DashboardPage />
          </ProtectedRoute>
        } />

        <Route path="/admin" element={
          <ProtectedRoute roles={['admin']}>
            <AdminPage />
          </ProtectedRoute>
        } />

        <Route path="*" element={
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <div className="font-display text-8xl font-extrabold text-surface-700 mb-4">404</div>
            <h2 className="font-display text-2xl font-bold text-white mb-2">Page Not Found</h2>
            <p className="text-slate-400 mb-8">The page you're looking for doesn't exist.</p>
            <a href="/" className="text-brand-400 hover:text-brand-300 transition-colors">← Go Home</a>
          </div>
        } />
      </Routes>
    </Layout>
  )
}
