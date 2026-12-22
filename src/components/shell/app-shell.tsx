import { Link, useLocation } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Drawer } from './drawer'
import { Header } from './header'
import { useSiteContext } from './use-site-context'
import { MandelMark } from '@/components/marks'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet'
import { company, homeLink } from '@/lib/site'
import { cn } from '@/lib/utils'

const DESKTOP = '(min-width: 1024px)'

/**
 * Header across the top, drawer on the left, page on the right.
 *
 * At lg and up the drawer is a sidebar the hamburger collapses. Below lg it is
 * hidden, and the hamburger opens it as a sheet. Which of the two applies is
 * decided by CSS, so the server render is the same for every viewport.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const site = useSiteContext()
  const pathname = useLocation({ select: (location) => location.pathname })
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  // Close the sheet when the desktop sidebar takes over.
  useEffect(() => {
    const query = window.matchMedia(DESKTOP)
    const onChange = () => {
      if (query.matches) setMobileOpen(false)
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#content"
        className="bg-primary text-primary-foreground sr-only z-50 rounded-md px-3 py-2 text-sm font-medium focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      <Header
        site={site}
        drawerCollapsed={collapsed}
        onToggleDrawer={() => setCollapsed((value) => !value)}
        mobileOpen={mobileOpen}
        onOpenMobile={() => setMobileOpen(true)}
      />

      <div className="flex flex-1">
        <aside
          id="site-drawer"
          inert={collapsed}
          className={cn(
            'sticky top-[calc(var(--header-h)+2px)] hidden h-[calc(100dvh-var(--header-h)-2px)] shrink-0 overflow-hidden transition-[width] duration-300 ease-out lg:block',
            collapsed ? 'w-0' : 'w-(--drawer-w)',
          )}
        >
          {/* Fixed width inside, so the content slides out rather than squashing. */}
          <div className="h-full w-(--drawer-w) border-r">
            <Drawer site={site} />
          </div>
        </aside>

        <main id="content" className="flex min-w-0 flex-1 flex-col">
          {children}
        </main>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-(--drawer-w) max-w-[86vw] gap-0 border-r p-0 lg:hidden"
        >
          <SheetTitle className="sr-only">{company.name} navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Browse pages and links.
          </SheetDescription>
          <div className="bg-surface border-primary flex h-[calc(var(--header-h)+2px)] shrink-0 items-center gap-2.5 border-t-2 border-b border-b-border pr-2 pl-3.5">
            <Link
              {...homeLink}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 text-sm font-medium tracking-tight"
            >
              <MandelMark />
              {company.name}
            </Link>
            <SheetClose
              aria-label="Close navigation"
              className="text-muted-foreground hover:bg-accent hover:text-foreground ml-auto inline-flex size-9 items-center justify-center rounded-md transition-colors"
            >
              <X className="size-[18px]" />
            </SheetClose>
          </div>
          <div className="min-h-0 flex-1">
            <Drawer site={site} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
