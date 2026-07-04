import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateInvoiceNumber } from '@/lib/utils'
import { z } from 'zod'

const invoiceItemSchema = z.object({
  description: z.string().min(1),
  quantity: z.number().positive(),
  unitPrice: z.number().positive(),
  amount: z.number().positive(),
})

const invoiceSchema = z.object({
  title: z.string().min(1),
  clientId: z.string().min(1),
  projectId: z.string().optional(),
  dueDate: z.string(),
  currency: z.string().default('USD'),
  taxRate: z.number().optional(),
  discount: z.number().optional(),
  notes: z.string().optional(),
  terms: z.string().optional(),
  items: z.array(invoiceItemSchema).min(1),
})

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') || undefined
    const clientId = searchParams.get('clientId') || undefined

    const invoices = await prisma.invoice.findMany({
      where: {
        userId: session.user.id,
        ...(status && { status: status as any }),
        ...(clientId && { clientId }),
      },
      include: {
        client: { select: { name: true, email: true } },
        items: true,
        payments: true,
        project: { select: { title: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(invoices)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch invoices' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const validated = invoiceSchema.parse(body)

    const subtotal = validated.items.reduce((sum, item) => sum + item.amount, 0)
    const taxAmount = validated.taxRate ? (subtotal * validated.taxRate) / 100 : 0
    const discount = validated.discount || 0
    const total = subtotal + taxAmount - discount

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber: generateInvoiceNumber(),
        title: validated.title,
        clientId: validated.clientId,
        projectId: validated.projectId,
        userId: session.user.id,
        dueDate: new Date(validated.dueDate),
        currency: validated.currency,
        subtotal,
        taxRate: validated.taxRate,
        taxAmount,
        discount,
        total,
        notes: validated.notes,
        terms: validated.terms,
        items: {
          create: validated.items,
        },
      },
      include: { items: true, client: true },
    })

    return NextResponse.json(invoice, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to create invoice' }, { status: 500 })
  }
}