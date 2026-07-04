import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { sendProposalEmail } from '@/lib/email'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const proposal = await prisma.proposal.findFirst({
      where: { id: params.id, userId: session.user.id },
      include: {
        client: true,
        user: true,
      },
    })

    if (!proposal) {
      return NextResponse.json({ error: 'Proposal not found' }, { status: 404 })
    }

    await sendProposalEmail({
      to: proposal.client.email,
      clientName: proposal.client.name,
      proposalTitle: proposal.title,
      proposalId: proposal.id,
      totalAmount: proposal.totalAmount ? Number(proposal.totalAmount) : undefined,
      currency: proposal.currency,
      validUntil: proposal.validUntil?.toISOString(),
      fromName: proposal.user?.name || proposal.user?.email || 'Freelancer',
      fromEmail: proposal.user?.email || '',
    })

    await prisma.proposal.update({
      where: { id: params.id },
      data: { status: 'SENT', sentAt: new Date() },
    })

    return NextResponse.json({ message: 'Proposal sent successfully' })
  } catch (error) {
    console.error('Send proposal error:', error)
    return NextResponse.json({ error: 'Failed to send proposal' }, { status: 500 })
  }
}