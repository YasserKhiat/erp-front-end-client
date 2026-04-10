import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { getPayments } from '@/api/paymentService'
import { Card, Skeleton } from '@/components/ui/index'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/index'
import { CreditCard, Download, ChevronDown } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'

const statusConfig = {
  PENDING: { label: 'En attente', color: 'warning' },
  COMPLETED: { label: 'Complété', color: 'success' },
  FAILED: { label: 'Échoué', color: 'danger' },
  REFUNDED: { label: 'Remboursé', color: 'neutral' },
}

const methodConfig = {
  CARD: '💳 Carte',
  CASH: '💵 Espèces',
  CHECK: '🧾 Chèque',
  TRANSFER: '🏦 Virement',
}

export function PaymentsPage() {
  const [page, setPage] = useState(1)
  const [expandedPayment, setExpandedPayment] = useState<string | null>(null)

  const { data: paymentsData, isLoading } = useQuery({
    queryKey: ['payments', page],
    queryFn: () => getPayments({ page, limit: 10 }),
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

  const totalPages = paymentsData?.meta
    ? Math.ceil(paymentsData.meta.total / 10)
    : 1

  const totalAmount = paymentsData?.data?.reduce(
    (sum: number, payment: any) => sum + payment.amount,
    0
  ) || 0

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold mb-2">Historique des paiements</h1>
        <p className="text-neutral-600">Consultez tous vos paiements.</p>
      </motion.div>

      {/* Summary Cards */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid md:grid-cols-3 gap-6"
      >
        {/* Total Paid */}
        <motion.div variants={itemVariants}>
          {isLoading ? (
            <Skeleton className="h-32 rounded-2xl" />
          ) : (
            <Card className="p-8 hover" hover>
              <p className="text-neutral-600 text-sm mb-2">Total payé</p>
              <h2 className="text-4xl font-bold text-primary-500 mb-1">
                {totalAmount}€
              </h2>
              <p className="text-neutral-500 text-xs">
                {paymentsData?.meta?.total || 0} transaction(s)
              </p>
            </Card>
          )}
        </motion.div>

        {/* Completed */}
        <motion.div variants={itemVariants}>
          {isLoading ? (
            <Skeleton className="h-32 rounded-2xl" />
          ) : (
            <Card className="p-8 hover" hover>
              <p className="text-neutral-600 text-sm mb-2">Complétés</p>
              <h2 className="text-4xl font-bold text-green-600 mb-1">
                {paymentsData?.data?.filter((p: any) => p.status === 'COMPLETED')
                  .length || 0}
              </h2>
              <p className="text-neutral-500 text-xs">Paiements réussis</p>
            </Card>
          )}
        </motion.div>

        {/* Pending */}
        <motion.div variants={itemVariants}>
          {isLoading ? (
            <Skeleton className="h-32 rounded-2xl" />
          ) : (
            <Card className="p-8 hover" hover>
              <p className="text-neutral-600 text-sm mb-2">En attente</p>
              <h2 className="text-4xl font-bold text-yellow-600 mb-1">
                {paymentsData?.data?.filter((p: any) => p.status === 'PENDING')
                  .length || 0}
              </h2>
              <p className="text-neutral-500 text-xs">À confirmer</p>
            </Card>
          )}
        </motion.div>
      </motion.div>

      {/* Payments Table */}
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
                  <Skeleton className="h-20 rounded-xl" />
                </motion.div>
              ))
          ) : paymentsData?.data && paymentsData.data.length > 0 ? (
            paymentsData.data.map((payment: any) => {
              const statusInfo = statusConfig[payment.status as keyof typeof statusConfig]
              const methodLabel =
                methodConfig[payment.method as keyof typeof methodConfig]

              return (
                <motion.div
                  key={payment.id}
                  variants={itemVariants}
                  layout
                >
                  <Card
                    className="cursor-pointer hover transition-all"
                    hover
                    onClick={() =>
                      setExpandedPayment(
                        expandedPayment === payment.id ? null : payment.id
                      )
                    }
                  >
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-4 flex-1">
                          <div className="w-12 h-12 rounded-lg bg-primary-100 flex items-center justify-center">
                            <CreditCard className="w-6 h-6 text-primary-600" />
                          </div>

                          <div className="flex-1">
                            <h3 className="font-bold">
                              Paiement #{payment.id.slice(0, 8).toUpperCase()}
                            </h3>
                            <p className="text-sm text-neutral-500">
                              {format(parseISO(payment.createdAt), 'PPp', {
                                locale: fr,
                              })}
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-2xl font-bold text-primary-500">
                            {payment.amount}€
                          </p>
                          <Badge variant={statusInfo.color as any} className="mt-2">
                            {statusInfo.label}
                          </Badge>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-neutral-200">
                        <div className="flex gap-6 text-sm">
                          <div>
                            <p className="text-neutral-500">Méthode</p>
                            <p className="font-medium">{methodLabel}</p>
                          </div>
                          <div>
                            <p className="text-neutral-500">Référence</p>
                            <p className="font-medium">
                              {payment.transactionRef?.slice(0, 8) || 'N/A'}
                            </p>
                          </div>
                        </div>

                        <motion.div
                          animate={{
                            rotate: expandedPayment === payment.id ? 180 : 0,
                          }}
                          transition={{ duration: 0.2 }}
                        >
                          <ChevronDown className="w-5 h-5 text-neutral-400" />
                        </motion.div>
                      </div>

                      {/* Expanded Details */}
                      <AnimatePresence>
                        {expandedPayment === payment.id && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="mt-6 pt-6 border-t border-neutral-200 space-y-4"
                          >
                            <div className="grid md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm text-neutral-600 mb-1">
                                  ID de commande
                                </p>
                                <p className="font-medium">
                                  {payment.orderId.slice(0, 8)}
                                </p>
                              </div>
                              <div>
                                <p className="text-sm text-neutral-600 mb-1">
                                  Référence de transaction
                                </p>
                                <p className="font-medium">
                                  {payment.transactionRef || 'N/A'}
                                </p>
                              </div>
                            </div>

                            <div className="flex gap-3 pt-4">
                              <Button variant="ghost" size="sm" fullWidth>
                                Détails
                              </Button>
                              <Button
                                variant="secondary"
                                size="sm"
                                fullWidth
                                className="flex items-center justify-center gap-2"
                              >
                                <Download className="w-4 h-4" />
                                Reçu
                              </Button>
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
              <CreditCard className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
              <p className="text-neutral-600 text-lg">Aucun paiement enregistré</p>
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
