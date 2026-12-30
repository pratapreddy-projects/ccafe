import { zodResolver } from '@hookform/resolvers/zod'
import { KeyRound, Lock, Mail, Smartphone } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { Button } from '@/components/common/Button'
import { TextField } from '@/components/common/FormField'
import { env } from '@/config/env'
import { DEMO_CREDENTIALS } from '@/data/users'
import {
  clearAuthError,
  loginWithEmail,
  loginWithGoogle,
  requestOtp,
  resetOtp,
  selectAuthError,
  selectAuthStatus,
  selectOtpState,
  verifyOtp,
} from '@/features/auth/authSlice'
import {
  loginSchema,
  otpRequestSchema,
  otpVerifySchema,
  type LoginFormValues,
  type OtpRequestFormValues,
  type OtpVerifyFormValues,
} from '@/features/auth/authSchemas'
import type { AuthSession } from '@/features/auth/authTypes'
import { syncCart } from '@/features/cart/cartSlice'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useToast } from '@/hooks/useToast'
import { cn } from '@/utils/cn'
import { maskMobile } from '@/utils/format'
import { getRedirectPath } from '@/utils/navigation'
import { AuthLayout } from './AuthLayout'
import { GoogleButton } from './GoogleButton'

type Tab = 'email' | 'otp'
const RESEND_SECONDS = 30

function useAuthSuccess() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  return (session: AuthSession) => {
    void dispatch(syncCart())
    toast.success(`Welcome, ${session.user.name.split(' ')[0]}!`, 'You are now signed in.')
    const fallback = session.user.role === 'admin' ? '/admin' : '/'
    navigate(getRedirectPath(location.state, fallback), { replace: true })
  }
}

function EmailLoginForm() {
  const dispatch = useAppDispatch()
  const status = useAppSelector(selectAuthStatus)
  const onSuccess = useAuthSuccess()
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } })

  const onSubmit = async (values: LoginFormValues) => {
    const result = await dispatch(loginWithEmail(values))
    if (loginWithEmail.fulfilled.match(result)) onSuccess(result.payload)
  }

  const fillDemo = (kind: keyof typeof DEMO_CREDENTIALS) => {
    setValue('email', DEMO_CREDENTIALS[kind].email, { shouldValidate: true })
    setValue('password', DEMO_CREDENTIALS[kind].password, { shouldValidate: true })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <TextField label="Email" type="email" autoComplete="email" leftIcon={<Mail className="h-4 w-4" />} error={errors.email?.message} {...register('email')} />
      <TextField
        label="Password"
        type="password"
        autoComplete="current-password"
        leftIcon={<Lock className="h-4 w-4" />}
        error={errors.password?.message}
        {...register('password')}
      />
      <Button type="submit" size="lg" className="w-full" isLoading={status === 'loading'}>
        Sign in
      </Button>
      {env.isMockApi && (
        <div className="rounded-2xl border border-dashed border-beige-300 bg-cream-50 p-4 text-xs text-espresso-500">
          <p className="mb-2 font-semibold text-espresso-700">Demo accounts</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => fillDemo('customer')}>
              Use customer demo
            </Button>
            <Button size="sm" variant="outline" onClick={() => fillDemo('admin')}>
              Use admin demo
            </Button>
          </div>
        </div>
      )}
    </form>
  )
}

function OtpLoginForm() {
  const dispatch = useAppDispatch()
  const toast = useToast()
  const otpState = useAppSelector(selectOtpState)
  const status = useAppSelector(selectAuthStatus)
  const onSuccess = useAuthSuccess()
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [pendingName, setPendingName] = useState('')

  const requestForm = useForm<OtpRequestFormValues>({ resolver: zodResolver(otpRequestSchema), defaultValues: { mobile: '', name: '' } })
  const verifyForm = useForm<OtpVerifyFormValues>({ resolver: zodResolver(otpVerifySchema), defaultValues: { otp: '' } })

  useEffect(() => {
    if (secondsLeft <= 0) return undefined
    const timer = window.setTimeout(() => setSecondsLeft((value) => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [secondsLeft])

  const sendOtp = async (values: OtpRequestFormValues) => {
    const result = await dispatch(requestOtp({ mobile: values.mobile }))
    if (requestOtp.fulfilled.match(result)) {
      setPendingName(values.name)
      setSecondsLeft(RESEND_SECONDS)
      verifyForm.reset({ otp: '' })
      toast.info(
        `OTP sent to ${maskMobile(values.mobile)}`,
        result.payload.demoOtp ? `Demo mode — your code is ${result.payload.demoOtp}` : 'It expires in 5 minutes.',
      )
    }
  }

  const submitOtp = async ({ otp }: OtpVerifyFormValues) => {
    if (!otpState.mobile) return
    const result = await dispatch(verifyOtp({ mobile: otpState.mobile, otp, name: pendingName || undefined }))
    if (verifyOtp.fulfilled.match(result)) onSuccess(result.payload)
  }

  if (otpState.status === 'succeeded' && otpState.mobile) {
    return (
      <form onSubmit={verifyForm.handleSubmit(submitOtp)} noValidate className="space-y-5">
        <p className="text-sm text-espresso-600">
          Enter the 6-digit code sent to <strong>+91 {maskMobile(otpState.mobile)}</strong>.
        </p>
        <TextField
          label="One-time password"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          leftIcon={<KeyRound className="h-4 w-4" />}
          className="tracking-[0.5em]"
          error={verifyForm.formState.errors.otp?.message}
          {...verifyForm.register('otp')}
        />
        <Button type="submit" size="lg" className="w-full" isLoading={status === 'loading'}>
          Verify & sign in
        </Button>
        <div className="flex items-center justify-between text-sm">
          <button type="button" className="text-espresso-500 hover:text-espresso-900" onClick={() => dispatch(resetOtp())}>
            Change number
          </button>
          <button
            type="button"
            disabled={secondsLeft > 0 || otpState.status !== 'succeeded'}
            onClick={() => void sendOtp({ mobile: otpState.mobile ?? '', name: pendingName })}
            className="font-medium text-caramel-600 disabled:text-espresso-300"
          >
            {secondsLeft > 0 ? `Resend in ${secondsLeft}s` : 'Resend OTP'}
          </button>
        </div>
      </form>
    )
  }

  return (
    <form onSubmit={requestForm.handleSubmit(sendOtp)} noValidate className="space-y-5">
      <TextField
        label="Mobile number"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        maxLength={10}
        leftIcon={<Smartphone className="h-4 w-4" />}
        hint="We'll send a one-time password by SMS"
        error={requestForm.formState.errors.mobile?.message}
        {...requestForm.register('mobile')}
      />
      <TextField
        label="Your name (new customers)"
        autoComplete="name"
        error={requestForm.formState.errors.name?.message}
        {...requestForm.register('name')}
      />
      <Button type="submit" size="lg" className="w-full" isLoading={otpState.status === 'loading'}>
        Send OTP
      </Button>
    </form>
  )
}

export default function LoginPage() {
  useDocumentTitle('Sign in')
  const dispatch = useAppDispatch()
  const location = useLocation()
  const error = useAppSelector(selectAuthError)
  const status = useAppSelector(selectAuthStatus)
  const onSuccess = useAuthSuccess()
  const [tab, setTab] = useState<Tab>('email')
  const [googleLoading, setGoogleLoading] = useState(false)

  useEffect(() => {
    dispatch(clearAuthError())
    dispatch(resetOtp())
  }, [dispatch])

  const selectTab = (next: Tab) => {
    setTab(next)
    dispatch(clearAuthError())
    dispatch(resetOtp())
  }

  const handleGoogle = async () => {
    setGoogleLoading(true)
    const result = await dispatch(loginWithGoogle())
    setGoogleLoading(false)
    if (loginWithGoogle.fulfilled.match(result)) onSuccess(result.payload)
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to order, track and save your favourites.">
      <div role="tablist" aria-label="Sign-in method" className="mb-6 grid grid-cols-2 rounded-full bg-beige-100 p-1">
        {(
          [
            ['email', 'Email & password'],
            ['otp', 'Mobile OTP'],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={tab === value}
            onClick={() => selectTab(value)}
            className={cn(
              'rounded-full py-2.5 text-sm font-semibold transition',
              tab === value ? 'bg-espresso-900 text-cream-50 shadow-soft' : 'text-espresso-600 hover:text-espresso-900',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {error && status === 'failed' && (
        <p role="alert" className="mb-5 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}

      <div role="tabpanel">{tab === 'email' ? <EmailLoginForm /> : <OtpLoginForm />}</div>

      <div className="my-8 flex items-center gap-4 text-xs text-espresso-400">
        <span className="h-px flex-1 bg-beige-300" /> OR <span className="h-px flex-1 bg-beige-300" />
      </div>
      <GoogleButton onClick={() => void handleGoogle()} isLoading={googleLoading} />

      <p className="mt-8 text-center text-sm text-espresso-500">
        New to Velvet Bean?{' '}
        <Link to="/register" state={location.state} className="font-semibold text-caramel-600 hover:underline">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  )
}
