import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/Button'
import { Menu, X, LogOut, User, Settings } from 'lucide-react'
import { clsx } from 'clsx'

export function Navbar() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/auth')
    setIsOpen(false)
  }

  return (
    <>
      <nav className="sticky top-0 z-40 bg-white border-b border-neutral-200 shadow-sm">
        <div className="container flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            className="text-2xl font-bold bg-gradient-to-r from-primary-500 to-primary-600 bg-clip-text text-transparent"
          >
            RestaurantERP
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            {user ? (
              <>
                <Link
                  to="/menu"
                  className="text-neutral-600 hover:text-primary-500 font-medium transition-colors"
                >
                  Menu
                </Link>
                <Link
                  to="/reservations"
                  className="text-neutral-600 hover:text-primary-500 font-medium transition-colors"
                >
                  Réservations
                </Link>
                <Link
                  to="/orders"
                  className="text-neutral-600 hover:text-primary-500 font-medium transition-colors"
                >
                  Commandes
                </Link>
                <Link
                  to="/loyalty"
                  className="text-neutral-600 hover:text-primary-500 font-medium transition-colors"
                >
                  Fidélité
                </Link>

                <div className="flex items-center gap-4 pl-4 border-l border-neutral-200">
                  <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                    <User className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-neutral-900">
                      {user.firstName || user.email}
                    </p>
                    <p className="text-xs text-neutral-500">{user.email}</p>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleLogout}
                    className="text-neutral-400 hover:text-red-500 transition-colors ml-4"
                  >
                    <LogOut className="w-5 h-5" />
                  </motion.button>
                </div>
              </>
            ) : (
              <div className="flex gap-3">
                <Button
                  variant="ghost"
                  onClick={() => navigate('/auth')}
                >
                  Connexion
                </Button>
                <Button
                  variant="primary"
                  onClick={() => navigate('/auth')}
                >
                  Inscription
                </Button>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden bg-white border-b border-neutral-200 shadow-lg"
          >
            <div className="container py-4 flex flex-col gap-3">
              {user ? (
                <>
                  <div className="pb-4 border-b border-neutral-200">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                        <User className="w-5 h-5 text-primary-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-neutral-900">
                          {user.firstName || user.email}
                        </p>
                        <p className="text-xs text-neutral-500">{user.email}</p>
                      </div>
                    </div>
                  </div>

                  <Link
                    to="/menu"
                    className="py-2 text-neutral-600 hover:text-primary-500"
                    onClick={() => setIsOpen(false)}
                  >
                    Menu
                  </Link>
                  <Link
                    to="/reservations"
                    className="py-2 text-neutral-600 hover:text-primary-500"
                    onClick={() => setIsOpen(false)}
                  >
                    Réservations
                  </Link>
                  <Link
                    to="/orders"
                    className="py-2 text-neutral-600 hover:text-primary-500"
                    onClick={() => setIsOpen(false)}
                  >
                    Commandes
                  </Link>
                  <Link
                    to="/loyalty"
                    className="py-2 text-neutral-600 hover:text-primary-500"
                    onClick={() => setIsOpen(false)}
                  >
                    Fidélité
                  </Link>
                  <Link
                    to="/profile"
                    className="py-2 text-neutral-600 hover:text-primary-500 flex items-center gap-2"
                    onClick={() => setIsOpen(false)}
                  >
                    <Settings className="w-4 h-4" />
                    Profil
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="mt-4 w-full py-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    Déconnexion
                  </button>
                </>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    fullWidth
                    onClick={() => {
                      navigate('/auth')
                      setIsOpen(false)
                    }}
                  >
                    Connexion
                  </Button>
                  <Button
                    variant="primary"
                    fullWidth
                    onClick={() => {
                      navigate('/auth')
                      setIsOpen(false)
                    }}
                  >
                    Inscription
                  </Button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
