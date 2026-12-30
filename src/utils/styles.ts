import { cn } from './cn'

export type ButtonVariant = 'primary' | 'dark' | 'outline' | 'outline-light' | 'ghost' | 'danger' | 'link'
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon'

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-linear-to-r from-gold-400 to-caramel-400 text-espresso-950 shadow-gold hover:from-gold-300 hover:to-caramel-300',
  dark: 'bg-espresso-900 text-cream-100 hover:bg-espresso-800 shadow-soft',
  outline: 'border border-espresso-300 text-espresso-800 hover:border-espresso-800 hover:bg-espresso-900 hover:text-cream-100',
  'outline-light': 'border border-cream-100/50 text-cream-50 backdrop-blur-sm hover:bg-cream-50 hover:text-espresso-900',
  ghost: 'text-espresso-700 hover:bg-beige-100',
  danger: 'bg-red-700 text-white hover:bg-red-800',
  link: 'text-caramel-600 underline-offset-4 hover:underline px-0! h-auto!',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-6 text-sm',
  lg: 'h-14 px-8 text-base',
  icon: 'h-10 w-10',
}

export const buttonClasses = (variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string): string =>
  cn(
    'inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-wide transition-all duration-300',
    'disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98]',
    VARIANTS[variant],
    SIZES[size],
    className,
  )

export const inputClasses = (hasError: boolean, className?: string): string =>
  cn(
    'w-full rounded-2xl border bg-cream-50 px-4 py-3 text-sm text-espresso-900 placeholder:text-espresso-300',
    'transition focus:outline-none focus:ring-2 focus:ring-gold-400/60',
    hasError ? 'border-red-400 focus:border-red-500' : 'border-beige-300 focus:border-gold-500',
    className,
  )
