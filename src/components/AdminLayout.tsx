import {
  ChevronDown,
  ChevronsUpDown,
  ClipboardCheck,
  GalleryHorizontal,
  LayoutGrid,
  Lightbulb,
  LogOut,
  Package,
  PackagePlus,
  Tags,
  ShoppingBag,
  Sprout,
  Store,
  Truck,
  Users,
  Wheat,
  type LucideIcon,
} from 'lucide-react'
import { Fragment } from 'react'
import { Link, Outlet, matchPath, useLocation } from 'react-router-dom'

import { useMeQuery } from '@/store/services/authApi'
import { usePendingProposalCountQuery } from '@/store/services/catalogApi'
import { usePartnersQuery } from '@/store/services/partnersApi'
import BrandMark from '@/components/BrandMark'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { Skeleton } from '@/components/ui/skeleton'
import { selectAdmin, signedOut } from '@/store/slice/authSlice'
import { useAppDispatch, useAppSelector } from '@/store/store'

interface NavLink {
  to: string
  label: string
  icon: LucideIcon
  /** Match the path exactly, so `/` isn't active on every page. */
  end?: boolean
}

/** A heading that opens to show its pages, like "Users & Partners". */
interface NavGroup {
  label: string
  icon: LucideIcon
  items: NavLink[]
}

type NavEntry = NavLink | NavGroup

const isGroup = (entry: NavEntry): entry is NavGroup => 'items' in entry

/**
 * The sidebar, laid out like the dashboard mockup, in sections with a
 * separator between them. Only pages that exist are listed: each link has a
 * route in router.tsx.
 */
const NAV_SECTIONS: NavEntry[][] = [
  [
    { to: '/', label: 'Dashboard', icon: LayoutGrid, end: true },
    {
      label: 'Users & Partners',
      icon: Users,
      items: [
        { to: '/merchants', label: 'Merchants', icon: Store },
        { to: '/farmers', label: 'Farmers', icon: Sprout },
        { to: '/drivers', label: 'Delivery Partners', icon: Truck },
      ],
    },
    {
      label: 'Products',
      icon: ShoppingBag,
      items: [
        { to: '/products', label: 'All Products', icon: Package, end: true },
        { to: '/products/new', label: 'Add Product', icon: PackagePlus },
        { to: '/categories', label: 'Categories', icon: Tags },
      ],
    },
    { to: '/cultivation', label: 'Cultivation Records', icon: Wheat },
  ],
  [
    {
      label: 'Marketplace',
      icon: Store,
      items: [{ to: '/banners', label: 'Banners & Promotions', icon: GalleryHorizontal }],
    },
    { to: '/approvals', label: 'Approvals', icon: ClipboardCheck },
  ],
]

/** Only the Developer designation gets this section (the page checks too). */
const DEVELOPER_SECTION: NavEntry[] = [{ to: '/new-ideas', label: 'New Ideas', icon: Lightbulb }]

const LINKS: NavLink[] = [...NAV_SECTIONS, DEVELOPER_SECTION]
  .flat()
  .flatMap((entry) => (isGroup(entry) ? entry.items : [entry]))

/** Everything waiting on an admin: proposed products, and partners whose documents are in. */
function usePendingApprovals(): number {
  const proposals = usePendingProposalCountQuery()
  const merchants = usePartnersQuery({ kind: 'merchants', status: 'under-review' })
  const drivers = usePartnersQuery({ kind: 'drivers', status: 'under-review' })
  return (proposals.data ?? 0) + (merchants.data?.length ?? 0) + (drivers.data?.length ?? 0)
}

/** "Siddharth Baruah" -> "SB". */
const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

/** The signed-in admin's initials in a lime circle. */
function Initials({ name, className = '' }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground ${className}`}
    >
      {initialsOf(name) || '?'}
    </span>
  )
}

/** The frame around every signed-in screen: sidebar, top bar, and the page. */
export default function AdminLayout() {
  const dispatch = useAppDispatch()
  const me = useMeQuery()
  const admin = useAppSelector(selectAdmin)
  const sections =
    admin?.designation === 'Developer' ? [...NAV_SECTIONS, DEVELOPER_SECTION] : NAV_SECTIONS
  const pending = usePendingApprovals()
  const { pathname } = useLocation()
  const current = LINKS.find((item) => matchPath({ path: item.to, end: item.end ?? false }, pathname))
  const name = me.data?.name ?? admin?.name ?? ''
  const isHome = current?.to === '/'

  const renderLink = (item: NavLink) => (
    <SidebarMenuItem key={item.to}>
      <SidebarMenuButton render={<Link to={item.to} />} isActive={item === current} tooltip={item.label}>
        <item.icon aria-hidden />
        <span>{item.label}</span>
      </SidebarMenuButton>
      {item.to === '/approvals' && pending > 0 && (
        <SidebarMenuBadge
          aria-label={`${pending} waiting`}
          className="rounded-full bg-primary text-primary-foreground peer-hover/menu-button:text-primary-foreground peer-data-active/menu-button:text-primary-foreground"
        >
          {pending}
        </SidebarMenuBadge>
      )}
    </SidebarMenuItem>
  )

  const renderGroup = (group: NavGroup) => (
    <Collapsible key={group.label} defaultOpen render={<SidebarMenuItem />}>
      <CollapsibleTrigger render={<SidebarMenuButton tooltip={group.label} />}>
        <group.icon aria-hidden />
        <span>{group.label}</span>
        <ChevronDown className="ml-auto transition-transform in-data-panel-open:rotate-180" aria-hidden />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <SidebarMenuSub className="mt-1 border-l-0">
          {group.items.map((item) => (
            <SidebarMenuSubItem key={item.to}>
              <SidebarMenuSubButton render={<Link to={item.to} />} isActive={item === current} className="h-8">
                <item.icon aria-hidden />
                <span>{item.label}</span>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      </CollapsibleContent>
    </Collapsible>
  )

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" render={<Link to="/" />}>
                {/* Important: the menu button shrinks every svg inside it to 16px. */}
                <BrandMark className="size-8!" />
                <div className="grid flex-1 text-left leading-tight">
                  <span className="truncate text-base font-semibold">Local Mart</span>
                  <span className="truncate text-xs text-muted-foreground">Admin</span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          {sections.map((section, i) => (
            <Fragment key={i}>
              {i > 0 && <SidebarSeparator />}
              <SidebarGroup>
                <SidebarGroupContent>
                  <SidebarMenu className="gap-1.5">
                    {section.map((entry) => (isGroup(entry) ? renderGroup(entry) : renderLink(entry)))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </Fragment>
          ))}
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              {me.data || admin ? (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <SidebarMenuButton
                        size="lg"
                        className="border border-sidebar-border data-popup-open:bg-sidebar-accent"
                      />
                    }
                  >
                    <Initials name={name} className="size-8 text-sm" />
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-medium">{name}</span>
                      <span className="truncate text-xs text-muted-foreground">
                        {me.data?.designation ?? admin?.designation}
                      </span>
                    </div>
                    <ChevronsUpDown className="ml-auto" aria-hidden />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent side="top" align="start" className="min-w-56">
                    <DropdownMenuItem onClick={() => dispatch(signedOut())}>
                      <LogOut aria-hidden />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Skeleton className="h-12 w-full" />
              )}
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <SidebarInset>
        <header className="flex min-h-16 shrink-0 items-center gap-3 border-b border-border px-4 py-3 md:px-6">
          <SidebarTrigger />
          {isHome ? (
            <div className="min-w-0">
              <h1 className="truncate text-xl font-semibold">
                <span aria-hidden>👋 </span>
                Welcome back{name ? `, ${name.split(/\s+/)[0]}` : ''}
              </h1>
              <p className="truncate text-sm text-muted-foreground">
                Here&rsquo;s what&rsquo;s happening in Local Mart today.
              </p>
            </div>
          ) : (
            <h1 className="text-sm font-medium">{current?.label}</h1>
          )}
          {name && <Initials name={name} className="ml-auto size-10" />}
        </header>
        <main className="flex-1 p-4 md:p-6">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
