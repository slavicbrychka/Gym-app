import { type ReactNode } from 'react'
import clsx from 'clsx'

type BadgeColor = 'red' | 'blue' | 'green' | 'orange' | 'purple' | 'gray' | 'teal'

interface BadgeProps {
  children: ReactNode
  color?: BadgeColor
  className?: string
}

const colorClasses: Record<BadgeColor, string> = {
  red: 'bg-red-500/20 text-red-400',
  blue: 'bg-blue-500/20 text-blue-400',
  green: 'bg-green-500/20 text-green-400',
  orange: 'bg-orange-500/20 text-orange-400',
  purple: 'bg-purple-500/20 text-purple-400',
  gray: 'bg-dark-500 text-gray-400',
  teal: 'bg-teal-500/20 text-teal-400',
}

export function Badge({ children, color = 'gray', className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        colorClasses[color],
        className
      )}
    >
      {children}
    </span>
  )
}
