import { Link } from '@tanstack/react-router'
import { ArrowUpRight, Check, ChevronDown, Menu } from 'lucide-react'
import type { Crumb, NavItem, SiteContext } from './use-site-context'
import { MandelGlyph, ProductMark } from '@/components/marks'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { company, homeLink } from '@/lib/site'
import { cn } from '@/lib/utils'

const iconButton =
  'text-muted-foreground hover:bg-accent hover:text-foreground inline-flex size-9 shrink-0 items-center justify-center rounded-md transition-colors'

interface HeaderProps {
  site: SiteContext
  drawerCollapsed: boolean
  onToggleDrawer: () => void
  mobileOpen: boolean
  onOpenMobile: () => void
}

export function Header({
  site,
  drawerCollapsed,
  onToggleDrawer,
  mobileOpen,
  onOpenMobile,
}: HeaderProps) {
  const { crumbs, product } = site

  return (
    <header className="bg-surface/95 border-primary/80 sticky top-0 z-40 border-t-2 backdrop-blur-md transition-colors duration-500">
      <div className="flex h-(--header-h) items-center gap-1 border-b px-2 sm:px-4">
        {/* Two buttons, switched by CSS, so the server never has to guess the viewport. */}
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation"
          aria-haspopup="dialog"
          aria-expanded={mobileOpen}
          className={cn(iconButton, 'lg:hidden')}
        >
          <Menu className="size-[18px]" />
        </button>
        <button
          type="button"
          onClick={onToggleDrawer}
          aria-label={drawerCollapsed ? 'Show navigation' : 'Hide navigation'}
          aria-controls="site-drawer"
          aria-expanded={!drawerCollapsed}
          className={cn(iconButton, 'hidden lg:inline-flex')}
        >
          <Menu className="size-[18px]" />
        </button>

        <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
          <ol className="flex min-w-0 items-center">
            {/* On phones the company is reached from the drawer instead. */}
            <li className="hidden shrink-0 items-center sm:flex">
              <Link
                {...homeLink}
                activeOptions={{ exact: true }}
                aria-label={`${company.name} home`}
                className="hover:bg-accent flex h-9 items-center gap-2 rounded-md px-2 text-sm font-medium tracking-tight transition-colors"
              >
                <MandelGlyph className="text-foreground size-5" />
                {company.name}
              </Link>
            </li>

            {crumbs.map((crumb, index) => (
              <li
                key={crumb.key}
                className={cn(
                  'min-w-0 items-center',
                  // On narrow screens keep only the two deepest levels.
                  index < crumbs.length - 2 ? 'hidden md:flex' : 'flex',
                  index === crumbs.length - 1 && 'shrink-0',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'text-faint/55 px-0.5 font-mono text-sm sm:px-1.5',
                    // The first crumb shown on a phone has nothing before it.
                    index === Math.max(0, crumbs.length - 2) &&
                      'hidden sm:inline',
                  )}
                >
                  /
                </span>
                <CrumbMenu crumb={crumb} isLast={index === crumbs.length - 1} />
              </li>
            ))}
          </ol>
        </nav>

        {product?.website ? (
          <a
            href={product.website.href}
            target="_blank"
            rel="noreferrer"
            className="text-muted-foreground hover:text-primary hidden h-9 shrink-0 items-center gap-1 px-2 text-[13px] transition-colors lg:inline-flex"
          >
            {product.website.label}
            <ArrowUpRight className="size-3.5" />
          </a>
        ) : null}
      </div>
    </header>
  )
}

function CrumbMenu({ crumb, isLast }: { crumb: Crumb; isLast: boolean }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${crumb.label}. Switch within ${crumb.menuLabel}`}
        aria-current={isLast ? 'page' : undefined}
        className={cn(
          'group hover:bg-accent data-[state=open]:bg-accent flex h-9 min-w-0 items-center gap-1 rounded-md pr-1.5 pl-2 text-sm transition-colors',
          isLast
            ? 'text-foreground font-medium'
            : 'text-muted-foreground hover:text-foreground data-[state=open]:text-foreground',
        )}
      >
        <span className="truncate">{crumb.label}</span>
        <ChevronDown className="text-faint group-data-[state=open]:rotate-180 group-hover:text-foreground size-3.5 shrink-0 transition-transform" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        sideOffset={8}
        collisionPadding={8}
        className="w-64 max-w-[calc(100vw-1rem)] rounded-xl p-1.5 shadow-2xl shadow-black/50"
      >
        <DropdownMenuLabel className="label-mono text-faint px-2 pt-1 pb-1.5 font-normal">
          {crumb.menuLabel}
        </DropdownMenuLabel>
        {crumb.items.map((item) => (
          <CrumbMenuItem key={item.key} item={item} />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function CrumbMenuItem({ item }: { item: NavItem }) {
  const Icon = item.icon

  return (
    <DropdownMenuItem
      asChild
      className="cursor-pointer gap-2.5 rounded-md px-2 py-2.5"
    >
      <Link
        {...item.link}
        activeOptions={{ exact: true }}
        aria-current={item.current ? 'page' : undefined}
      >
        {item.product ? (
          <ProductMark product={item.product} className="size-8 rounded-lg" />
        ) : Icon ? (
          <span className="bg-secondary text-muted-foreground inline-flex size-6 shrink-0 items-center justify-center rounded-md">
            <Icon className="size-3.5" />
          </span>
        ) : null}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm leading-5">{item.label}</span>
          {item.hint ? (
            <span className="text-muted-foreground block truncate text-xs leading-4">
              {item.hint}
            </span>
          ) : null}
        </span>
        {item.current ? (
          <Check className="text-primary size-4 shrink-0" />
        ) : null}
      </Link>
    </DropdownMenuItem>
  )
}
