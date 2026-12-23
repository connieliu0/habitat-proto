import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { AppDetail } from '@/pages/AppDetail'
import { Authorize } from '@/pages/authorize/Authorize'
import { Access } from '@/pages/access/Access'
import { AgentScopeDetail } from '@/pages/access/AgentScopeDetail'
import { AuditLog } from '@/pages/AuditLog'
import { Connect } from '@/pages/Connect'
import { CrawlDetail } from '@/pages/CrawlDetail'
import { Developers } from '@/pages/Developers'
import { Home } from '@/pages/Home'
import { Members } from '@/pages/Members'
import { Settings } from '@/pages/Settings'
import { StoreProvider } from '@/store/StoreProvider'

const router = createBrowserRouter([
  // What members see, so it sits outside the admin layout.
  { path: '/authorize', element: <Authorize /> },
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/connect', element: <Connect /> },
      { path: '/connect/crawls/:crawlId', element: <CrawlDetail /> },
      { path: '/connect/apps/:appId', element: <AppDetail /> },
      { path: '/access', element: <Access /> },
      { path: '/access/agents/:agentId', element: <AgentScopeDetail /> },
      { path: '/audit', element: <AuditLog /> },
      { path: '/configure', element: <Navigate to="/access" replace /> },
      { path: '/developers', element: <Developers /> },
      { path: '/members', element: <Members /> },
      { path: '/settings', element: <Settings /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
], { basename: import.meta.env.BASE_URL })

export default function App() {
  return (
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>
  )
}
