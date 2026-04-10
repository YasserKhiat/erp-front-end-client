export function currencyFormat(amount: number, currency = 'EUR'): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency,
  }).format(amount)
}

export function dateFormat(date: string | Date, format = 'PPP'): string {
  if (typeof date === 'string') {
    date = new Date(date)
  }
  return date.toLocaleDateString('fr-FR')
}

export function timeFormat(date: string | Date): string {
  if (typeof date === 'string') {
    date = new Date(date)
  }
  return date.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function trunc(str: string, length: number): string {
  return str.length > length ? str.substring(0, length) + '...' : str
}

export function getInitials(firstName?: string, lastName?: string): string {
  const first = firstName?.charAt(0).toUpperCase() || ''
  const last = lastName?.charAt(0).toUpperCase() || ''
  return (first + last).slice(0, 2)
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}
