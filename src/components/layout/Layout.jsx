import { Navbar } from './Navbar'

export function Layout({ children }) {
  return (
    <div className="min-h-screen bg-surface-900">
      <Navbar />
      <main className="pt-16 min-h-screen">
        {children}
      </main>
    </div>
  )
}
