import { createBrowserRouter, Navigate } from 'react-router-dom'
import { MainLayout } from '@/components/layout/MainLayout'
import { ProtectedRoute } from '@/components/shared/ProtectedRoute'

// Pages
import { AuthPage } from '@/pages/auth/AuthPage'
import { MenuPage } from '@/pages/menu/MenuPage'
import { OrdersPage } from '@/pages/orders/OrdersPage'
import { ReservationsPage } from '@/pages/reservations/ReservationsPage'
import { ReviewsPage } from '@/pages/reviews/ReviewsPage'
import { LoyaltyPage } from '@/pages/loyalty/LoyaltyPage'
import { ProfilePage } from '@/pages/profile/ProfilePage'
import { PaymentsPage } from '@/pages/payments/PaymentsPage'
import { HomePage } from '@/pages/HomePage'

export const router = createBrowserRouter([
  {
    path: '/auth',
    element: <AuthPage />,
  },
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'menu',
        element: (
          <ProtectedRoute>
            <MenuPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'orders',
        element: (
          <ProtectedRoute>
            <OrdersPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'reservations',
        element: (
          <ProtectedRoute>
            <ReservationsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'reviews',
        element: (
          <ProtectedRoute>
            <ReviewsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'loyalty',
        element: (
          <ProtectedRoute>
            <LoyaltyPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'profile',
        element: (
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'payments',
        element: (
          <ProtectedRoute>
            <PaymentsPage />
          </ProtectedRoute>
        ),
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])
