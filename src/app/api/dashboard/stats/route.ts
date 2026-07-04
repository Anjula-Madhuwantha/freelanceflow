import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { startOfMonth, endOfMonth, subMonths, format } from 'date-fns'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = session.user.id

    const monthlyRevenue = await Promise.all(
      Array.from({ length: 6 }, (_, i) => {
        const date = subMonths(new Date(), 5 - i)
        const start = startOfMonth(date)
        const end = endOfMonth(date)
        return prisma.payment.aggregate({
          where: {
            invoice: { userId },
            paidAt: { gte: start, lte: end },
          },
          _sum: { amount: true },
        }).then((result) => ({
          month: format(date, 'MMM'),
          revenue: Number(result._sum.amount || 0),
        }))
      })
    )

    const invoicesByStatus = await prisma.invoice.groupBy({
      by: ['status'],
      where: { userId },
      _count: true,
    })

    const projectsByStatus = await prisma.project.groupBy({
      by: ['status'],
      where: { userId },
      _count: true,
    })

    const clientsByPlatform = await prisma.client.groupBy({
      by: ['platform'],
      where: { userId },
      _count: true,
    })

    const topClients = await prisma.client.findMany({
      where: { userId },
      include: {
        invoices: {
          include: { payments: true },
        },
      },
      take: 5,
    })

    const topClientsWithRevenue = topClients
      .map((client) => ({
        name: client.name,
        revenue: client.invoices.reduce(
          (sum, inv) =>
            sum + inv.payments.reduce((s, p) => s + Number(p.amount), 0),
          0
        ),
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)

    const [
      totalClients,
      activeProjects,
      pendingInvoices,
      overdueInvoices,
      totalRevenue,
    ] = await Promise.all([
      prisma.client.count({ where: { userId, status: 'ACTIVE' } }),
      prisma.project.count({ where: { userId, status: 'IN_PROGRESS' } }),
      prisma.invoice.count({
        where: { userId, status: { in: ['SENT', 'VIEWED', 'PARTIAL'] } },
      }),
      prisma.invoice.count({ where: { userId, status: 'OVERDUE' } }),
      prisma.payment.aggregate({
        where: { invoice: { userId } },
        _sum: { amount: true },
      }),
    ])

    return NextResponse.json({
      monthlyRevenue,
      invoicesByStatus: invoicesByStatus.map((i) => ({
        status: i.status,
        count: i._count,
      })),
      projectsByStatus: projectsByStatus.map((p) => ({
        status: p.status,
        count: p._count,
      })),
      clientsByPlatform: clientsByPlatform.map((c) => ({
        platform: c.platform,
        count: c._count,
      })),
      topClients: topClientsWithRevenue,
      summary: {
        totalClients,
        activeProjects,
        pendingInvoices,
        overdueInvoices,
        totalRevenue: Number(totalRevenue._sum.amount || 0),
      },
    })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }
}