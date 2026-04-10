import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery, useMutation } from '@tanstack/react-query'
import { getMenuItems, getCategories } from '@/api/menuService'
import { getMyReviews, createReview } from '@/api/reviewService'
import { Card, Skeleton, Badge } from '@/components/ui/index'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Star, Plus } from 'lucide-react'
import { useToastStore } from '@/store/toastStore'

export function ReviewsPage() {
  const [page, setPage] = useState(1)
  const [showNewForm, setShowNewForm] = useState(false)
  const [selectedRating, setSelectedRating] = useState(5)
  const addToast = useToastStore((state) => state.addToast)

  const [formData, setFormData] = useState({
    menuItemId: '',
    rating: 5,
    comment: '',
  })

  const { data: reviewsData, isLoading: reviewsLoading, refetch } = useQuery({
    queryKey: ['my-reviews', page],
    queryFn: () => getMyReviews({ page, limit: 8 }),
  })

  const { data: menuData } = useQuery({
    queryKey: ['menu-items-all'],
    queryFn: () => getMenuItems({ limit: 100 }),
  })

  const createMutation = useMutation({
    mutationFn: () =>
      createReview({
        menuItemId: formData.menuItemId,
        rating: formData.rating,
        comment: formData.comment,
      }),
    onSuccess: () => {
      addToast('Avis publié avec succès!', 'success')
      setFormData({ menuItemId: '', rating: 5, comment: '' })
      setShowNewForm(false)
      refetch()
    },
    onError: (error: any) => {
      addToast(error.response?.data?.message || 'Erreur lors de la publication', 'error')
    },
  })

  const handleCreateReview = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.menuItemId) {
      addToast('Veuillez sélectionner un plat', 'warning')
      return
    }
    await createMutation.mutateAsync()
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4 },
    },
  }

  const totalPages = reviewsData?.meta ? Math.ceil(reviewsData.meta.total / 8) : 1

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-4xl font-bold mb-2">Mes Avis</h1>
          <p className="text-neutral-600">Donnez votre avis sur nos plats.</p>
        </div>

        <Button
          variant="primary"
          size="lg"
          onClick={() => setShowNewForm(!showNewForm)}
          className="flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Avis
        </Button>
      </motion.div>

      {/* New Review Form */}
      <AnimatePresence>
        {showNewForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="p-8 bg-neutral-50 border-primary-200">
              <h2 className="text-2xl font-bold mb-6">Ajouter un avis</h2>

              <form onSubmit={handleCreateReview} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Plat
                  </label>
                  <select
                    value={formData.menuItemId}
                    onChange={(e) =>
                      setFormData({ ...formData, menuItemId: e.target.value })
                    }
                    className="input-field w-full"
                  >
                    <option value="">Sélectionner un plat</option>
                    {menuData?.data?.map((item: any) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-3">
                    Note
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <motion.button
                        key={rating}
                        type="button"
                        whileHover={{ scale: 1.2 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => {
                          setSelectedRating(rating)
                          setFormData({ ...formData, rating })
                        }}
                        className={`transition-all ${
                          selectedRating >= rating
                            ? 'text-yellow-400'
                            : 'text-neutral-300'
                        }`}
                      >
                        <Star className="w-8 h-8 fill-current" />
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Commentaire
                  </label>
                  <textarea
                    placeholder="Partagez votre expérience..."
                    value={formData.comment}
                    onChange={(e) =>
                      setFormData({ ...formData, comment: e.target.value })
                    }
                    className="input-field w-full h-24"
                  />
                </div>

                <div className="flex gap-3">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    isLoading={createMutation.isPending}
                    fullWidth
                  >
                    Publier l'avis
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="lg"
                    onClick={() => setShowNewForm(false)}
                    fullWidth
                  >
                    Annuler
                  </Button>
                </div>
              </form>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reviews List */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-4"
      >
        <AnimatePresence>
          {reviewsLoading ? (
            Array(4)
              .fill(0)
              .map((_, i) => (
                <motion.div key={`skeleton-${i}`} variants={itemVariants}>
                  <Skeleton className="h-32 rounded-xl" />
                </motion.div>
              ))
          ) : reviewsData?.data && reviewsData.data.length > 0 ? (
            reviewsData.data.map((review: any) => (
              <motion.div key={review.id} variants={itemVariants}>
                <Card className="p-6 hover" hover>
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-bold text-lg">Plat ID: {review.menuItemId.slice(0, 8)}</h3>
                    <div className="flex gap-1">
                      {Array(5)
                        .fill(0)
                        .map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating
                                ? 'text-yellow-400 fill-yellow-400'
                                : 'text-neutral-300'
                            }`}
                          />
                        ))}
                    </div>
                  </div>

                  <p className="text-neutral-600 mb-3">{review.comment}</p>

                  <p className="text-xs text-neutral-500">
                    {new Date(review.createdAt).toLocaleDateString('fr-FR')}
                  </p>
                </Card>
              </motion.div>
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-12 text-center"
            >
              <Star className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
              <p className="text-neutral-600 text-lg mb-4">Pas d'avis pour le moment</p>
              <Button
                variant="primary"
                onClick={() => setShowNewForm(true)}
              >
                Ajouter un avis
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
