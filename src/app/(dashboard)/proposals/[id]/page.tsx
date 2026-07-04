'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import axios from 'axios'
import Link from 'next/link'
import toast, { Toaster } from 'react-hot-toast'
import { formatDate, formatCurrency } from '@/lib/utils'

const statusColors: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-700',
  SENT: 'bg-blue-100 text-blue-700',
  VIEWED: 'bg-purple-100 text-purple-700',
  ACCEPTED: 'bg-green-100 text-green-700',
  REJECTED: 'bg-red-100 text-red-700',
  EXPIRED: 'bg-orange-100 text-orange-700',
}

export default function ProposalDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [proposal, setProposal] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    axios.get(`/api/proposals/${params.id}`).then(({ data }) => {
      setProposal(data)
      setLoading(false)
    })
  }, [params.id])

  const updateStatus = async (status: string) => {
    setUpdating(true)
    try {
      const { data } = await axios.put(`/api/proposals/${params.id}`, { status })
      setProposal(data)
      toast.success(`Proposal marked as ${status}`)
    } catch {
      toast.error('Failed to update status')
    } finally {
      setUpdating(false)
    }
  }

  const sendProposal = async () => {
    setUpdating(true)
    try {
      await axios.post(`/api/proposals/${params.id}/send`)
      setProposal((prev: any) => ({ ...prev, status: 'SENT', sentAt: new Date() }))
      toast.success('Proposal sent via email!')
    } catch {
      toast.error('Failed to send proposal')
    } finally {
      setUpdating(false)
    }
  }

  const convertToInvoice = () => {
    router.push(`/invoices/new?proposalId=${proposal.id}&clientId=${proposal.clientId}`)
  }

  if (loading) {
    return <div className="animate-pulse space-y-4">
      {Array(4).fill(0).map((_, i) => (
        <div key={i} className="h-24 bg-gray-100 rounded-xl" />
      ))}
    </div>
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Toaster position="bottom-right" />

      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <Link href="/proposals" className="text-gray-400 hover:text-gray-600 text-sm">← Proposals</Link>
          <h2 className="text-2xl font-bold text-gray-900 mt-1">{proposal.title}</h2>
          <div className="flex items-center gap-3 mt-2">
            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[proposal.status]}`}>
              {proposal.status}
            </span>
            <span className="text-sm text-gray-500">👤 {proposal.client?.name}</span>
            {proposal.totalAmount && (
              <span className="text-sm font-semibold text-green-600">
                {formatCurrency(Number(proposal.totalAmount), proposal.currency)}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {proposal.status === 'DRAFT' && (
            <button
              onClick={sendProposal}
              disabled={updating}
              className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              📧 Send to Client
            </button>
          )}
          {proposal.status === 'SENT' && (
            <>
              <button
                onClick={() => updateStatus('ACCEPTED')}
                disabled={updating}
                className="text-sm bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                ✓ Mark Accepted
              </button>
              <button
                onClick={() => updateStatus('REJECTED')}
                disabled={updating}
                className="text-sm bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
              >
                ✗ Mark Rejected
              </button>
            </>
          )}
          {proposal.status === 'ACCEPTED' && (
            <button
              onClick={convertToInvoice}
              className="text-sm bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
            >
              → Convert to Invoice
            </button>
          )}
          <Link
            href={`/proposals/${proposal.id}/edit`}
            className="text-sm border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50"
          >
            Edit
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Created', value: formatDate(proposal.createdAt) },
          { label: 'Valid Until', value: proposal.validUntil ? formatDate(proposal.validUntil) : '—' },
          { label: 'Sent At', value: proposal.sentAt ? formatDate(proposal.sentAt) : '—' },
          { label: 'Responded At', value: proposal.acceptedAt ? formatDate(proposal.acceptedAt) : proposal.rejectedAt ? formatDate(proposal.rejectedAt) : '—' },
        ].map((info) => (
          <div key={info.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs text-gray-500">{info.label}</p>
            <p className="text-sm font-semibold text-gray-900 mt-1">{info.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div
          className="prose prose-sm max-w-none text-gray-700"
          dangerouslySetInnerHTML={{ __html: proposal.content }}
        />
      </div>

      {proposal.notes && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
          <h4 className="text-sm font-semibold text-amber-800 mb-2">Internal Notes</h4>
          <p className="text-sm text-amber-700">{proposal.notes}</p>
        </div>
      )}
    </div>
  )
}