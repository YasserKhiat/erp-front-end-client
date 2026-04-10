import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { getMenuItems, getCategories } from '@/api/menuService'
import { Card, Skeleton } from '@/components/ui/index'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ChefHat, Search, Filter, Star, ShoppingCart } from 'lucide-react'
import { useToastStore } from '@/store/toastStore'

export function MenuPage() {
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(12)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [hoveredItem, setHoveredItem] = useState<string | null>(null)
  const addToast = useToastStore((state) => state.addToast)

  const { data: menuData, isLoading: menuLoading } = useQuery({
    queryKey: ['menu-items', { page, limit, categoryId: selectedCategory, search: searchQuery }],
    queryFn: () =>
      getMenuItems({
        page,
        limit,
        categoryId: selectedCategory || undefined,
        search: searchQuery || undefined,
        availableOnly: false,
      }),
  })

  const { data: categoriesData, isLoading: categoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => getCategories(),
  })

  const handleAddToCart = (item: any) => {
    addToast(`${item.name} ajouté au panier`, 'success')
  }

  const handleCategoryChange = (categoryId: string | null) => {
    setSelectedCategory(categoryId)
    setPage(1)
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

  const totalPages = menuData?.meta ? Math.ceil(menuData.meta.total / limit) : 1

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        <div>
          <h1 className="text-4xl font-bold mb-2">Notre Menu</h1>
          <p className="text-neutral-600">
            Découvrez nos délicieux plats préparés avec soin par nos chefs.
          </p>
        </div>

        {/* Filters */}
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Rechercher un plat..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setPage(1)
                }}
                icon={<Search className="w-4 h-4" />}
              />
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-4 py-2 rounded-lg border border-neutral-200 hover:bg-neutral-50 transition-colors flex items-center gap-2 text-neutral-600"
            >
              <Filter className="w-4 h-4" />
              Filtres
            </motion.button>
          </div>

          {/* Categories */}
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleCategoryChange(null)}
              className={`whitespace-nowrap px-4 py-2 rounded-lg font-medium transition-all flex-shrink-0 ${
                selectedCategory === null
                  ? 'bg-primary-500 text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              Tous
            </motion.button>

            {categoriesLoading ? (
              Array(5)
                .fill(0)
                .map((_, i) => <Skeleton key={i} className="w-24 h-10 rounded-lg" />)
            ) : (
              categoriesData?.data?.map((cat: any) => (
                <motion.button
                  key={cat.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`whitespace-nowrap px-4 py-2 rounded-lg font-medium transition-all flex-shrink-0 ${
                    selectedCategory === cat.id
                      ? 'bg-primary-500 text-white'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {cat.name}
                </motion.button>
              ))
            )}
          </div>
        </div>
      </motion.div>

      {/* Items Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <AnimatePresence>
          {menuLoading ? (
            Array(limit)
              .fill(0)
              .map((_, i) => (
                <motion.div key={`skeleton-${i}`} variants={itemVariants}>
                  <Skeleton className="h-80 rounded-2xl" />
                </motion.div>
              ))
          ) : menuData?.data && menuData.data.length > 0 ? (
            menuData.data.map((item: any) => (
              <motion.div
                key={item.id}
                variants={itemVariants}
                layout
                onHoverStart={() => setHoveredItem(item.id)}
                onHoverEnd={() => setHoveredItem(null)}
              >
                <Card className="h-full flex flex-col overflow-hidden hover" hover>
                  <div className="relative h-48 bg-neutral-100 overflow-hidden">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <ChefHat className="w-16 h-16 text-neutral-300" />
                      </div>
                    )}

                    {hoveredItem === item.id && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-4"
                      >
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                          <span className="text-white text-sm font-medium">4.5</span>
                        </div>
                      </motion.div>
                    )}

                    {!item.available && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <span className="text-white font-bold">Indisponible</span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 p-4 flex flex-col">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="font-bold text-lg line-clamp-2">{item.name}</h3>
                        {item.category && (
                          <p className="text-xs text-neutral-500 mt-1">{item.category.name}</p>
                        )}
                      </div>
                    </div>

                    <p className="text-sm text-neutral-600 line-clamp-2 mb-4 flex-1">
                      {item.description || 'Plat délicieux préparé avec soin'}
                    </p>

                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-neutral-200">
                      <span className="text-2xl font-bold text-primary-500">{item.price}€</span>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        disabled={!item.available}
                        onClick={() => handleAddToCart(item)}
                        className="p-2 rounded-lg bg-primary-100 text-primary-600 hover:bg-primary-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ShoppingCart className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-full py-12 text-center"
            >
              <ChefHat className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
              <p className="text-neutral-600 text-lg">Aucun plat trouvé</p>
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
