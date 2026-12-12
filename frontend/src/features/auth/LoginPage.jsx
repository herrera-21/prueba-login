import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useLocation, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import {
  AlertCircle,
  ArrowRight,
  Boxes,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from 'lucide-react'
import { toast } from 'sonner'
import { getApiErrorMessage } from '../../api/client.js'
import { useAuth } from '../../auth/useAuth.js'
import { Logo } from '../../components/layout/Logo.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Field } from '../../components/ui/Field.jsx'
import { Input } from '../../components/ui/Input.jsx'

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'El correo electrónico es obligatorio.')
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Ingresa un correo electrónico válido.'),
  password: z.string().min(1, 'La contraseña es obligatoria.'),
})

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [serverError, setServerError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
    mode: 'onTouched',
  })

  const requestedPath = location.state?.from
  const redirectTo =
    typeof requestedPath === 'string' &&
    requestedPath.startsWith('/') &&
    !requestedPath.startsWith('//')
      ? requestedPath
      : '/productos'

  async function onSubmit(values) {
    setServerError('')

    try {
      const user = await login(values.email, values.password)
      const firstName = user.fullName?.split(' ')[0] || 'de nuevo'
      toast.success(`Bienvenido, ${firstName}.`)
      navigate(redirectTo, { replace: true })
    } catch (error) {
      const status = error.response?.status

      if (status === 401) {
        setServerError('El correo electrónico o la contraseña no son correctos.')
      } else if (status === 429) {
        setServerError(
          'Se realizaron demasiados intentos. Espera un minuto e inténtalo de nuevo.',
        )
      } else {
        setServerError(getApiErrorMessage(error))
      }
    }
  }

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="auth-grid absolute inset-0 opacity-70" aria-hidden="true" />
        <div
          className="absolute -left-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-slate-600/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-40 -right-24 h-[30rem] w-[30rem] rounded-full bg-sky-500/10 blur-3xl"
          aria-hidden="true"
        />
        <Boxes
          className="pointer-events-none absolute -bottom-20 -right-20 h-96 w-96 -rotate-6 text-white/[0.035]"
          strokeWidth={1}
          aria-hidden="true"
        />

        <div className="relative">
          <Logo variant="light" />
        </div>

        <div className="relative max-w-xl py-12">
          <h1 className="max-w-lg text-balance text-[2.75rem] font-semibold leading-[1.08] tracking-tight xl:text-[3.25rem]">
            Aplicación de inventario
          </h1>
          <div
            className="mt-7 h-1 w-14 rounded-full bg-gradient-to-r from-slate-400 to-slate-600 shadow-lg shadow-slate-900/50"
            aria-hidden="true"
          />
        </div>

        <div className="relative flex items-center gap-2 text-[11px] font-medium text-slate-400">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Sesión protegida con JWT · Expira en 60 minutos
        </div>
      </aside>

      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-10 sm:px-8">
        <div className="w-full max-w-md animate-slide-up">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-card sm:p-9">
            <div className="mb-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 ring-1 ring-inset ring-slate-600/20">
                <LockKeyhole className="h-3 w-3" aria-hidden="true" />
                Acceso seguro
              </span>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
                Iniciar sesión
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Ingresa con tu cuenta para administrar el inventario.
              </p>
            </div>

            <form
              className="space-y-5"
              onSubmit={handleSubmit(onSubmit)}
              noValidate
            >
              {serverError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <p className="leading-5">{serverError}</p>
                </div>
              )}

              <Field
                label="Correo electrónico"
                htmlFor="email"
                error={errors.email?.message}
                required
              >
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-required="true"
                  placeholder="tu@empresa.com"
                  icon={Mail}
                  invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  data-autofocus
                  {...register('email')}
                />
              </Field>

              <Field
                label="Contraseña"
                htmlFor="password"
                error={errors.password?.message}
                required
              >
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    icon={KeyRound}
                    className="pr-11"
                    aria-required="true"
                    invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? 'password-error' : undefined
                    }
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-500/30"
                    aria-label={
                      showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </Field>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                isLoading={isSubmitting}
              >
                {isSubmitting ? 'Ingresando...' : 'Entrar al panel'}
                {!isSubmitting && (
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                )}
              </Button>
            </form>

            <div className="mt-6 flex items-center justify-center gap-1.5 border-t border-slate-100 pt-5 text-[11px] font-medium text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Acceso restringido a personal autorizado.
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            Prueba técnica · .NET 10 + React 19
          </p>
        </div>
      </main>
    </div>
  )
}
