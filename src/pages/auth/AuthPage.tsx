import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/store/authStore'
import { useToastStore } from '@/store/toastStore'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { login, register } from '@/api/authService'
import { Mail, Lock, User, ChefHat } from 'lucide-react'

export function AuthPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const mode = searchParams.get('mode') || 'login'

  const { setUser, setToken, isAuthenticated } = useAuthStore()
  const addToast = useToastStore((state) => state.addToast)

  const [isLogin, setIsLogin] = useState(mode === 'login')
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/')
    }
  }, [isAuthenticated, navigate])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      newErrors.email = 'Email invalide'
    }

    if (formData.password.length < 8) {
      newErrors.password = 'Le mot de passe doit contenir au moins 8 caractères'
    }

    if (!isLogin) {
      if (!formData.firstName.trim()) {
        newErrors.firstName = 'Le prénom est requis'
      }
      if (!formData.lastName.trim()) {
        newErrors.lastName = 'Le nom est requis'
      }
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Les mots de passe ne correspondent pas'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsLoading(true)

    try {
      if (isLogin) {
        const response = await login({
          email: formData.email,
          password: formData.password,
        })

        if ('data' in response && response.success) {
          setToken(response.data.accessToken)
          setUser(response.data.user)
          addToast(
            `Bienvenue ${response.data.user.fullName || response.data.user.email}!`,
            'success'
          )
          navigate('/')
        } else {
          addToast(response.message || 'Erreur de connexion', 'error')
        }
      } else {
        const response = await register({
          email: formData.email,
          password: formData.password,
          firstName: formData.firstName,
          lastName: formData.lastName,
        })

        if ('data' in response && response.success) {
          setToken(response.data.accessToken)
          setUser(response.data.user)
          addToast('Inscription réussie!', 'success')
          navigate('/')
        } else {
          addToast(response.message || 'Erreur d\'inscription', 'error')
        }
      }
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : 'Erreur inconnue'
      console.error('Auth error:', errorMsg)
      
      if (errorMsg.includes('Network Error')) {
        addToast('Erreur réseau - Le serveur n\'est pas accessible. Vérifiez que le backend fonctionne sur http://localhost:3000', 'error')
      } else if (errorMsg.includes('CORS')) {
        addToast('Erreur CORS - Configuration du serveur incorrecte', 'error')
      } else {
        addToast('Une erreur est survenue. Veuillez réessayer.', 'error')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }))
    }
  }

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-neutral-50 flex items-center justify-center px-4 py-8">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md"
      >
        {/* Logo */}
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="flex justify-center mb-8"
        >
          <div className="flex items-center gap-3 bg-white rounded-2xl px-6 py-4 shadow-lg">
            <ChefHat className="w-8 h-8 text-primary-500" />
            <span className="text-2xl font-bold bg-gradient-to-r from-primary-500 to-primary-600 bg-clip-text text-transparent">
              RestaurantERP
            </span>
          </div>
        </motion.div>

        {/* Card */}
        <motion.div
          className="bg-white rounded-2xl shadow-lg p-8 border border-neutral-200"
          whileHover={{ boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}
          transition={{ duration: 0.3 }}
        >
          {/* Tabs */}
          <div className="flex gap-2 mb-8 bg-neutral-100 p-1 rounded-lg">
            <button
              onClick={() => {
                setIsLogin(true)
                setErrors({})
              }}
              className={`flex-1 py-2 rounded-md font-medium transition-all ${
                isLogin
                  ? 'bg-white text-primary-500 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Connexion
            </button>
            <button
              onClick={() => {
                setIsLogin(false)
                setErrors({})
              }}
              className={`flex-1 py-2 rounded-md font-medium transition-all ${
                !isLogin
                  ? 'bg-white text-primary-500 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Inscription
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <Input
                  label="Prénom"
                  placeholder="Jean"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  error={errors.firstName}
                  icon={<User className="w-4 h-4" />}
                />
                <Input
                  label="Nom"
                  placeholder="Dupont"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  error={errors.lastName}
                  icon={<User className="w-4 h-4" />}
                />
              </>
            )}

            <Input
              label="Email"
              type="email"
              placeholder="vous@example.com"
              name="email"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              icon={<Mail className="w-4 h-4" />}
            />

            <Input
              label="Mot de passe"
              type="password"
              placeholder="••••••••"
              name="password"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
              icon={<Lock className="w-4 h-4" />}
            />

            {!isLogin && (
              <Input
                label="Confirmer le mot de passe"
                type="password"
                placeholder="••••••••"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                error={errors.confirmPassword}
                icon={<Lock className="w-4 h-4" />}
              />
            )}

            <Button
              type="submit"
              variant="primary"
              fullWidth
              size="lg"
              isLoading={isLoading}
              disabled={isLoading}
            >
              {isLogin ? 'Se connecter' : 'Créer un compte'}
            </Button>
          </form>

          {/* Demo Accounts Info */}
          {isLogin && (
            <div className="mt-8 p-4 bg-neutral-50 rounded-lg border border-neutral-200">
              <p className="text-xs font-semibold text-neutral-600 mb-2">
                📝 Comptes de démonstration disponibles:
              </p>
              <ul className="text-xs text-neutral-600 space-y-1">
                <li>
                  <strong>Client:</strong> client@restaurant.local / Client123!
                </li>
                <li>
                  <strong>Manager:</strong> manager@restaurant.local / Manager123!
                </li>
              </ul>
            </div>
          )}
        </motion.div>

        {/* Footer */}
        <p className="text-center text-neutral-600 mt-6 text-sm">
          {isLogin ? "N'avez-vous pas de compte? " : 'Vous avez déjà un compte? '}
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-primary-500 font-semibold hover:underline"
          >
            {isLogin ? 'Créer un' : 'Se connecter'}
          </button>
        </p>
      </motion.div>
    </div>
  )
}
