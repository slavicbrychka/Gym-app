import { type InputHTMLAttributes } from 'react'
import clsx from 'clsx'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export function Input({ label, error, className, ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && <label className="text-sm font-medium text-gray-300">{label}</label>}
      <input
        className={clsx(
          'bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white placeholder-gray-500',
          'focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 transition-colors',
          'text-sm',
          error && 'border-red-500',
          className
        )}
        {...props}
      />
      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  )
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
}

export function Select({ label, className, children, ...props }: SelectProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && <label className="text-sm font-medium text-gray-300">{label}</label>}
      <select
        className={clsx(
          'bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white',
          'focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 transition-colors',
          'text-sm appearance-none',
          className
        )}
        {...props}
      >
        {children}
      </select>
    </div>
  )
}

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
}

export function TextArea({ label, className, ...props }: TextAreaProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && <label className="text-sm font-medium text-gray-300">{label}</label>}
      <textarea
        className={clsx(
          'bg-dark-600 border border-dark-500 rounded-xl px-3 py-2.5 text-white placeholder-gray-500',
          'focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 transition-colors',
          'text-sm resize-none',
          className
        )}
        {...props}
      />
    </div>
  )
}
