import { BookOpen, ChefHat, ChevronDown, MapPin, ReceiptText, ShoppingBag, Store, UserRound } from 'lucide-react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router'
import { Logo } from '@/art/Awning'
import { market } from '@/config/market'
import { cx, money, plural } from '@/lib/format'
import { subtotalOf } from '@/lib/pricing'
import { useLiveUpdates, useOrderHistory } from '@/services/hooks'
import { useCart, useCartCount } from '@/stores/cart'
import { useAddress } from '@/stores/profile'
import { useUi } from '@/stores/ui'
import { AddressDialog } from './AddressDialog'
import { Basket, BasketConflict } from './Basket'
import { IconButton } from './ui'

const nav = [
  { to: '/', label: 'Order', icon: Store },
  { to: '/studio', label: 'Studio', icon: ChefHat },
  { to: '/orders', label: 'Orders', icon: ReceiptText },
  { to: '/cookbook', label: 'Cookbook', icon: BookOpen },
  { to: '/account', label: 'You', icon: UserRound },
]

export function Layout() {
  useLiveUpdates()
  const { pathname } = useLocation()
  const loading = useNavigation().state === 'loading'
  const working = pathname.startsWith('/work')
  const focused = pathname === '/checkout' || pathname === '/studio/build'
  return (
    <div className={cx('flex min-h-dvh flex-col', !working && 'pb-[calc(4.25rem+env(safe-area-inset-bottom))] md:pb-0')}>
      <a href="#main" className="sr-only z-[60] rounded-full bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
      {loading && <div className="fixed inset-x-0 top-0 z-[60] h-1 animate-pulse bg-sun" role="status" aria-label="Loading" />}
      <Header working={working} />
      <main id="main" className="flex-1"><Outlet /></main>
      {!focused && <Footer />}
      {!working && <TabBar hideBasket={focused} />}
      <Basket />
      <BasketConflict />
      <AddressDialog />
      <Toasts />
      <ScrollRestoration getKey={(l) => (l.pathname === '/' ? '/' : l.key)} />
    </div>
  )
}

function Header({ working }: { working: boolean }) {
  const address = useAddress()
  const set = useUi((s) => s.set)
  const count = useCartCount()
  const lines = useCart((s) => s.lines)
  const { active } = useOrderHistory()
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-card">
      <div className="wrap flex h-16 items-center gap-3 lg:gap-6">
        <Link to="/" aria-label="BAZAR home" className="shrink-0"><Logo /></Link>
        {working ? (
          <nav aria-label="Work" className="ml-auto flex gap-1">
            {[['/work/kitchen', 'Kitchen'], ['/work/rider', 'Rider'], ['/', 'Customer app']].map(([to, label]) => (
              <NavLink key={to} to={to} end className={({ isActive }) => cx('rounded-full px-3.5 py-2 text-sm font-semibold whitespace-nowrap', isActive ? 'bg-ink text-white' : 'hover:bg-cobalt-soft')}>{label}</NavLink>
            ))}
          </nav>
        ) : (
          <>
            <button type="button" onClick={() => set({ addressOpen: true })} className="ml-auto flex min-w-0 items-center gap-2 rounded-full bg-cobalt-soft px-3.5 py-2 text-left text-sm font-semibold text-cobalt-deep hover:bg-[#d5defa] md:ml-0">
              <MapPin size={17} className="shrink-0" aria-hidden />
              <span className="truncate"><span className="sr-only">Deliver to </span>{address ? `${address.label}, ${address.area}` : 'Set your address'}</span>
              <ChevronDown size={15} className="shrink-0" aria-hidden />
            </button>
            <nav aria-label="Main" className="ml-auto hidden items-center gap-1 md:flex">
              {nav.map(({ to, label }) => (
                <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => cx('relative rounded-full px-3.5 py-2 text-[.9375rem] font-semibold transition-colors', isActive ? 'bg-cobalt-soft text-cobalt-deep' : 'hover:bg-ground')}>
                  {label}
                  {to === '/orders' && active.length > 0 && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-pepper"><span className="sr-only">, {plural(active.length, 'order')} in progress</span></span>}
                </NavLink>
              ))}
            </nav>
            <button type="button" onClick={() => set({ cartOpen: true })} className="hidden h-11 shrink-0 items-center gap-2 rounded-full bg-cobalt px-4 font-semibold text-white hover:bg-cobalt-deep md:flex">
              <ShoppingBag size={18} aria-hidden />
              {count ? <><span className="tabular-nums">{money(subtotalOf(lines))}</span><span className="grid size-6 place-items-center rounded-full bg-sun text-sm text-ink tabular-nums">{count}</span></> : 'Basket'}
            </button>
          </>
        )}
      </div>
    </header>
  )
}

function TabBar({ hideBasket }: { hideBasket: boolean }) {
  const count = useCartCount()
  const lines = useCart((s) => s.lines)
  const set = useUi((s) => s.set)
  const { active } = useOrderHistory()
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 md:hidden">
      {count > 0 && !hideBasket && (
        <button type="button" onClick={() => set({ cartOpen: true })} className="anim-rise mx-3 mb-2 flex h-13 w-[calc(100%-1.5rem)] items-center gap-3 rounded-full bg-cobalt px-5 font-semibold text-white shadow-lg">
          <span className="grid size-7 place-items-center rounded-full bg-sun text-sm text-ink tabular-nums">{count}</span>View basket<span className="ml-auto tabular-nums">{money(subtotalOf(lines))}</span>
        </button>
      )}
      <nav aria-label="Main" className="grid grid-cols-5 border-t border-line bg-card pb-[env(safe-area-inset-bottom)]">
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => cx('relative flex h-17 flex-col items-center justify-center gap-1 text-xs font-semibold', isActive ? 'text-cobalt' : 'text-muted')}>
            {({ isActive }) => (
              <>
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} aria-hidden />{label}
                {to === '/orders' && active.length > 0 && <span className="absolute top-3 left-[calc(50%+.6rem)] size-2.5 rounded-full border-2 border-card bg-pepper" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-card">
      <div className="wrap flex flex-col gap-6 py-8 text-[.9375rem] sm:flex-row sm:items-center">
        <div className="max-w-md">
          <Logo />
          <p className="mt-2 text-muted">A working demo for {market.city}. The kitchens are invented and no money moves.</p>
        </div>
        <nav aria-label="For partners" className="flex flex-wrap gap-x-6 gap-y-2 font-semibold sm:ml-auto">
          <Link to="/work/kitchen" className="hover:text-cobalt">Kitchen console</Link>
          <Link to="/work/rider" className="hover:text-cobalt">Rider console</Link>
        </nav>
      </div>
    </footer>
  )
}

function Toasts() {
  const { toasts, dismiss } = useUi()
  return (
    <div className="pointer-events-none fixed inset-x-0 top-20 z-[60] flex flex-col items-center gap-2 px-4" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={cx('anim-rise pointer-events-auto flex max-w-md items-center gap-2 rounded-2xl py-1.5 pr-1.5 pl-4 font-medium text-white shadow-lg', t.tone === 'error' ? 'bg-pepper' : 'bg-ink')}>
          <span className="py-1.5">{t.message}</span>
          {t.action ? (
            <button type="button" className="h-9 rounded-full px-3 font-semibold text-sun hover:bg-white/10" onClick={() => { t.action!.run(); dismiss(t.id) }}>{t.action.label}</button>
          ) : (
            <IconButton label="Dismiss" className="size-8 text-white hover:bg-white/15" onClick={() => dismiss(t.id)}>×</IconButton>
          )}
        </div>
      ))}
    </div>
  )
}
