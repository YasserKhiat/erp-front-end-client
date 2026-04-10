import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery, useMutation } from '@tanstack/react-query'
import { getReservations, createReservation } from '@/api/reservationService'
import { Card, Skeleton, Badge } from '@/components/ui/index'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Calendar, Users, Clock, MapPin, Plus, ChevronDown } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { useToastStore } from '@/store/toastStore'

const statusConfig = {
  PENDING: { label: 'En attente', color: 'warning' },
  CONFIRMED: { label: 'Confirmée', color: 'success' },
  COMPLETED: { label: 'Terminée', color: 'neutral' },
  CANCELLED: { label: 'Annulée', color: 'danger' },
}

export function ReservationsPage() {
  const [page, setPage] = useState(1)
  const [expandedReservation, setExpandedReservation] = useState<string | null>(null)
  const [showNewForm, setShowNewForm] = useState(false)
  const addToast = useToastStore((state) => state.addToast)

  const [formData, setFormData] = useState({
    guestCount: '',
    startAt: '',
    endAt: '',
    tableId: '',
    notes: '',
  })

  const { data: reservationsData, isLoading, refetch } = useQuery({
    queryKey: ['reservations', page],
    queryFn: () => getReservations({ page, limit: 8 }),
  })

  const createMutation = useMutation({
    mutationFn: () =>
      createReservation({
        guestCount: parseInt(formData.guestCount),
        startAt: formData.startAt,
        endAt: formData.endAt,
        tableId: formData.tableId,
        notes: formData.notes,
      }),
    onSuccess: () => {
      addToast('Réservation créée avec succès!', 'success')
      setFormData({ guestCount: '', startAt: '', endAt: '', tableId: '', notes: '' })
      setShowNewForm(false)
      refetch()
    },
    onError: (error: any) => {
      addToast(
        error.response?.data?.message || 'Erreur lors de la création de la réservation',
        'error'
      )
    },
  })

  const handleCreateReservation = async (e: React.FormEvent) => {
    e.preventDefault()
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

  const totalPages = reservationsData?.meta ? Math.ceil(reservationsData.meta.total / 8) : 1

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-4xl font-bold mb-2">Mes Réservations</h1>
          <p className="text-neutral-600">Gérez vos réservations de table.</p>
        </div>

        <Button
          variant="primary"
          size="lg"
          onClick={() => setShowNewForm(!showNewForm)}
          className="flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Nouvelle réservation
        </Button>
      </motion.div>

      {/* New Reservation Form */}
      <AnimatePresence>
        {showNewForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="p-8 bg-neutral-50 border-primary-200">
              <h2 className="text-2xl font-bold mb-6">Créer une réservation</h2>

              <form onSubmit={handleCreateReservation} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <Input
                    label="Nombre de convives"
                    type="number"
                    min="1"
                    max="20"
                    placeholder="4"
                    value={formData.guestCount}
                    onChange={(e) =>
                      setFormData({ ...formData, guestCount: e.target.value })
                    }
                    icon={<Users className="w-4 h-4" />}
                  />

                  <Input
                    label="Numéro de table"
                    placeholder="Table 5"
                    value={formData.tableId}
                    onChange={(e) =>
                      setFormData({ ...formData, tableId: e.target.value })
                    }
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <Input
                    label="Date et heure de début"
                    type="datetime-local"
                    value={formData.startAt}
                    onChange={(e) =>
                      setFormData({ ...formData, startAt: e.target.value })
                    }
                    icon={<Calendar className="w-4 h-4" />}
                  />

                  <Input
                    label="Date et heure de fin"
                    type="datetime-local"
                    value={formData.endAt}
                    onChange={(e) => setFormData({ ...formData, endAt: e.target.value })}
                    icon={<Clock className="w-4 h-4" />}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Notes
                  </label>
                  <textarea
                    placeholder="Remarques particulières..."
                    value={formData.notes}
                    onChange={(e) =>
                      setFormData({ ...formData, notes: e.target.value })
                    }
                    className="input-field w-full"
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
                    Réserver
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

      {/* Reservations List */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-4"
      >
        <AnimatePresence>
          {isLoading ? (
            Array(4)
              .fill(0)
              .map((_, i) => (
                <motion.div key={`skeleton-${i}`} variants={itemVariants}>
                  <Skeleton className="h-28 rounded-xl" />
                </motion.div>
              ))
          ) : reservationsData?.data && reservationsData.data.length > 0 ? (
            reservationsData.data.map((reservation: any) => {
              const statusInfo =
                statusConfig[reservation.status as keyof typeof statusConfig]

              return (
                <motion.div
                  key={reservation.id}
                  variants={itemVariants}
                  layout
                >
                  <Card
                    className="cursor-pointer hover transition-all"
                    hover
                    onClick={() =>
                      setExpandedReservation(
                        expandedReservation === reservation.id ? null : reservation.id
                      )
                    }
                  >
                    <div className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <Calendar className="w-5 h-5 text-primary-500" />
                            <h3 className="font-bold text-lg">
                              {format(parseISO(reservation.startAt), 'EEEE d MMMM', {
                                locale: fr,
                              })}
                            </h3>
                          </div>

                          <div className="grid grid-cols-3 gap-4 text-sm">
                            <div>
                              <p className="text-neutral-500">Heure</p>
                              <p className="font-medium">
                                {format(parseISO(reservation.startAt), 'HH:mm', {
                                  locale: fr,
                                })}
                              </p>
                            </div>
                            <div>
                              <p className="text-neutral-500">Convives</p>
                              <p className="font-medium flex items-center gap-1">
                                <Users className="w-4 h-4" />
                                {reservation.guestCount}
                              </p>
                            </div>
                            <div>
                              <p className="text-neutral-500">Table</p>
                              <p className="font-medium flex items-center gap-1">
                                <MapPin className="w-4 h-4" />
                                #{reservation.tableId.slice(0, 4)}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-3">
                          <Badge variant={statusInfo.color as any}>
                            {statusInfo.label}
                          </Badge>
                          <motion.div
                            animate={{
                              rotate: expandedReservation === reservation.id ? 180 : 0,
                            }}
                            transition={{ duration: 0.2 }}
                          >
                            <ChevronDown className="w-5 h-5 text-neutral-400" />
                          </motion.div>
                        </div>
                      </div>

                      {/* Expanded Details */}
                      <AnimatePresence>
                        {expandedReservation === reservation.id && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="mt-6 pt-6 border-t border-neutral-200 space-y-4"
                          >
                            {reservation.notes && (
                              <div>
                                <h4 className="font-semibold mb-1 text-sm">Notes</h4>
                                <p className="text-sm text-neutral-600">
                                  {reservation.notes}
                                </p>
                              </div>
                            )}

                            <div className="flex gap-3">
                              <Button variant="ghost" size="sm" fullWidth>
                                Modifier
                              </Button>
                              {reservation.status === 'CONFIRMED' && (
                                <Button variant="secondary" size="sm" fullWidth>
                                  Annuler
                                </Button>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </Card>
                </motion.div>
              )
            })
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-12 text-center"
            >
              <Calendar className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
              <p className="text-neutral-600 text-lg mb-4">Aucune réservation</p>
              <Button
                variant="primary"
                onClick={() => setShowNewForm(true)}
              >
                Créer une réservation
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-center gap-2 pt-8 border-t border-neutral-200"
        >
          <Button
            variant="ghost"
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
          >
            Précédent
          </Button>

          <div className="flex gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .slice(Math.max(0, page - 2), Math.min(totalPages, page + 1))
              .map((p) => (
                <motion.button
                  key={p}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setPage(p)}
                  className={`w-10 h-10 rounded-lg font-medium transition-all ${
                    page === p
                      ? 'bg-primary-500 text-white'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {p}
                </motion.button>
              ))}
          </div>

          <Button
            variant="ghost"
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
          >
            Suivant
          </Button>
        </motion.div>
      )}
    </div>
  )
}
