import { zodResolver } from '@hookform/resolvers/zod'
import { Lock, Mail, Smartphone, User } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { Button } from '@/components/common/Button'
import { CheckboxField, TextField } from '@/components/common/FormField'
import { clearAuthError, registerCustomer, selectAuthError, selectAuthStatus } from '@/features/auth/authSlice'
import { registerSchema, type RegisterFormValues } from '@/features/auth/authSchemas'
import { syncCart } from '@/features/cart/cartSlice'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useToast } from '@/hooks/useToast'
import { getRedirectPath } from '@/utils/navigation'
import { AuthLayout } from './AuthLayout'

export default function RegisterPage() {
  useDocumentTitle('Create account')
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const status = useAppSelector(selectAuthStatus)
  const error = useAppSelector(selectAuthError)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    defaultValues: { name: '', email: '', mobile: '', password: '', confirmPassword: '', acceptTerms: false },
  })

  useEffect(() => {
    dispatch(clearAuthError())
  }, [dispatch])

  const onSubmit = async ({ name, email, mobile, password }: RegisterFormValues) => {
    const result = await dispatch(registerCustomer({ name, email, mobile, password }))
    if (registerCustomer.fulfilled.match(result)) {
      void dispatch(syncCart())
      toast.success('Account created', 'Use code WELCOME10 for 10% off your first order.')
      navigate(getRedirectPath(location.state), { replace: true })
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="Join thousands of coffee lovers across Bengaluru.">
      {error && status === 'failed' && (
        <p role="alert" className="mb-5 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <TextField label="Full name" autoComplete="name" required leftIcon={<User className="h-4 w-4" />} error={errors.name?.message} {...register('name')} />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          required
          leftIcon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          {...register('email')}
        />
        <TextField
          label="Mobile number"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          maxLength={10}
          required
          leftIcon={<Smartphone className="h-4 w-4" />}
          error={errors.mobile?.message}
          {...register('mobile')}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="Password"
            type="password"
            autoComplete="new-password"
            required
            leftIcon={<Lock className="h-4 w-4" />}
            hint="8+ chars, upper, lower & number"
            error={errors.password?.message}
            {...register('password')}
          />
          <TextField
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            required
            leftIcon={<Lock className="h-4 w-4" />}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
        </div>
        <div>
          <CheckboxField label="I agree to the Terms of Service and Privacy Policy" {...register('acceptTerms')} />
          {errors.acceptTerms && (
            <p role="alert" className="mt-1 text-xs font-medium text-red-600">
              {errors.acceptTerms.message}
            </p>
          )}
        </div>
        <Button type="submit" size="lg" className="w-full" isLoading={status === 'loading'}>
          Create account
        </Button>
      </form>
      <p className="mt-8 text-center text-sm text-espresso-500">
        Already have an account?{' '}
        <Link to="/login" state={location.state} className="font-semibold text-caramel-600 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
