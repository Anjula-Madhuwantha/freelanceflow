import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount)
}

export function formatDate(date: Date | string): string {
  return format(new Date(date), 'MMM dd, yyyy')
}

export function generateInvoiceNumber(): string {
  const prefix = 'INV'
  const timestamp = Date.now().toString().slice(-6)
  const random = Math.floor(Math.random() * 100).toString().padStart(2, '0')
  return `${prefix}-${timestamp}-${random}`
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    ACTIVE: 'green',
    INACTIVE: 'gray',
    BLOCKED: 'red',
    DRAFT: 'gray',
    SENT: 'blue',
    VIEWED: 'yellow',
    ACCEPTED: 'green',
    REJECTED: 'red',
    EXPIRED: 'orange',
    NOT_STARTED: 'gray',
    IN_PROGRESS: 'blue',
    ON_HOLD: 'yellow',
    COMPLETED: 'green',
    CANCELLED: 'red',
    PAID: 'green',
    PARTIAL: 'yellow',
    OVERDUE: 'red',
  }
  return colors[status] || 'gray'
}