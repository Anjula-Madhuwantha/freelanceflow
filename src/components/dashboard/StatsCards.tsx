import {
  UsersIcon,
  FolderIcon,
  DocumentTextIcon,
  CurrencyDollarIcon,
  ExclamationCircleIcon,
  ClockIcon,
} from '@heroicons/react/24/outline'
import { formatCurrency } from '@/lib/utils'
import Link from 'next/link'

interface Props {
  summary: {
    totalClients: number
    activeProjects: number
    pendingInvoices: number
    overdueInvoices: number
    totalRevenue: number
  }
}

export default function StatsCards({ summary }: Props) {
  const cards = [
    {
      label: 'Active Clients',
      value: summary.totalClients,
      icon: UsersIcon,
      bg: 'bg-blue-500',
      light: 'bg-blue-50',
      text: 'text-blue-600',
      href: '/clients',
    },
    {
      label: 'Active Projects',
      value: summary.activeProjects,
      icon: FolderIcon,
      bg: 'bg-purple-500',
      light: 'bg-purple-50',
      text: 'text-purple-600',
      href: '/projects',
    },
    {
      label: 'Pending Invoices',
      value: summary.pendingInvoices,
      icon: ClockIcon,
      bg: 'bg-yellow-500',
      light: 'bg-yellow-50',
      text: 'text-yellow-600',
      href: '/invoices',
    },
    {
      label: 'Overdue',
      value: summary.overdueInvoices,
      icon: ExclamationCircleIcon,
      bg: 'bg-red-500',
      light: 'bg-red-50',
      text: 'text-red-600',
      href: '/invoices?status=OVERDUE',
    },
    {
      label: 'Total Revenue',
      value: formatCurrency(summary.totalRevenue),
      icon: CurrencyDollarIcon,
      bg: 'bg-green-500',
      light: 'bg-green-50',
      text: 'text-green-600',
      href: '/payments',
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
      {cards.map((card) => (
        <Link
          key={card.label}
          href={card.href}
          className={`${card.light} rounded-xl p-5 border border-transparent hover:border-gray-200 transition-all group`}
        >
          <div className={`${card.bg} w-10 h-10 rounded-lg flex items-center justify-center mb-3`}>
            <card.icon className="w-5 h-5 text-white" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{card.value}</p>
          <p className={`text-sm font-medium ${card.text} mt-0.5`}>{card.label}</p>
        </Link>
      ))}
    </div>
  )
}