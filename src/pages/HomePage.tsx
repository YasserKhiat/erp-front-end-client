import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/Button'
import { useQuery } from '@tanstack/react-query'
import { getMenuItems } from '@/api/menuService'
import { Clock, Users, Star, ChefHat } from 'lucide-react'
import { Skeleton, Card } from '@/components/ui/index'

export function HomePage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [hoveredItem, setHoveredItem] = useState<string | null>(null)

  const { data: menuData, isLoading: menuLoading } = useQuery({
    queryKey: ['menu-items', { limit: 6 }],
    queryFn: () => getMenuItems({ limit: 6, availableOnly: true }),
    enabled: isAuthenticated,
  })

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: 'easeOut' },
    },
  }

  return (
    <div className="space-y-16 py-12">
      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-primary-500 to-primary-600"
      >
        <div className="relative px-8 py-16 md:px-16 md:py-24 text-center">
          <ChefHat className="w-16 h-16 md:w-20 md:h-20 text-white mx-auto mb-4" />

          <h1 className="text-3xl md:text-5xl font-bold text-white mb-3">
            Bienvenue à RestaurantERP
          </h1>
          <p className="text-base md:text-lg text-white/95 mb-8 max-w-2xl mx-auto">
            Découvrez une expérience culinaire exceptionnelle. Commandez, réservez, et profitez
            de nos services premium.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {!isAuthenticated ? (
              <>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => navigate('/auth?mode=login')}
                >
                  Connexion
                </Button>
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={() => navigate('/auth?mode=register')}
                  className="text-white hover:bg-white/20 border border-white"
                >
                  Créer un compte
                </Button>
              </>
            ) : (
              <Button
                variant="secondary"
                size="lg"
                onClick={() => navigate('/menu')}
              >
                Découvrir le menu
              </Button>
            )}
          </div>
        </div>
      </motion.section>

      {/* Features */}
      <motion.section
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="grid md:grid-cols-3 gap-6"
      >
        {[
          { icon: Clock, title: 'Rapide', desc: 'Commandes livrées en 30 min' },
          { icon: Users, title: 'Réservations', desc: 'Réservez votre table facilement' },
          { icon: Star, title: 'Qualité', desc: 'Les meilleurs plats de la région' },
        ].map((feature, idx) => (
          <motion.div
            key={idx}
            variants={itemVariants}
            className="card p-8 text-center hover"
          >
            <feature.icon className="w-12 h-12 text-primary-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
            <p className="text-neutral-600">{feature.desc}</p>
          </motion.div>
        ))}
      </motion.section>

      {/* Featured Items */}
      {isAuthenticated && menuData?.data && menuData.data.length > 0 && (
        <motion.section
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">Plats en vedette</h2>
            <Button
              variant="ghost"
              onClick={() => navigate('/menu')}
            >
              Voir tous →
            </Button>
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-6"
          >
            {(menuLoading ? Array(6).fill(0) : menuData.data).map((item: any, idx: number) =>
              menuLoading ? (
                <Skeleton key={idx} className="h-64 rounded-2xl" />
              ) : (
                <motion.div
                  key={item.id}
                  variants={itemVariants}
                  onHoverStart={() => setHoveredItem(item.id)}
                  onHoverEnd={() => setHoveredItem(null)}
                >
                  <Card className="h-full overflow-hidden" onClick={() => navigate('/menu')} hover>
                    <div className="relative h-40 bg-neutral-100 overflow-hidden">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <ChefHat className="w-12 h-12 text-neutral-300" />
                      </div>
                    )}
                    {hoveredItem === item.id && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="absolute inset-0 bg-black/40 flex items-center justify-center"
                      >
                        <Star className="w-8 h-8 text-yellow-400" />
                      </motion.div>
                    )}
                  </div>

                  <Card className="p-4">
                    <h3 className="font-bold text-lg line-clamp-2">{item.name}</h3>
                    <p className="text-sm text-neutral-500 line-clamp-1 mb-3">
                      {item.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-primary-500">
                        {item.price}€
                      </span>
                      {item.available ? (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                          Disponible
                        </span>
                      ) : (
                        <span className="text-xs bg-neutral-100 text-neutral-700 px-2 py-1 rounded">
                          Indisponible
                        </span>
                      )}
                    </div>
                  </Card>
                </Card>
                </motion.div>
              )
            )}
          </motion.div>
        </motion.section>
      )}

      {/* CTA Section */}
      {isAuthenticated && (
        <motion.section
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="bg-neutral-50 rounded-3xl p-12 text-center"
        >
          <h2 className="text-3xl font-bold mb-4">Prêt à commander?</h2>
          <p className="text-neutral-600 mb-8 max-w-2xl mx-auto">
            Accédez à notre menu complet et passez votre commande en quelques clics.
          </p>
          <Button
            variant="primary"
            size="lg"
            onClick={() => navigate('/menu')}
          >
            Accéder au menu
          </Button>
        </motion.section>
      )}
    </div>
  )
}
