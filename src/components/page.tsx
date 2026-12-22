import { ArrowUpRight } from 'lucide-react'
import type { ExternalLink, Product } from '@/lib/site'
import { company, statusLabel } from '@/lib/site'
import { cn } from '@/lib/utils'

export function Page({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="page-width flex-1 py-10 sm:py-14 xl:py-16">
        {children}
      </div>
      <footer className="border-t">
        <div className="page-width text-faint flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-5 text-[13px]">
          <span>
            © {new Date().getFullYear()} {company.legalName}
          </span>
          <a
            className="hover:text-foreground transition-colors"
            href={`mailto:${company.email}`}
          >
            {company.email}
          </a>
        </div>
      </footer>
    </div>
  )
}

export function PageHeader({
  eyebrow,
  title,
  lede,
  children,
}: {
  eyebrow?: React.ReactNode
  title: React.ReactNode
  lede?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <header className="animate-rise max-w-3xl">
      {eyebrow ? (
        <div className="label-mono text-primary mb-4">{eyebrow}</div>
      ) : null}
      <h1 className="font-display text-5xl leading-none tracking-tight text-balance [overflow-wrap:anywhere] sm:text-6xl">
        {title}
      </h1>
      {lede ? (
        <p className="text-muted-foreground mt-4 max-w-xl text-base leading-relaxed text-pretty sm:text-lg">
          {lede}
        </p>
      ) : null}
      {children ? (
        <div className="mt-7 flex flex-wrap gap-3">{children}</div>
      ) : null}
    </header>
  )
}

export function Status({ product }: { product: Product }) {
  return (
    <span
      style={{ color: product.accent }}
      className="label-mono inline-flex items-center gap-2"
    >
      <span
        aria-hidden="true"
        className={cn(
          'size-1.5 rounded-full',
          product.status === 'live'
            ? 'bg-current shadow-[0_0_10px_currentColor]'
            : 'border border-current',
        )}
      />
      {statusLabel[product.status]}
    </span>
  )
}

export const buttonPrimary =
  'bg-primary text-primary-foreground hover:brightness-110 inline-flex h-11 items-center gap-2.5 rounded-lg px-5 text-sm font-semibold transition-[filter]'

export const buttonGhost =
  'hover:bg-accent inline-flex h-10 items-center gap-2 rounded-md border px-4 text-sm font-medium transition-colors'

export function ExternalAnchor({
  link,
  className,
}: {
  link: ExternalLink
  className?: string
}) {
  const external = link.href.startsWith('http')
  const [mailbox, domain] = link.label.split('@')

  return (
    <a
      href={link.href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      className={cn(
        'text-primary inline-flex max-w-full items-center gap-1 font-mono text-sm underline-offset-4 hover:underline',
        className,
      )}
    >
      <span className="min-w-0 [overflow-wrap:anywhere]">
        {domain ? (
          <>
            {mailbox}@<wbr />
            {domain}
          </>
        ) : (
          link.label
        )}
      </span>
      {external ? <ArrowUpRight className="size-3.5 shrink-0" /> : null}
    </a>
  )
}
