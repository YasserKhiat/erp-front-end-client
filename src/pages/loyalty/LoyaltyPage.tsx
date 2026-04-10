import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { getLoyaltyAccount, getLoyaltyTransactions } from '@/api/loyaltyService'
import { Card, Skeleton } from '@/components/ui/index'
import { Button } from '@/components/ui/Button'
import { Gift, Zap, TrendingUp, Trophy } from 'lucide-react'
import { useState } from 'react'

export function LoyaltyPage() {
  const [page, setPage] = useState(1)

  const { data: accountData, isLoading: accountLoading } = useQuery({
    queryKey: ['loyalty-account'],
    queryFn: () => getLoyaltyAccount(),
  })

  const { data: transactionsData, isLoading: transactionsLoading } = useQuery({
    queryKey: ['loyalty-transactions', page],
    queryFn: () => getLoyaltyTransactions({ page, limit: 10 }),
  })

  const account = accountData?.data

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

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold mb-2">Programme de Fidélité</h1>
        <p className="text-neutral-600">Accumulez des points et débloquez des récompenses.</p>
      </motion.div>

      {/* Account Stats */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid md:grid-cols-3 gap-6"
      >
        {/* Points Card */}
        <motion.div variants={itemVariants}>
          {accountLoading ? (
            <Skeleton className="h-40 rounded-2xl" />
          ) : (
            <motion.div
              whileHover={{ y: -5 }}
              className="bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl p-8 text-white shadow-lg"
            >
              <div className="flex items-center justify-between mb-4">
                <Gift className="w-10 h-10 opacity-80" />
                <Zap className="w-8 h-8 opacity-60" />
              </div>

              <p className="text-primary-100 text-sm mb-2">Points actuels</p>
              <h2 className="text-5xl font-bold mb-1">{account?.points || 0}</h2>
              <p className="text-primary-100 text-sm">Points de fidélité</p>
            </motion.div>
          )}
        </motion.div>

        {/* Total Spent */}
        <motion.div variants={itemVariants}>
          {accountLoading ? (
            <Skeleton className="h-40 rounded-2xl" />
          ) : (
            <Card className="p-8 hover" hover>
              <div className="flex items-center justify-between mb-4">
                <TrendingUp className="w-10 h-10 text-primary-500" />
              </div>

              <p className="text-neutral-600 text-sm mb-2">Dépensé au total</p>
              <h2 className="text-4xl font-bold text-neutral-900">{account?.totalSpent || 0}€</h2>
              <p className="text-neutral-500 text-sm mt-1">Depuis votre inscription</p>
            </Card>
          )}
        </motion.div>

        {/* Tier */}
        <motion.div variants={itemVariants}>
          {accountLoading ? (
            <Skeleton className="h-40 rounded-2xl" />
          ) : (
            <Card className="p-8 hover" hover>
              <div className="flex items-center justify-between mb-4">
                <Trophy className="w-10 h-10 text-yellow-500" />
              </div>

              <p className="text-neutral-600 text-sm mb-2">Niveau</p>
              <h2 className="text-4xl font-bold text-neutral-900">
                {account?.tier || 'Standard'}
              </h2>
              <p className="text-neutral-500 text-sm mt-1">Client privilégié</p>
            </Card>
          )}
        </motion.div>
      </motion.div>

      {/* Rewards Section */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants} className="space-y-4 mb-6">
          <h2 className="text-2xl font-bold">Récompenses disponibles</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { points: 100, reward: 'Réduction 10€', icon: '🎟️' },
              { points: 250, reward: 'Réduction 30€', icon: '🎁' },
              { points: 500, reward: 'Repas gratuit', icon: '🍽️' },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                variants={itemVariants}
                whileHover={{ y: -5 }}
                className="card p-6 text-center hover"
              >
                <div className="text-4xl mb-3">{item.icon}</div>
                <h3 className="font-bold text-lg mb-1">{item.reward}</h3>
                <p className="text-primary-500 font-bold mb-3">{item.points} points</p>
                <Button
                  variant="primary"
                  size="sm"
                  fullWidth
                  disabled={!account || (account.points < item.points)}
                >
                  Réclamer
                </Button>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>

      {/* Transactions History */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants} className="space-y-4">
          <h2 className="text-2xl font-bold">Historique des transactions</h2>

          <div className="space-y-3">
            {transactionsLoading ? (
              Array(5)
                .fill(0)
                .map((_, i) => (
                  <Skeleton key={i} className="h-20 rounded-lg" />
                ))
            ) : transactionsData?.data && transactionsData.data.length > 0 ? (
              transactionsData.data.map((transaction: any) => (
                <Card key={transaction.id} className="p-4 hover">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">
                        {transaction.type === 'EARNED' && '✅ Points gagnés'}
                        {transaction.type === 'REDEEMED' && '💝 Points échangés'}
                        {transaction.type === 'ADJUSTED' && '⚙️ Ajustement'}
                      </p>
                      <p className="text-sm text-neutral-500">{transaction.reason}</p>
                    </div>

                    <span
                      className={`text-lg font-bold ${
                        transaction.type === 'EARNED'
                          ? 'text-green-600'
                          : 'text-red-600'
                      }`}
                    >
                      {transaction.type === 'EARNED' ? '+' : '-'}
                      {transaction.points}
                    </span>
                  </div>
                </Card>
              ))
            ) : (
              <p className="text-neutral-600 text-center py-8">
                Aucune transaction pour le moment
              </p>
            )}
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}
