import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { getOrders } from '@/api/orderService'
import { Card, Skeleton, Badge } from '@/components/ui/index'
import { Button } from '@/components/ui/Button'
import { ShoppingBag, Clock, CheckCircle, AlertCircle, ChevronDown } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'

const statusConfig = {
  PENDING: { icon: Clock, label: 'En attente', color: 'warning' },
  CONFIRMED: { icon: CheckCircle, label: 'Confirmé', color: 'info' },
  PREPARING: { icon: Clock, label: 'Préparation', color: 'warning' },
  READY: { icon: CheckCircle, label: 'Prêt', color: 'success' },
  PICKED_UP: { icon: CheckCircle, label: 'Récupéré', color: 'success' },
  DELIVERED: { icon: CheckCircle, label: 'Livré', color: 'success' },
  CANCELLED: { icon: AlertCircle, label: 'Annulé', color: 'danger' },
}

export function OrdersPage() {
  const [page, setPage] = useState(1)
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null)

  const { data: ordersData, isLoading } = useQuery({
    queryKey: ['orders', page],
    queryFn: () => getOrders({ page, limit: 10 }),
  })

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

  const totalPages = ordersData?.meta ? Math.ceil(ordersData.meta.total / 10) : 1

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold mb-2">Mes Commandes</h1>
        <p className="text-neutral-600">
          Suivez l'état de vos commandes en temps réel.
        </p>
      </motion.div>

      {/* Orders List */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-4"
      >
        <AnimatePresence>
          {isLoading ? (
            Array(5)
              .fill(0)
              .map((_, i) => (
                <motion.div key={`skeleton-${i}`} variants={itemVariants}>
                  <Skeleton className="h-24 rounded-xl" />
                </motion.div>
              ))
          ) : ordersData?.data && ordersData.data.length > 0 ? (
            ordersData.data.map((order: any) => {
              const statusInfo = statusConfig[order.status as keyof typeof statusConfig]
              const StatusIcon = statusInfo.icon

              return (
                <motion.div
                  key={order.id}
                  variants={itemVariants}
                  layout
                >
                  <Card
                    className="cursor-pointer hover transition-all"
                    hover
                    onClick={() =>
                      setExpandedOrder(expandedOrder === order.id ? null : order.id)
                    }
                  >
                    <div className="p-6">
                      {/* Top Row */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <ShoppingBag className="w-5 h-5 text-primary-500" />
                            <h3 className="font-bold text-lg">
                              Commande #{order.id.slice(0, 8).toUpperCase()}
                            </h3>
                          </div>
                          <p className="text-sm text-neutral-500">
                            {format(parseISO(order.createdAt), 'PPp', { locale: fr })}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-2xl font-bold text-primary-500">
                            {order.totalAmount}€
                          </p>
                          <Badge variant={statusInfo.color as any} className="mt-2">
                            <StatusIcon className="w-3 h-3 mr-1 inline" />
                            {statusInfo.label}
                          </Badge>
                        </div>
                      </div>

                      {/* Bottom Row */}
                      <div className="flex items-center justify-between pt-4 border-t border-neutral-200">
                        <div className="flex gap-6 text-sm">
                          <div>
                            <p className="text-neutral-500">Type</p>
                            <p className="font-medium">
                              {order.orderType === 'DINE_IN' && 'Sur place'}
                              {order.orderType === 'TAKEAWAY' && 'À emporter'}
                              {order.orderType === 'DELIVERY' && 'Livraison'}
                            </p>
                          </div>
                          <div>
                            <p className="text-neutral-500">Articles</p>
                            <p className="font-medium">{order.items.length} article(s)</p>
                          </div>
                        </div>

                        <motion.div
                          animate={{ rotate: expandedOrder === order.id ? 180 : 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <ChevronDown className="w-5 h-5 text-neutral-400" />
                        </motion.div>
                      </div>

                      {/* Expanded Details */}
                      <AnimatePresence>
                        {expandedOrder === order.id && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="mt-6 pt-6 border-t border-neutral-200 space-y-4"
                          >
                            <div>
                              <h4 className="font-semibold mb-3">Articles</h4>
                              <div className="space-y-2">
                                {order.items.map((item: any, idx: number) => (
                                  <div
                                    key={idx}
                                    className="flex items-center justify-between text-sm"
                                  >
                                    <span className="text-neutral-600">
                                      x{item.quantity} Articles
                                    </span>
                                    <span className="font-medium">{item.price}€</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {order.notes && (
                              <div>
                                <h4 className="font-semibold mb-1 text-sm">Notes</h4>
                                <p className="text-sm text-neutral-600">{order.notes}</p>
                              </div>
                            )}

                            <div className="flex gap-3 pt-4">
                              <Button variant="ghost" size="sm" fullWidth>
                                Détails
                              </Button>
                              {order.status !== 'CANCELLED' &&
                                order.status !== 'DELIVERED' && (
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
              <ShoppingBag className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
              <p className="text-neutral-600 text-lg mb-4">Aucune commande</p>
              <Button
                variant="primary"
                onClick={() => window.location.href = '/menu'}
              >
                Passer une commande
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
