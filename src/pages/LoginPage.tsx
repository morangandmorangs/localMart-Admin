import { useState, type FormEvent } from 'react'
import {
  AlertCircle,
  ChartColumn,
  Loader2,
  LockKeyhole,
  LogIn,
  Mail,
  Package,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { Navigate, useLocation } from 'react-router-dom'

import { useLoginMutation } from '@/store/services/authApi'
import { isApiError } from '@/config/apiConfig'
import BrandMark from '@/components/BrandMark'
import PasswordInput from '@/components/PasswordInput'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { markBrowserSession } from '@/lib/session'
import { selectToken } from '@/store/slice/authSlice'
import { useAppSelector } from '@/store/store'

/** What the admin panel covers, beside the sign-in form. */
const FEATURES = [
  { title: 'Users & Partners', text: 'Customers, merchants, farmers and delivery partners', Icon: Users },
  { title: 'Products & Orders', text: 'Listings, inventory and order management', Icon: Package },
  { title: 'Market Insights', text: 'Sales, demand and growth reports', Icon: ChartColumn },
  { title: 'Platform Control', text: 'Settings, approvals and operations', Icon: Settings },
]

/** The form's fields: taller than the app's default inputs, as in the mockup. */
const FIELD = 'h-13 rounded-xl px-1 text-base [&_input]:text-base'

/**
 * Where to go after signing in: the page RequireAuth was guarding, if it is
 * a path in this app, else the dashboard.
 */
const returnPath = (state: unknown): string => {
  const from: unknown =
    typeof state === 'object' && state !== null ? Reflect.get(state, 'from') : undefined
  return typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : '/'
}

/**
 * Signs an admin in against localMart-BE (POST /api/admin/auth/login).
 * The page has its own green-and-lime palette (.login-theme in index.css);
 * signed-in pages keep the app theme.
 */
export default function LoginPage() {
  const token = useAppSelector(selectToken)
  const location = useLocation()
  const [login, { isLoading }] = useLoginMutation()
  const [error, setError] = useState<string | null>(null)
  const [remember, setRemember] = useState(true)

  // Signed in (just now, or already): on to where they were going.
  if (token) return <Navigate to={returnPath(location.state)} replace />

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setError(null)
    try {
      await login({
        email: String(form.get('email') ?? ''),
        password: String(form.get('password') ?? ''),
        remember,
      }).unwrap()
      if (!remember) markBrowserSession()
    } catch (err) {
      setError(isApiError(err) ? err.message : 'Sign-in failed. Try again.')
    }
  }

  return (
    <main className="login-theme relative isolate min-h-svh overflow-hidden bg-background text-foreground">
      {/* Scenery: tea gardens at sunrise bottom-left, a lime glow and arc behind the card. */}
      <img
        src="/login-landscape.jpg"
        alt=""
        width={822}
        height={290}
        className="pointer-events-none absolute bottom-0 left-0 -z-10 w-[min(60rem,62vw)] mask-[linear-gradient(to_right,#000_55%,transparent),linear-gradient(to_top,#000_60%,transparent)] mask-intersect max-lg:w-full max-lg:opacity-50"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -right-40 -z-10 size-[44rem] rounded-full bg-radial from-primary/12 to-transparent to-70%"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-[30rem] -bottom-[44rem] -z-10 size-[80rem] rounded-full border border-primary/15"
      />

      <div className="mx-auto grid min-h-svh max-w-7xl content-center gap-x-16 gap-y-10 px-6 py-8 sm:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:content-start lg:py-14">
        <header className="flex items-center gap-3 lg:col-span-2">
          <BrandMark className="size-11" />
          <span className="text-3xl font-semibold tracking-tight">Local Mart</span>
          <span className="rounded-md border-2 border-primary px-2 py-0.5 text-lg leading-tight font-semibold text-primary">
            Admin
          </span>
        </header>

        <section className="order-2 self-center lg:order-1" aria-labelledby="login-hero-title">
          <h1
            id="login-hero-title"
            className="text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl xl:text-6xl"
          >
            Manage the
            <br />
            Local Mart <span className="text-primary">Network</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground sm:text-xl">
            A unified admin panel to manage customers, merchants, farmers, products, orders and
            deliveries across your local market.
          </p>

          <ul className="mt-10 grid max-w-2xl gap-x-8 gap-y-7 sm:grid-cols-2">
            {FEATURES.map(({ title, text, Icon }) => (
              <li key={title} className="flex items-start gap-4">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary ring-1 ring-primary/15">
                  <Icon className="size-6" aria-hidden />
                </span>
                <span>
                  <span className="block text-lg font-semibold">{title}</span>
                  <span className="block text-sm text-muted-foreground">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section
          className="order-1 self-center rounded-3xl border border-card-border bg-card/80 p-7 shadow-2xl shadow-black/40 backdrop-blur-md sm:p-10 lg:order-2"
          aria-labelledby="login-title"
        >
          <BrandMark className="size-12" />
          <h2 id="login-title" className="mt-4 text-3xl font-semibold tracking-tight">
            Local Mart Admin
          </h2>
          <p className="mt-1 text-lg text-muted-foreground">Sign in to your admin account</p>

          <form className="mt-8 grid gap-5" onSubmit={onSubmit}>
            <div className="grid gap-2">
              <Label htmlFor="email" className="sr-only">
                Email address
              </Label>
              <InputGroup className={FIELD}>
                <InputGroupAddon>
                  <Mail className="size-5 text-primary" aria-hidden />
                </InputGroupAddon>
                <InputGroupInput
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Email address"
                  autoComplete="username"
                  required
                />
              </InputGroup>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="password" className="sr-only">
                Password
              </Label>
              <PasswordInput
                id="password"
                name="password"
                placeholder="Password"
                autoComplete="current-password"
                required
                groupClassName={FIELD}
                icon={<LockKeyhole className="size-5 text-primary" aria-hidden />}
              />
            </div>

            <Label className="w-fit cursor-pointer gap-3 text-base font-normal">
              <Checkbox
                checked={remember}
                onCheckedChange={(checked) => setRemember(checked)}
                className="size-5"
              />
              Remember me
            </Label>

            {error && (
              <Alert variant="destructive">
                <AlertCircle aria-hidden />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="mt-1 h-14 rounded-xl bg-linear-to-r from-primary to-[#7DE853] text-lg font-semibold hover:from-primary/90 hover:to-[#7DE853]/90 [&_svg:not([class*='size-'])]:size-5"
            >
              {isLoading ? <Loader2 className="animate-spin" aria-hidden /> : <LogIn aria-hidden />}
              Sign in
            </Button>
          </form>

          <p className="mt-10 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="size-4" aria-hidden />
            Secure admin access for Local Mart
          </p>
        </section>
      </div>
    </main>
  )
}
