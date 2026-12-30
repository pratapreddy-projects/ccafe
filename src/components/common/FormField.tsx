import { useId, type InputHTMLAttributes, type ReactNode, type Ref, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'
import { inputClasses } from '@/utils/styles'

interface FieldShellProps {
  id: string
  label: string
  error?: string
  hint?: ReactNode
  required?: boolean
  className?: string
  children: ReactNode
}

function FieldShell({ id, label, error, hint, required, className, children }: FieldShellProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-espresso-700">
        {label}
        {required && (
          <span className="ml-0.5 text-caramel-500" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-xs text-espresso-400">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

const describedBy = (id: string, error?: string, hint?: ReactNode): string | undefined =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: ReactNode
  leftIcon?: ReactNode
  containerClassName?: string
  ref?: Ref<HTMLInputElement>
}

export function TextField({ label, error, hint, leftIcon, containerClassName, className, id, required, ref, ...rest }: TextFieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} required={required} className={containerClassName}>
      <div className="relative">
        {leftIcon && (
          <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-espresso-400" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(fieldId, error, hint)}
          aria-required={required || undefined}
          className={inputClasses(Boolean(error), cn(leftIcon ? 'pl-11' : undefined, className))}
          {...rest}
        />
      </div>
    </FieldShell>
  )
}

interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string
  hint?: ReactNode
  containerClassName?: string
  ref?: Ref<HTMLTextAreaElement>
}

export function TextAreaField({ label, error, hint, containerClassName, className, id, required, ref, ...rest }: TextAreaFieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} required={required} className={containerClassName}>
      <textarea
        ref={ref}
        id={fieldId}
        rows={3}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, error, hint)}
        className={inputClasses(Boolean(error), cn('resize-none', className))}
        {...rest}
      />
    </FieldShell>
  )
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  error?: string
  hint?: ReactNode
  options: ReadonlyArray<{ value: string; label: string }>
  placeholder?: string
  containerClassName?: string
  ref?: Ref<HTMLSelectElement>
}

export function SelectField({
  label,
  error,
  hint,
  options,
  placeholder,
  containerClassName,
  className,
  id,
  required,
  ref,
  ...rest
}: SelectFieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} required={required} className={containerClassName}>
      <select
        ref={ref}
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, error, hint)}
        className={inputClasses(Boolean(error), cn('appearance-none bg-[length:16px] pr-10', className))}
        {...rest}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  )
}

interface CheckboxFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode
  description?: string
  ref?: Ref<HTMLInputElement>
}

export function CheckboxField({ label, description, className, id, ref, ...rest }: CheckboxFieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  return (
    <label htmlFor={fieldId} className={cn('flex cursor-pointer items-start gap-3', className)}>
      <input
        ref={ref}
        id={fieldId}
        type="checkbox"
        className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-beige-300 accent-espresso-800"
        {...rest}
      />
      <span className="text-sm">
        <span className="font-medium text-espresso-800">{label}</span>
        {description && <span className="block text-xs text-espresso-400">{description}</span>}
      </span>
    </label>
  )
}
