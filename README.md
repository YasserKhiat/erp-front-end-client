# 🍽️ RestaurantERP - Client Frontend

Premium restaurant ordering, reservation, and loyalty platform built with React + TypeScript.

## ✨ Features

- 🔐 **Authentication**: Secure login/registration with JWT tokens
- 🍽️ **Menu Management**: Browse menu items with filtering and search
- 📅 **Reservations**: Book tables with real-time availability checking
- 🛒 **Orders**: Place and track orders in real-time
- ⭐ **Reviews**: Rate and review menu items
- 🎁 **Loyalty Program**: Earn and redeem points
- 💳 **Payment History**: Track all transactions
- 👤 **Profile Management**: Manage personal information and settings
- 📱 **Responsive Design**: Works seamlessly on mobile, tablet, and desktop
- ✨ **Smooth Animations**: Framer Motion powered interactions
- 🎨 **Modern UI**: Clean white theme with orange accent colors

## 🛠️ Tech Stack

- **Frontend**: React 18.2 + TypeScript
- **Build Tool**: Vite 5
- **Styling**: Tailwind CSS 3.4
- **State Management**: Zustand
- **Data Fetching**: React Query (TanStack Query)
- **HTTP Client**: Axios
- **Animations**: Framer Motion
- **Routing**: React Router v6
- **Form Handling**: React Hook Form
- **Validation**: Zod
- **Date Handling**: date-fns
- **Icons**: Lucide React

## 📋 Prerequisites

- Node.js 18+
- npm or yarn
- Backend API running at `http://localhost:3000`

## 🚀 Quick Start

### 1. Clone and Install

```bash
cd frontend
npm install
```

### 2. Environment Setup

```bash
cp .env.example .env.local
```

Update `.env.local` with your API base URL (default is `http://localhost:3000`)

### 3. Start Development Server

```bash
npm run dev
```

The app will open at `http://localhost:5173`

### 4. Build for Production

```bash
npm run build
```

## 📁 Project Structure

```
src/
├── api/                    # API services and client
│   ├── client.ts          # Axios instance with interceptors
│   ├── authService.ts     # Authentication endpoints
│   ├── menuService.ts     # Menu endpoints
│   ├── orderService.ts    # Order endpoints
│   ├── reservationService.ts
│   ├── reviewService.ts
│   ├── paymentService.ts
│   ├── loyaltyService.ts
│   └── profileService.ts
│
├── components/
│   ├── ui/               # Base UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   └── index.ts
│   ├── layout/          # Layout components
│   │   ├── Navbar.tsx
│   │   └── MainLayout.tsx
│   └── shared/          # Shared components
│       ├── ToastContainer.tsx
│       └── ProtectedRoute.tsx
│
├── pages/               # Page components
│   ├── HomePage.tsx
│   ├── auth/
│   │   └── AuthPage.tsx
│   ├── menu/
│   │   └── MenuPage.tsx
│   ├── orders/
│   │   └── OrdersPage.tsx
│   ├── reservations/
│   │   └── ReservationsPage.tsx
│   ├── reviews/
│   │   └── ReviewsPage.tsx
│   ├── loyalty/
│   │   └── LoyaltyPage.tsx
│   ├── profile/
│   │   └── ProfilePage.tsx
│   └── payments/
│       └── PaymentsPage.tsx
│
├── store/              # Zustand stores
│   ├── authStore.ts
│   └── toastStore.ts
│
├── routes/
│   └── router.tsx      # React Router configuration
│
├── App.tsx            # Main app component
├── main.tsx           # Entry point
└── index.css          # Tailwind styles

```

## 🔐 Authentication

### Demo Accounts

```
Admin:
  Email: admin@restaurant.local
  Password: Admin123!

Manager:
  Email: manager@restaurant.local
  Password: Manager123!

Employee:
  Email: employee@restaurant.local
  Password: Employee123!

Client:
  Email: client@restaurant.local
  Password: Client123!
```

### JWT Token Storage

Tokens are securely stored in localStorage and automatically added to all API requests via axios interceptors.

## 🎨 Design System

### Colors

- **Primary**: Orange (#f97316) - Food vibes
- **Secondary**: Neutral Gray
- **Success**: Green (#22c55e)
- **Warning**: Yellow (#eab308)
- **Danger**: Red (#ef4444)

### Typography

- **Font**: Inter (system-ui fallback)
- **Headlines**: Bold weights (700-800)
- **Body**: Regular to semi-bold (400-600)

### Spacing

Tailwind default spacing with custom extensions for consistent layouts.

### Border Radius

- Base: `0.75rem` (xl)
- Large: `1rem` (2xl)
- Extra Large: `1.5rem` (3xl)

## 🧪 API Integration

All API calls go through `/src/api/client.ts` which provides:

- **Base URL**: Configured from environment
- **Interceptors**: Automatic token injection
- **Error Handling**: 401 redirects to login
- **Response Format**: Normalized envelope structure

### Example API Usage

```typescript
import { getMenuItems } from '@/api/menuService'
import { useQuery } from '@tanstack/react-query'

function Component() {
  const { data, isLoading } = useQuery({
    queryKey: ['menu-items'],
    queryFn: () => getMenuItems({ page: 1, limit: 10 }),
  })

  return <div>{/* render data */}</div>
}
```

## 🔄 State Management

### Zustand Stores

**Auth Store** - User authentication state
```typescript
import { useAuthStore } from '@/store/authStore'

const { user, token, setUser, setToken, logout } = useAuthStore()
```

**Toast Store** - Notifications
```typescript
import { useToastStore } from '@/store/toastStore'

const addToast = useToastStore(state => state.addToast)
addToast('Message', 'success')
```

## 🎬 Animations

Built with Framer Motion:

- **Page Transitions**: Motion.div with initial/animate/exit
- **Hover Effects**: Scale, shadow, and color changes
- **List Animations**: Staggered children animations
- **Loading**: Spinning indicators
- **Toast Notifications**: Slide-up animations

## 📱 Responsive Design

- **Mobile**: TouchOptimized interfaces
- **Tablet**: Flexible grid layouts
- **Desktop**: Premium spacing and full features

## 🛡️ Security Features

- JWT authentication with Bearer tokens
- XSS protection through React
- CSRF protection handled by backend
- Secure password validation
- Protected routes for authenticated users
- Token refresh on 401 responses

## 🚀 Performance Optimizations

- **React Query**: Caching, deduplication, background refetching
- **Code Splitting**: Route-based code splitting with React Router
- **Memoization**: useMemo and React.memo for expensive components
- **Lazy Loading**: Images and dynamic components
- **Debouncing**: Search and filter inputs

## 📡 Error Handling

Global error handling through:

1. **API Interceptors**: Catch 401, 403, 500 errors
2. **Toast Notifications**: User-friendly error messages
3. **Error Boundaries**: Graceful degradation
4. **Fallback UI**: Empty states and loading skeletons

## 🧹 Code Quality

- TypeScript for type safety
- ESLint configuration included
- Consistent naming conventions
- Component-based architecture
- Proper separation of concerns

## 📝 Available Scripts

```bash
# Start development server
npm run dev

# Build production bundle
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

## 🤝 Integration Checklist

- [ ] Backend API running on `http://localhost:3000`
- [ ] Database seeded with demo data
- [ ] Environment variables configured
- [ ] JWT tokens working correctly
- [ ] All endpoints responding properly
- [ ] CORS configured on backend

## 🐛 Troubleshooting

### "API not responding"
- Check backend is running at `http://localhost:3000`
- Verify CORS is enabled on backend
- Check network tab for failed requests

### "401 Unauthorized"
- Token may be expired
- Try logging out and back in
- Check localStorage for token

### "Blank Page"
- Check browser console for errors
- Clear cache and hard refresh
- Verify all dependencies installed

## 📚 API Documentation

Full API documentation available at `http://localhost:3000/docs`

## 🎯 Future Enhancements

- [ ] Shopping cart functionality
- [ ] Payment gateway integration
- [ ] Push notifications
- [ ] Dark mode
- [ ] Multi-language support
- [ ] Advanced order customization
- [ ] Real-time order tracking
- [ ] Social sharing features

## 📄 License

This project is part of the Restaurant ERP system.

## 🙋 Support

For issues or questions:
1. Check the backend API documentation
2. Review error messages in browser console
3. Verify all configuration steps

---

**Built with ❤️ for restaurant professionals**
