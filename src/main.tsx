import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { Layout } from '@/components/Layout'
import { NotFound, RouteError } from '@/pages/Fallbacks'
import Home from '@/pages/Home'
import { queryClient } from '@/services/hooks'
import '@/styles/index.css'

const page = (load: () => Promise<{ default: React.ComponentType }>) => async () => ({ Component: (await load()).default })

const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <RouteError />,
    children: [
      {
        errorElement: <RouteError />,
        children: [
          { index: true, element: <Home /> },
          { path: 'k/:slug', lazy: page(() => import('@/pages/Kitchen')) },
          { path: 'studio', lazy: page(() => import('@/pages/StudioHome')) },
          { path: 'studio/build', lazy: page(() => import('@/pages/Studio')) },
          { path: 'd/:code', lazy: page(() => import('@/pages/SharedDish')) },
          { path: 'cookbook', lazy: page(() => import('@/pages/Cookbook')) },
          { path: 'checkout', lazy: page(() => import('@/pages/Checkout')) },
          { path: 'orders', lazy: page(() => import('@/pages/Orders')) },
          { path: 'orders/:id', lazy: page(() => import('@/pages/OrderPage')) },
          { path: 'account', lazy: page(() => import('@/pages/Account')) },
          { path: 'work/kitchen', lazy: page(() => import('@/pages/KitchenConsole')) },
          { path: 'work/rider', lazy: page(() => import('@/pages/RiderConsole')) },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
