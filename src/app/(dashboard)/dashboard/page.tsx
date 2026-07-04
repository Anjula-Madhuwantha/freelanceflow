import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import StatsCards from '@/components/dashboard/StatsCards'
import RevenueChart from '@/components/dashboard/RevenueChart'
import InvoiceStatusChart from '@/components/dashboard/InvoiceStatusChart'
import PlatformChart from '@/components/dashboard/PlatformChart'
import TopClientsChart from '@/components/dashboard/TopClientsChart'
import { prisma } from '@/lib/prisma'
import { startOfMonth, endOfMonth, subMonths, format } from 'date-fns'
import Link from 'next/link'
import { formatCurrency, formatDate } from '@/lib/utils'

async function getDashboardData(userId: string) {
  const monthlyRevenue = await Promise.all(
    Array.from({ length: 6 }, (_, i) => {
      const date = subMonths(new Date(), 5 - i)
      return prisma.payment
        .aggregate({
          where: {
            invoice: { userId },
            paidAt: { gte: startOfMonth(date), lte: endOfMonth(date) },
          },
          _sum: { amount: true },
        })
        .then((r) => ({
          month: format(date, 'MMM'),
          revenue: Number(r._sum.amount || 0),
        }))
    })
  )

  const [
    invoicesByStatus,
    projectsByStatus,
    clientsByPlatform,
    recentInvoices,
    recentPayments,
    totalClients,
    activeProjects,
    pendingInvoices,
    overdueInvoices,
    totalRevenueResult,
  ] = await Promise.all([
    prisma.invoice.groupBy({ by: ['status'], where: { userId }, _count: true }),
    prisma.project.groupBy({ by: ['status'], where: { userId }, _count: true }),
    prisma.client.groupBy({ by: ['platform'], where: { userId }, _count: true }),
    prisma.invoice.findMany({
      where: { userId },
      include: { client: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.payment.findMany({
      where: { invoice: { userId } },
      include: { invoice: { include: { client: { select: { name: true } } } } },
      orderBy: { paidAt: 'desc' },
      take: 5,
    }),
    prisma.client.count({ where: { userId, status: 'ACTIVE' } }),
    prisma.project.count({ where: { userId, status: 'IN_PROGRESS' } }),
    prisma.invoice.count({ where: { userId, status: { in: ['SENT', 'VIEWED', 'PARTIAL'] } } }),
    prisma.invoice.count({ where: { userId, status: 'OVERDUE' } }),
    prisma.payment.aggregate({ where: { invoice: { userId } }, _sum: { amount: true } }),
  ])

  const allClients = await prisma.client.findMany({
    where: { userId },
    include: { invoices: { include: { payments: true } } },
  })

  const topClients = allClients
    .map((c) => ({
      name: c.name,
      revenue: c.invoices.reduce(
        (sum, inv) => sum + inv.payments.reduce((s, p) => s + Number(p.amount), 0),
        0
      ),
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5)

  return {
    monthlyRevenue,
    invoicesByStatus: invoicesByStatus.map((i) => ({ status: i.status, count: i._count })),
    projectsByStatus: projectsByStatus.map((p) => ({ status: p.status, count: p._count })),
    clientsByPlatform: clientsByPlatform.map((c) => ({ platform: c.platform, count: c._count })),
    topClients,
    recentInvoices,
    recentPayments,
    summary: {
      totalClients,
      activeProjects,
      pendingInvoices,
      overdueInvoices,
      totalRevenue: Number(totalRevenueResult._sum.amount || 0),
    },
  }
}

const invoiceStatusColors: Record<string, string> = {
  PAID: 'bg-green-100 text-green-700',
  SENT: 'bg-blue-100 text-blue-700',
  DRAFT: 'bg-gray-100 text-gray-700',
  OVERDUE: 'bg-red-100 text-red-700',
  PARTIAL: 'bg-yellow-100 text-yellow-700',
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  const userId = session!.user!.id as string
  const data = await getDashboardData(userId)

  return (
    <div className="space-y-6">

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
          <p className="text-gray-500 text-sm mt-1">
            Welcome back, {session?.user?.name}! Here's your overview.
          </p>
        </div>
        <div className="flex gap-2">
          {[
            { label: '+ Client', href: '/clients/new', color: 'bg-blue-600' },
            { label: '+ Invoice', href: '/invoices/new', color: 'bg-indigo-600' },
          ].map((btn) => (
            <Link
              key={btn.label}
              href={btn.href}
              className={`${btn.color} text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90`}
            >
              {btn.label}
            </Link>
          ))}
        </div>
      </div>

      <StatsCards summary={data.summary} />

      {data.summary.overdueInvoices > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl">⚠️</span>
            <div>
              <p className="text-red-800 font-medium text-sm">
                {data.summary.overdueInvoices} overdue invoice(s) need attention
              </p>
              <p className="text-red-600 text-xs mt-0.5">
                Follow up with clients to ensure timely payment
              </p>
            </div>
          </div>
          <Link
            href="/invoices?status=OVERDUE"
            className="text-sm bg-red-600 text-white px-3 py-1.5 rounded-lg hover:bg-red-700"
          >
            View All
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RevenueChart data={data.monthlyRevenue} />
        </div>
        <InvoiceStatusChart data={data.invoicesByStatus} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PlatformChart data={data.clientsByPlatform} />
        <TopClientsChart data={data.topClients} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-5 border-b border-gray-100 flex justify-between items-center">
            <h3 className="font-semibold text-gray-900">Recent Invoices</h3>
            <Link href="/invoices" className="text-xs text-indigo-600 hover:underline">
              View all
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {data.recentInvoices.length === 0 ? (
              <p className="p-6 text-center text-sm text-gray-400">No invoices yet</p>
            ) : (
              data.recentInvoices.map((inv) => (
                <Link
                  key={inv.id}
                  href={`/invoices/${inv.id}`}
                  className="flex items-center justify-between px-5 py-3.5 hover:bg-gray-50 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">{inv.invoiceNumber}</p>
                    <p className="text-xs text-gray-500">{inv.client.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{formatCurrency(Number(inv.total))}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${invoiceStatusColors[inv.status] || 'bg-gray-100 text-gray-700'}`}>
                      {inv.status}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-5 border-b border-gray-100 flex justify-between items-center">
            <h3 className="font-semibold text-gray-900">Recent Payments</h3>
            <Link href="/payments" className="text-xs text-indigo-600 hover:underline">
              View all
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {data.recentPayments.length === 0 ? (
              <p className="p-6 text-center text-sm text-gray-400">No payments yet</p>
            ) : (
              data.recentPayments.map((payment) => (
                <div key={payment.id} className="flex items-center justify-between px-5 py-3.5">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {payment.invoice.client.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {payment.method} · {formatDate(payment.paidAt)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-green-600">
                    +{formatCurrency(Number(payment.amount))}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}