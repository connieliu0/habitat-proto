import { Menu } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { OrgSwitcher } from './OrgSwitcher'

const nav = [
  { to: '/', label: 'Home' },
  { to: '/connect', label: 'Connect' },
  { to: '/access', label: 'Access & scopes' },
  { to: '/audit', label: 'Audit log' },
  { to: '/developers', label: 'Developer API' },
  { to: '/members', label: 'Members' },
]

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex flex-col gap-2 p-3">
      <OrgSwitcher onNavigate={onNavigate} />
      <nav className="flex flex-col gap-1">
        {nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={onNavigate}
            className={({ isActive }) => cn('rounded-md px-2.5 py-1.5 hover:bg-muted', isActive && 'bg-muted')}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="min-h-svh md:flex">
      <aside className="sticky top-0 hidden h-svh w-44 shrink-0 overflow-y-auto border-r bg-sidebar md:block">
        <SidebarContent />
      </aside>

      {/* Below tablet width the sidebar moves into a drawer. */}
      <div className="flex items-center gap-2 border-b bg-sidebar px-3 py-2 md:hidden">
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open navigation">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-60 bg-sidebar pt-8">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <SheetDescription className="sr-only">Switch organization or page</SheetDescription>
            <SidebarContent onNavigate={() => setMenuOpen(false)} />
          </SheetContent>
        </Sheet>
        <span className="font-semibold">Habitat</span>
      </div>

      <main className="min-w-0 flex-1 px-5 py-6 lg:px-8">
        {/* Every page but Home sits in a narrow centered column. */}
        <div className={cn(pathname !== '/' && 'mx-auto w-full max-w-[611px]')}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}
