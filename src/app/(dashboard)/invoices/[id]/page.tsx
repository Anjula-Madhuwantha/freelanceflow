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
  PARTIAL: 'bg-yellow-100 text-yellow-700',
  PAID: 'bg-green-100 text-green-700',
  OVERDUE: 'bg-red-100 text-red-700',
  CANCELLED: 'bg-gray-100 text-gray-500',
}

export default function InvoiceDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [invoice, setInvoice] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [downloadingPDF, setDownloadingPDF] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)

  useEffect(() => {
    fetchInvoice()
  }, [params.id])

  const fetchInvoice = async () => {
    try {
      const { data } = await axios.get(`/api/invoices/${params.id}`)
      setInvoice(data)
    } finally {
      setLoading(false)
    }
  }

  const downloadPDF = async () => {
    setDownloadingPDF(true)
    try {
      const response = await axios.get(`/api/invoices/${params.id}/pdf`, {
        responseType: 'blob',
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `${invoice.invoiceNumber}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      toast.success('PDF downloaded!')
    } catch {
      toast.error('Failed to download PDF')
    } finally {
      setDownloadingPDF(false)
    }
  }

  const sendInvoice = async () => {
    try {
      await axios.post(`/api/invoices/${params.id}/send`)
      setInvoice((prev: any) => ({ ...prev, status: 'SENT' }))
      toast.success('Invoice sent to client!')
    } catch {
      toast.error('Failed to send invoice')
    }
  }

  const totalPaid = invoice?.payments?.reduce(
    (sum: number, p: any) => sum + Number(p.amount), 0
  ) || 0
  const remaining = invoice ? Number(invoice.total) - totalPaid : 0

  if (loading) return (
    <div className="space-y-4 animate-pulse max-w-4xl mx-auto">
      {Array(4).fill(0).map((_, i) => <div key={i} className="h-24 bg-gray-100 rounded-xl" />)}
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Toaster position="bottom-right" />

      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <Link href="/invoices" className="text-gray-400 hover:text-gray-600 text-sm">← Invoices</Link>
          <h2 className="text-2xl font-bold text-gray-900 mt-1">{invoice.invoiceNumber}</h2>
          <div className="flex items-center gap-3 mt-2">
            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[invoice.status]}`}>
              {invoice.status}
            </span>
            <span className="text-sm text-gray-500">👤 {invoice.client?.name}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={downloadPDF}
            disabled={downloadingPDF}
            className="flex items-center gap-2 text-sm bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            {downloadingPDF ? '⏳ Generating...' : '📄 Download PDF'}
          </button>
          {invoice.status === 'DRAFT' && (
            <button
              onClick={sendInvoice}
              className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              📧 Send Invoice
            </button>
          )}
          {['SENT', 'VIEWED', 'PARTIAL', 'OVERDUE'].includes(invoice.status) && (
            <button
              onClick={() => setShowPaymentModal(true)}
              className="text-sm bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
            >
              💰 Record Payment
            </button>
          )}
          <Link
            href={`/invoices/${invoice.id}/edit`}
            className="text-sm border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50"
          >
            Edit
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Issue Date', value: formatDate(invoice.issueDate) },
          { label: 'Due Date', value: formatDate(invoice.dueDate) },
          { label: 'Total', value: formatCurrency(Number(invoice.total), invoice.currency) },
          { label: 'Remaining', value: formatCurrency(remaining, invoice.currency) },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs text-gray-500">{s.label}</p>
            <p className="text-lg font-bold text-gray-900 mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">

        <div className="flex justify-between mb-8">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide font-medium mb-2">Bill To</p>
            <p className="font-bold text-gray-900">{invoice.client?.name}</p>
            <p className="text-sm text-gray-600">{invoice.client?.email}</p>
            {invoice.client?.company && (
              <p className="text-sm text-gray-500">{invoice.client.company}</p>
            )}
          </div>
          <div className="text-right">
            <p className="text-3xl font-black text-indigo-600 mb-1">INVOICE</p>
            <p className="text-sm text-gray-500 font-mono">{invoice.invoiceNumber}</p>
          </div>
        </div>

        <table className="w-full text-sm mb-6">
          <thead>
            <tr className="bg-gray-50 rounded-lg">
              <th className="text-left px-4 py-3 text-gray-600 font-medium rounded-l-lg">Description</th>
              <th className="text-center px-4 py-3 text-gray-600 font-medium">Qty</th>
              <th className="text-right px-4 py-3 text-gray-600 font-medium">Unit Price</th>
              <th className="text-right px-4 py-3 text-gray-600 font-medium rounded-r-lg">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {invoice.items?.map((item: any) => (
              <tr key={item.id}>
                <td className="px-4 py-3 text-gray-800">{item.description}</td>
                <td className="px-4 py-3 text-center text-gray-600">{Number(item.quantity)}</td>
                <td className="px-4 py-3 text-right text-gray-600">
                  {formatCurrency(Number(item.unitPrice), invoice.currency)}
                </td>
                <td className="px-4 py-3 text-right font-semibold">
                  {formatCurrency(Number(item.amount), invoice.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end">
          <div className="w-64 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Subtotal</span>
              <span>{formatCurrency(Number(invoice.subtotal), invoice.currency)}</span>
            </div>
            {invoice.taxAmount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Tax ({Number(invoice.taxRate)}%)</span>
                <span>{formatCurrency(Number(invoice.taxAmount), invoice.currency)}</span>
              </div>
            )}
            {invoice.discount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Discount</span>
                <span className="text-red-500">-{formatCurrency(Number(invoice.discount), invoice.currency)}</span>
              </div>
            )}
            <div className="flex justify-between items-center bg-indigo-600 text-white px-4 py-3 rounded-xl font-bold">
              <span>Total</span>
              <span className="text-lg">{formatCurrency(Number(invoice.total), invoice.currency)}</span>
            </div>
          </div>
        </div>

        {(invoice.notes || invoice.terms) && (
          <div className="mt-8 pt-6 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {invoice.notes && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Notes</p>
                <p className="text-sm text-gray-600">{invoice.notes}</p>
              </div>
            )}
            {invoice.terms && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Terms</p>
                <p className="text-sm text-gray-600">{invoice.terms}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {invoice.payments && invoice.payments.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Payment History</h3>
          <div className="space-y-3">
            {invoice.payments.map((payment: any) => (
              <div key={payment.id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-100">
                <div>
                  <p className="text-sm font-medium text-gray-900">{payment.method.replace('_', ' ')}</p>
                  <p className="text-xs text-gray-500">{formatDate(payment.paidAt)}</p>
                  {payment.reference && (
                    <p className="text-xs text-gray-400">Ref: {payment.reference}</p>
                  )}
                </div>
                <p className="font-bold text-green-600">
                  +{formatCurrency(Number(payment.amount), invoice.currency)}
                </p>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-4 pt-3 border-t border-gray-100">
            <span className="text-sm text-gray-600">Total Paid</span>
            <span className="font-bold text-green-600">{formatCurrency(totalPaid, invoice.currency)}</span>
          </div>
          {remaining > 0 && (
            <div className="flex justify-between mt-2">
              <span className="text-sm text-gray-600">Remaining</span>
              <span className="font-bold text-red-500">{formatCurrency(remaining, invoice.currency)}</span>
            </div>
          )}
        </div>
      )}

      {showPaymentModal && (
        <PaymentModal
          invoice={invoice}
          remaining={remaining}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={(payment) => {
            setInvoice((prev: any) => ({
              ...prev,
              payments: [...(prev.payments || []), payment],
              status: Number(payment.amount) >= remaining ? 'PAID' : 'PARTIAL',
            }))
            setShowPaymentModal(false)
            toast.success('Payment recorded!')
          }}
        />
      )}
    </div>
  )
}

function PaymentModal({
  invoice,
  remaining,
  onClose,
  onSuccess,
}: {
  invoice: any
  remaining: number
  onClose: () => void
  onSuccess: (payment: any) => void
}) {
  const [form, setForm] = useState({
    amount: remaining.toString(),
    method: 'BANK_TRANSFER',
    reference: '',
    notes: '',
    paidAt: new Date().toISOString().split('T')[0],
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await axios.post('/api/payments', {
        invoiceId: invoice.id,
        amount: parseFloat(form.amount),
        method: form.method,
        reference: form.reference || undefined,
        notes: form.notes || undefined,
        paidAt: form.paidAt,
      })
      onSuccess(data)
    } catch {
      toast.error('Failed to record payment')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex justify-between items-center mb-5">
          <h3 className="text-lg font-bold text-gray-900">Record Payment</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">×</button>
        </div>

        <div className="bg-green-50 rounded-lg p-3 mb-5">
          <p className="text-sm text-green-700">
            Invoice: <strong>{invoice.invoiceNumber}</strong>
          </p>
          <p className="text-sm text-green-700">
            Remaining: <strong>{formatCurrency(remaining, invoice.currency)}</strong>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount *</label>
            <input
              type="number"
              step="0.01"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method *</label>
            <select
              value={form.method}
              onChange={(e) => setForm({ ...form, method: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="BANK_TRANSFER">Bank Transfer</option>
              <option value="PAYPAL">PayPal</option>
              <option value="STRIPE">Stripe</option>
              <option value="CRYPTO">Crypto</option>
              <option value="CASH">Cash</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date Paid</label>
            <input
              type="date"
              value={form.paidAt}
              onChange={(e) => setForm({ ...form, paidAt: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reference / Transaction ID</label>
            <input
              value={form.reference}
              onChange={(e) => setForm({ ...form, reference: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Optional"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-green-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50"
            >
              {loading ? 'Recording...' : 'Record Payment'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}