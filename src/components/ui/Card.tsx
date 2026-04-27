import { type ReactNode } from 'react'
import clsx from 'clsx'

interface CardProps {
  children: ReactNode
  className?: string
  onClick?: () => void
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

const paddingClasses = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-5',
}

export function Card({ children, className, onClick, padding = 'md' }: CardProps) {
  return (
    <div
      className={clsx(
        'bg-dark-700 rounded-2xl',
        paddingClasses[padding],
        onClick && 'cursor-pointer hover:bg-dark-600 transition-colors active:scale-[0.98]',
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  )
}
