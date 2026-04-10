import { Outlet } from 'react-router-dom'
import { Navbar } from './Navbar'
import { ToastContainer } from '@/components/shared/ToastContainer'

export function MainLayout() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="container py-8">
        <Outlet />
      </main>
      <ToastContainer />
    </div>
  )
}
