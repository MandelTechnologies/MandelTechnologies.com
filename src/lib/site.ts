import { linkOptions } from '@tanstack/react-router'
import {
  Blocks,
  Boxes,
  Building2,
  Dumbbell,
  House,
  LayoutPanelLeft,
  LifeBuoy,
  MonitorSmartphone,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

/*
 * The whole site is driven from this file: the routes read it, the header
 * breadcrumbs read it, and so does the drawer. Add a product here and it shows
 * up everywhere.
 */

export const company = {
  name: 'Mandel Technologies',
  legalName: 'Mandel Tech, Inc.',
  email: 'support@mandeltechnologies.com',
  url: 'https://www.mandeltechnologies.com',
  tagline: 'Independent software studio',
  description: 'We make apps people enjoy.',
}

export type ProductStatus = 'live' | 'in-development' | 'private-beta'

export const statusLabel: Record<ProductStatus, string> = {
  live: 'Live',
  'private-beta': 'Private beta',
  'in-development': 'In development',
}

export type SectionKind = 'features' | 'platforms' | 'support'

export interface ProductSection {
  /** URL segment under the product. */
  slug: string
  label: string
  kind: SectionKind
  icon: LucideIcon
}

export interface ExternalLink {
  label: string
  href: string
}

export interface Product {
  slug: string
  name: string
  icon: string
  /** Any CSS color. Becomes the accent for the whole shell on this product. */
  accent: string
  /** Optional CSS gradient for the main button, in place of the accent. */
  gradient?: string
  category: string
  status: ProductStatus
  featureSummary: string
  description: string
  website?: ExternalLink
  action?: ExternalLink
  platforms: Array<{ name: string; detail: string; link?: ExternalLink }>
  features: Array<{ title: string; body: string }>
  support: Array<{ label: string; detail?: string; link?: ExternalLink }>
  /** External resources in the product drawer. */
  links: Array<ExternalLink>
  sections: Array<ProductSection>
}

const features: ProductSection = {
  slug: 'features',
  label: 'Features',
  kind: 'features',
  icon: Blocks,
}
const platforms: ProductSection = {
  slug: 'platforms',
  label: 'Platforms',
  kind: 'platforms',
  icon: MonitorSmartphone,
}
const support: ProductSection = {
  slug: 'support',
  label: 'Support',
  kind: 'support',
  icon: LifeBuoy,
}
const appSections = [features, platforms, support]

function emailSupport(address: string) {
  return { label: 'Email', link: { label: address, href: `mailto:${address}` } }
}

const dollbook = { label: 'Dollbook', href: 'https://dollshelf.com/dollbook' }
const dollShelf = { label: 'dollshelf.com', href: 'https://dollshelf.com' }
const phroob = { label: 'phroob.com', href: 'https://phroob.com' }

export const products: Array<Product> = [
  {
    slug: 'quantchat',
    name: 'QuantChat',
    icon: '/products/quantchat.svg',
    accent: '#8fd620',
    category: 'Systematic trading',
    status: 'live',
    featureSummary: 'Strategies, backtests, paper trading',
    description:
      'Describe a trading strategy in plain English. Backtest it on historical data, then run it with simulated funds.',
    website: { label: 'quantchat.com', href: 'https://quantchat.com' },
    platforms: [
      {
        name: 'Web',
        detail: 'Build and test strategies in your browser.',
        link: { label: 'quantchat.com', href: 'https://quantchat.com' },
      },
      {
        name: 'API',
        detail: 'Build strategies, run backtests and manage bots from code.',
        link: {
          label: 'quantchat.com/docs',
          href: 'https://quantchat.com/docs',
        },
      },
      {
        name: 'MCP',
        detail: 'Connect QuantChat to an AI client.',
        link: { label: 'quantchat.com/mcp', href: 'https://quantchat.com/mcp' },
      },
    ],
    features: [
      {
        title: 'Strategy builder',
        body: 'Turn a plain English description into a trading strategy.',
      },
      {
        title: 'Backtesting',
        body: 'Compare simulated results across historical market conditions.',
      },
      {
        title: 'Paper-trading bots',
        body: 'Run a bot with simulated trades.',
      },
      {
        title: 'Public strategies',
        body: 'Follow other traders’ strategies, bots and AI agents.',
      },
      {
        title: 'Community threads',
        body: 'Discuss strategies and compare results.',
      },
      {
        title: 'Paper portfolio',
        body: 'Track simulated returns over time.',
      },
    ],
    support: [
      {
        ...emailSupport('support+quantchat@mandeltechnologies.com'),
        detail: 'For any question, including trouble signing in.',
      },
      {
        label: 'Help',
        detail: 'Support for your account. Requires signing in.',
        link: {
          label: 'quantchat.com/support',
          href: 'https://quantchat.com/support',
        },
      },
      {
        label: 'Documentation',
        detail: 'Guides and the API reference.',
        link: {
          label: 'quantchat.com/docs',
          href: 'https://quantchat.com/docs',
        },
      },
      {
        label: 'Privacy',
        detail: 'How QuantChat handles your data.',
        link: {
          label: 'quantchat.com/privacy',
          href: 'https://quantchat.com/privacy',
        },
      },
    ],
    links: [
      { label: 'quantchat.com', href: 'https://quantchat.com' },
      { label: 'Docs', href: 'https://quantchat.com/docs' },
      { label: 'MCP setup', href: 'https://quantchat.com/mcp' },
    ],
    sections: appSections,
  },
  {
    slug: 'the-mall-directory',
    name: 'The Mall Directory',
    icon: '/products/the-mall-directory.png',
    accent: '#e58757',
    category: 'Shopping guide',
    status: 'live',
    featureSummary: 'Store maps, hours, directions',
    description:
      'Find stores inside U.S. malls and check opening hours before you go.',
    website: {
      label: 'themalldirectory.com',
      href: 'https://www.themalldirectory.com',
    },
    platforms: [
      {
        name: 'Web',
        detail: 'Free on the web.',
        link: {
          label: 'themalldirectory.com',
          href: 'https://www.themalldirectory.com',
        },
      },
    ],
    features: [
      {
        title: 'Store directories',
        body: 'See which stores a mall has, mapped inside it.',
      },
      {
        title: 'Regular hours',
        body: 'Check opening and closing times by day.',
      },
      {
        title: 'Holiday schedules',
        body: 'Dated special hours for major holidays, each linked to the official schedule.',
      },
      {
        title: 'Checked facts',
        body: 'Verified listings include the source and the date checked.',
      },
      {
        title: 'City comparisons',
        body: 'City pages compare their malls side by side.',
      },
      {
        title: 'Data pages',
        body: 'See which stores appear in the most malls.',
      },
    ],
    support: [
      {
        label: 'Contact',
        detail: 'Ask a question or request a correction.',
        link: {
          label: 'themalldirectory.com/contact',
          href: 'https://www.themalldirectory.com/contact',
        },
      },
      {
        label: 'Method',
        detail: 'How listings are checked and where the data comes from.',
        link: {
          label: 'themalldirectory.com/about',
          href: 'https://www.themalldirectory.com/about',
        },
      },
      {
        label: 'Privacy',
        detail: 'How The Mall Directory handles your data.',
        link: {
          label: 'themalldirectory.com/privacy',
          href: 'https://www.themalldirectory.com/privacy',
        },
      },
    ],
    links: [
      {
        label: 'themalldirectory.com',
        href: 'https://www.themalldirectory.com',
      },
      {
        label: 'How listings are checked',
        href: 'https://www.themalldirectory.com/about',
      },
    ],
    sections: appSections,
  },
  {
    slug: 'dollshelf',
    name: 'DollShelf',
    icon: '/products/dollshelf.png',
    accent: '#ff93c7',
    gradient: 'linear-gradient(100deg, #5cb8ff, #b99aff 45%, #ff93c7 85%)',
    category: 'Doll collecting',
    status: 'private-beta',
    featureSummary: 'Photo scans, checklists, wishlists',
    description:
      'Identify dolls from a shelf photo and track each outfit, shoe and accessory in your collection.',
    website: dollShelf,
    action: { ...dollbook, label: 'Browse the Dollbook' },
    platforms: [
      {
        name: 'iPhone',
        detail:
          'Scan and organize your collection in the private TestFlight beta.',
      },
      {
        name: 'Web',
        detail: 'Browse dolls by brand, line and release.',
        link: dollbook,
      },
    ],
    features: [
      {
        title: 'Shelf scans',
        body: 'Photograph several dolls at once and review the matches.',
      },
      {
        title: 'Dollbook',
        body: 'Browse releases and check which pieces came with each doll.',
      },
      {
        title: 'Your shelf',
        body: 'Keep a separate checklist for every copy you own.',
      },
      { title: 'Wishlist', body: 'Save the dolls you’re looking for.' },
    ],
    support: [
      emailSupport('support+dollshelf@mandeltechnologies.com'),
      {
        label: 'Help',
        link: {
          label: 'dollshelf.com/support',
          href: 'https://dollshelf.com/support',
        },
      },
      {
        label: 'Privacy',
        link: {
          label: 'dollshelf.com/privacy',
          href: 'https://dollshelf.com/privacy',
        },
      },
    ],
    links: [dollShelf, dollbook],
    sections: appSections,
  },
  {
    slug: 'phroob',
    name: 'Phroob',
    icon: '/products/phroob.svg',
    accent: '#9faaff',
    category: 'App builder',
    status: 'in-development',
    featureSummary: 'Workspaces, coding agents, Git',
    description:
      'We’re building a way to make websites and iPhone apps by describing them to a coding agent. You’ll keep the source code.',
    website: phroob,
    action: { ...phroob, label: 'Visit Phroob' },
    platforms: [
      {
        name: 'Web',
        detail:
          'You’ll create a workspace and review code changes in Phroob Studio.',
        link: phroob,
      },
      {
        name: 'iPhone',
        detail: 'You’ll follow builds and reply to your agent from your phone.',
      },
    ],
    features: [
      {
        title: 'Private workspaces',
        body: 'You’ll start each app from a short brief.',
      },
      {
        title: 'Coding agents',
        body: 'You’ll choose an agent and describe the next change.',
      },
      {
        title: 'Code review',
        body: 'You’ll inspect changed files and undo the last revision.',
      },
      {
        title: 'Source export',
        body: 'You’ll clone your Git repository and continue working locally.',
      },
    ],
    support: [
      emailSupport('support+phroob@mandeltechnologies.com'),
      {
        label: 'Help',
        link: {
          label: 'phroob.com/support',
          href: 'https://phroob.com/support',
        },
      },
      {
        label: 'Privacy',
        link: {
          label: 'phroob.com/privacy',
          href: 'https://phroob.com/privacy',
        },
      },
    ],
    links: [phroob],
    sections: appSections,
  },
  {
    slug: 'animaquest',
    name: 'AnimaQuest',
    icon: '/products/animaquest.webp',
    accent: '#ffbc70',
    category: 'Caravan RPG',
    status: 'in-development',
    featureSummary: 'Exploration, trading, combat',
    description:
      'Lead a caravan from Oakshire to Sunport. Trade goods between towns and defend your wagon on the road.',
    platforms: [{ name: 'iPhone', detail: 'A role-playing game for iOS.' }],
    features: [
      {
        title: 'Caravan routes',
        body: 'Explore towns along the northern road.',
      },
      {
        title: 'Trading',
        body: 'Buy goods in one town and sell them in the next.',
      },
      {
        title: 'Gathering',
        body: 'Collect wood and ore as your skills improve.',
      },
      {
        title: 'Combat',
        body: 'Choose a sword, bow or staff to defend your caravan.',
      },
    ],
    support: [emailSupport('support+anima-quest@mandeltechnologies.com')],
    links: [],
    sections: appSections,
  },
  {
    slug: 'lifescroll',
    name: 'LifeScroll',
    icon: '/products/lifescroll.png',
    accent: '#83dcba',
    category: 'Screen time',
    status: 'in-development',
    featureSummary: 'Focus timer, quiet hours, breaks',
    description:
      'Set quiet hours for distracting apps and grow a little garden with the time you spend focused.',
    platforms: [
      { name: 'iPhone', detail: 'Use the focus timer without an account.' },
    ],
    features: [
      {
        title: 'Focus timer',
        body: 'Set aside time for a task and track your sessions.',
      },
      {
        title: 'Quiet hours',
        body: 'Choose apps and websites to pause during the day.',
      },
      {
        title: 'Short breaks',
        body: 'Complete a challenge to take a timed break.',
      },
      {
        title: 'Focus garden',
        body: 'Name your companion and watch your garden grow.',
      },
    ],
    support: [emailSupport('support+lifescroll@mandeltechnologies.com')],
    links: [],
    sections: appSections,
  },
  {
    slug: 'thinkstrong',
    name: 'Thinkstrong',
    icon: '/products/thinkstrong.png',
    accent: 'oklch(0.78 0.13 300)',
    category: 'Cognitive training',
    status: 'in-development',
    featureSummary: 'Memory, reaction time, mental math',
    description: 'Train your memory and reflexes with short daily exercises.',
    platforms: [
      {
        name: 'iOS',
        detail: 'iPhone app in development.',
      },
    ],
    features: [
      { title: 'Number Memory', body: 'Remember the longest number you can.' },
      {
        title: 'Verbal Memory',
        body: 'Keep as many words in memory as you can.',
      },
      {
        title: 'Sequence Memory',
        body: 'Repeat an ever-longer pattern of tiles.',
      },
      { title: 'Reaction Time', body: 'How fast can you respond?' },
      { title: 'Color Clash', body: 'Name the ink, ignore the word.' },
      { title: 'Mental Math', body: 'Solve as many as you can in a minute.' },
      { title: 'Quick Glance', body: 'Catch two things in a single flash.' },
      { title: 'N-Back', body: 'Spot repeats from a few steps ago.' },
    ],
    support: [emailSupport('support+braintrainer@mandeltechnologies.com')],
    links: [],
    sections: [
      {
        slug: 'exercises',
        label: 'Exercises',
        kind: 'features',
        icon: Dumbbell,
      },
      platforms,
      support,
    ],
  },
]

/** Product addresses that have moved. Section paths carry over to the new slug. */
const renamedProducts: Partial<Record<string, string>> = {
  'brain-trainer': 'thinkstrong',
}

/** Where a retired product URL should go, or undefined if it never moved. */
export function movedProductPath(pathname: string): string | undefined {
  const [, slug, rest = ''] =
    pathname.match(/^\/products\/([^/]+)(\/.*)?$/) ?? []
  if (slug === 'lattice') return '/about'
  const renamed = slug ? renamedProducts[slug] : undefined
  return renamed ? `/products/${renamed}${rest}` : undefined
}

export const overviewIcon = LayoutPanelLeft

export function getProduct(slug: string | undefined): Product | undefined {
  return slug ? products.find((product) => product.slug === slug) : undefined
}

export function getSection(
  product: Product,
  slug: string | undefined,
): ProductSection | undefined {
  return slug
    ? product.sections.find((section) => section.slug === slug)
    : undefined
}

/** The one-line summary shown beside a section link. */
export function sectionSummary(product: Product, section: ProductSection) {
  switch (section.kind) {
    case 'features':
      return product.featureSummary
    case 'platforms':
      return product.platforms.map((platform) => platform.name).join(' · ')
    case 'support':
      return product.support.map((entry) => entry.label).join(' · ')
  }
}

/* Typed link targets. Everything that navigates goes through these. */

export const homeLink = linkOptions({ to: '/' })
export const productsLink = linkOptions({ to: '/products' })
export const aboutLink = linkOptions({ to: '/about' })
export const productLink = (productSlug: string) =>
  linkOptions({ to: '/products/$productSlug', params: { productSlug } })

export const sectionLink = (productSlug: string, section: string) =>
  linkOptions({
    to: '/products/$productSlug/$section',
    params: { productSlug, section },
  })

export type NavLink =
  | typeof homeLink
  | typeof productsLink
  | typeof aboutLink
  | ReturnType<typeof productLink>
  | ReturnType<typeof sectionLink>

export type CompanyPageId = 'overview' | 'products' | 'about'

export const companyPages: Array<{
  id: CompanyPageId
  label: string
  icon: LucideIcon
  link: NavLink
}> = [
  {
    id: 'overview',
    label: 'Overview',
    icon: House,
    link: homeLink,
  },
  {
    id: 'products',
    label: 'Products',
    icon: Boxes,
    link: productsLink,
  },
  // Shop stays off the public site until the catalog is ready.
  // { id: 'shop', label: 'Shop', icon: Store, link: shopLink },
  {
    id: 'about',
    label: 'About',
    icon: Building2,
    link: aboutLink,
  },
]
