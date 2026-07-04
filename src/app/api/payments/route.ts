import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const paymentSchema = z.object({
  invoiceId: z.string().min(1),
  amount: z.number().positive(),
  method: z.enum(['BANK_TRANSFER', 'PAYPAL', 'STRIPE', 'CRYPTO', 'CASH', 'OTHER']),
  reference: z.string().optional(),
  notes: z.string().optional(),
  paidAt: z.string().optional(),
})

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payments = await prisma.payment.findMany({
      where: {
        invoice: { userId: session.user.id },
      },
      include: {
        invoice: {
          include: { client: { select: { name: true } } },
        },
      },
      orderBy: { paidAt: 'desc' },
    })

    return NextResponse.json(payments)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch payments' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const validated = paymentSchema.parse(body)

    const invoice = await prisma.invoice.findFirst({
      where: { id: validated.invoiceId, userId: session.user.id },
      include: { payments: true },
    })

    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 })
    }

    const payment = await prisma.payment.create({
      data: {
        ...validated,
        paidAt: validated.paidAt ? new Date(validated.paidAt) : new Date(),
      },
    })

    // Update invoice status
    const totalPaid = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0) + validated.amount
    const invoiceTotal = Number(invoice.total)
    
    let newStatus: 'PAID' | 'PARTIAL' = 'PARTIAL'
    if (totalPaid >= invoiceTotal) {
      newStatus = 'PAID'
    }

    await prisma.invoice.update({
      where: { id: validated.invoiceId },
      data: {
        status: newStatus,
        paidAt: newStatus === 'PAID' ? new Date() : undefined,
      },
    })

    return NextResponse.json(payment, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to create payment' }, { status: 500 })
  }
}