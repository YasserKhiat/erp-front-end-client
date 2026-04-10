import { ReactNode } from 'react'
import { clsx } from 'clsx'
import { motion } from 'framer-motion'

interface BadgeProps {
  children: ReactNode
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'neutral'
  className?: string
}

export function Badge({ children, variant = 'primary', className }: BadgeProps) {
  const variantClasses = {
    primary: 'badge-primary',
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
    neutral: 'badge-neutral',
  }

  return (
    <span className={clsx(variantClasses[variant], className)}>
      {children}
    </span>
  )
}

export function LoadingSpinner() {
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      className="w-8 h-8 border-3 border-primary-500 border-t-transparent rounded-full"
    />
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx('skeleton animate-pulse', className)} />
}
