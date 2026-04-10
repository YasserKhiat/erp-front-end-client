import { InputHTMLAttributes, ReactNode } from 'react'
import { clsx } from 'clsx'
import { motion } from 'framer-motion'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
  icon?: ReactNode
  fullWidth?: boolean
}

export function Input({
  label,
  error,
  helperText,
  icon,
  fullWidth = true,
  className,
  ...props
}: InputProps) {
  return (
    <div className={clsx(fullWidth && 'w-full')}>
      {label && (
        <label className="block text-sm font-medium text-neutral-700 mb-2">
          {label}
        </label>
      )}

      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400">
            {icon}
          </div>
        )}

        <input
          className={clsx(
            'input-field w-full',
            icon && 'pl-10',
            error && 'border-red-500 ring-2 ring-red-500/10',
            className
          )}
          {...props}
        />
      </div>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-red-500 mt-1"
        >
          {error}
        </motion.p>
      )}

      {helperText && !error && (
        <p className="text-sm text-neutral-400 mt-1">{helperText}</p>
      )}
    </div>
  )
}
