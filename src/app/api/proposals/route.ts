import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const proposalSchema = z.object({
  title: z.string().min(1),
  clientId: z.string().min(1),
  content: z.string().min(1),
  totalAmount: z.number().optional(),
  currency: z.string().default('USD'),
  validUntil: z.string().optional(),
  notes: z.string().optional(),
})

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const proposals = await prisma.proposal.findMany({
      where: { userId: session.user.id },
      include: {
        client: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(proposals)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch proposals' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const validated = proposalSchema.parse(body)

    const proposal = await prisma.proposal.create({
      data: {
        ...validated,
        userId: session.user.id,
        validUntil: validated.validUntil ? new Date(validated.validUntil) : undefined,
      },
      include: { client: true },
    })

    return NextResponse.json(proposal, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to create proposal' }, { status: 500 })
  }
}