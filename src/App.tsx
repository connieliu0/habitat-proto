import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { Configure } from '@/pages/configure/Configure'
import { Connect } from '@/pages/Connect'
import { Home } from '@/pages/Home'
import { Members } from '@/pages/Members'
import { Settings } from '@/pages/Settings'
import { StoreProvider } from '@/store/StoreProvider'

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/connect', element: <Connect /> },
      { path: '/configure', element: <Configure /> },
      { path: '/members', element: <Members /> },
      { path: '/settings', element: <Settings /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

export default function App() {
  return (
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>
  )
}
