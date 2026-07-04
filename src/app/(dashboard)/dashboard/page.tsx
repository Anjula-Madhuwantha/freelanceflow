import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { formatCurrency } from '@/lib/utils'
import {
  UsersIcon,
  FolderIcon,
  DocumentTextIcon,
  CurrencyDollarIcon,
} from '@heroicons/react/24/outline'
import Link from 'next/link'

async function getDashboardStats(userId: string) {
  const [
    totalClients,
    activeProjects,
    pendingInvoices,
    overdueInvoices,
    payments,
  ] = await Promise.all([
    prisma.client.count({ where: { userId, status: 'ACTIVE' } }),
    prisma.project.count({ where: { userId, status: 'IN_PROGRESS' } }),
    prisma.invoice.count({ where: { userId, status: { in: ['SENT', 'VIEWED', 'PARTIAL'] } } }),
    prisma.invoice.count({ where: { userId, status: 'OVERDUE' } }),
    prisma.payment.findMany({
      where: { invoice: { userId } },
      select: { amount: true, paidAt: true },
    }),
  ])

  const totalRevenue = payments.reduce((sum, p) => sum + Number(p.amount), 0)
  const currentMonth = new Date().getMonth()
  const monthlyRevenue = payments
    .filter((p) => new Date(p.paidAt).getMonth() === currentMonth)
    .reduce((sum, p) => sum + Number(p.amount), 0)

  return {
    totalClients,
    activeProjects,
    pendingInvoices,
    overdueInvoices,
    totalRevenue,
    monthlyRevenue,
  }
}

async function getRecentActivity(userId: string) {
  const [recentInvoices, recentProjects] = await Promise.all([
    prisma.invoice.findMany({
      where: { userId },
      include: { client: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.project.findMany({
      where: { userId },
      include: { client: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
  ])

  return { recentInvoices, recentProjects }
}

const statusColors: Record<string, string> = {
  PAID: 'bg-green-100 text-green-800',
  SENT: 'bg-blue-100 text-blue-800',
  DRAFT: 'bg-gray-100 text-gray-800',
  OVERDUE: 'bg-red-100 text-red-800',
  PARTIAL: 'bg-yellow-100 text-yellow-800',
  IN_PROGRESS: 'bg-blue-100 text-blue-800',
  COMPLETED: 'bg-green-100 text-green-800',
  NOT_STARTED: 'bg-gray-100 text-gray-800',
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  const userId = session!.user!.id as string

  const stats = await getDashboardStats(userId)
  const { recentInvoices, recentProjects } = await getRecentActivity(userId)

  const statCards = [
    {
      name: 'Active Clients',
      value: stats.totalClients,
      icon: UsersIcon,
      color: 'bg-blue-500',
      href: '/clients',
    },
    {
      name: 'Active Projects',
      value: stats.activeProjects,
      icon: FolderIcon,
      color: 'bg-purple-500',
      href: '/projects',
    },
    {
      name: 'Pending Invoices',
      value: stats.pendingInvoices,
      icon: DocumentTextIcon,
      color: 'bg-yellow-500',
      href: '/invoices',
    },
    {
      name: 'Monthly Revenue',
      value: formatCurrency(stats.monthlyRevenue),
      icon: CurrencyDollarIcon,
      color: 'bg-green-500',
      href: '/payments',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-500 mt-1">Welcome back! Here's what's happening.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <Link
            key={card.name}
            href={card.href}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{card.name}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
              </div>
              <div className={`${card.color} p-3 rounded-lg`}>
                <card.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Alerts */}
      {stats.overdueInvoices > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
          <span className="text-red-500 font-medium">⚠️</span>
          <p className="text-red-700 text-sm">
            You have <strong>{stats.overdueInvoices}</strong> overdue invoice(s).{' '}
            <Link href="/invoices?status=OVERDUE" className="underline">
              View them
            </Link>
          </p>
        </div>
      )}

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Invoices */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Recent Invoices</h3>
            <Link href="/invoices" className="text-sm text-indigo-600 hover:text-indigo-700">
              View all
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {recentInvoices.length === 0 ? (
              <p className="p-6 text-gray-500 text-sm text-center">No invoices yet</p>
            ) : (
              recentInvoices.map((invoice) => (
                <Link
                  key={invoice.id}
                  href={`/invoices/${invoice.id}`}
                  className="flex items-center justify-between p-4 hover:bg-gray-50"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">{invoice.invoiceNumber}</p>
                    <p className="text-xs text-gray-500">{invoice.client.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{formatCurrency(Number(invoice.total))}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[invoice.status]}`}>
                      {invoice.status}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Recent Projects */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Recent Projects</h3>
            <Link href="/projects" className="text-sm text-indigo-600 hover:text-indigo-700">
              View all
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {recentProjects.length === 0 ? (
              <p className="p-6 text-gray-500 text-sm text-center">No projects yet</p>
            ) : (
              recentProjects.map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="flex items-center justify-between p-4 hover:bg-gray-50"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">{project.title}</p>
                    <p className="text-xs text-gray-500">{project.client.name}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[project.status]}`}>
                    {project.status.replace('_', ' ')}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          {[
            { label: '+ New Client', href: '/clients/new', color: 'bg-blue-600' },
            { label: '+ New Project', href: '/projects/new', color: 'bg-purple-600' },
            { label: '+ New Proposal', href: '/proposals/new', color: 'bg-orange-600' },
            { label: '+ New Invoice', href: '/invoices/new', color: 'bg-green-600' },
          ].map((action) => (
            <Link
              key={action.label}
              href={action.href}
              className={`${action.color} text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity`}
            >
              {action.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}