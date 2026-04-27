import { type ButtonHTMLAttributes } from 'react'
import clsx from 'clsx'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  fullWidth?: boolean
}

const variantClasses: Record<Variant, string> = {
  primary: 'bg-accent text-white hover:bg-accent-hover active:scale-95',
  secondary: 'bg-dark-500 text-white hover:bg-dark-600 active:scale-95 border border-dark-600',
  ghost: 'text-gray-300 hover:text-white hover:bg-dark-600 active:scale-95',
  danger: 'bg-red-600 text-white hover:bg-red-700 active:scale-95',
}

const sizeClasses: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-sm rounded-lg',
  md: 'px-4 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-3.5 text-base rounded-xl',
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        'font-semibold transition-all duration-150 flex items-center justify-center gap-2 select-none',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'w-full',
        props.disabled && 'opacity-40 cursor-not-allowed',
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
