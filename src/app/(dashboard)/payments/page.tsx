'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import { formatDate, formatCurrency } from '@/lib/utils'
import Link from 'next/link'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from 'recharts'

const methodIcons: Record<string, string> = {
  BANK_TRANSFER: '🏦',
  PAYPAL: '🅿️',
  STRIPE: '💳',
  CRYPTO: '₿',
  CASH: '💵',
  OTHER: '💰',
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [methodFilter, setMethodFilter] = useState('')

  useEffect(() => {
    axios.get('/api/payments').then(({ data }) => {
      setPayments(data)
      setLoading(false)
    })
  }, [])

  const filtered = methodFilter
    ? payments.filter((p) => p.method === methodFilter)
    : payments

  const totalRevenue = filtered.reduce((sum, p) => sum + Number(p.amount), 0)

  const monthlyData = payments.reduce((acc: Record<string, number>, p) => {
    const month = new Date(p.paidAt).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
    acc[month] = (acc[month] || 0) + Number(p.amount)
    return acc
  }, {})

  const chartData = Object.entries(monthlyData).map(([month, amount]) => ({
    month,
    amount,
  })).slice(-6)

  const methodTotals = payments.reduce((acc: Record<string, number>, p) => {
    acc[p.method] = (acc[p.method] || 0) + Number(p.amount)
    return acc
  }, {})

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Payments</h2>
        <p className="text-gray-500 text-sm mt-1">Track all received payments</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5 col-span-2 lg:col-span-1">
          <p className="text-xs text-gray-500 mb-1">Total Received</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totalRevenue)}</p>
          <p className="text-xs text-gray-400 mt-1">{filtered.length} payments</p>
        </div>
        {Object.entries(methodTotals).slice(0, 3).map(([method, amount]) => (
          <div key={method} className="bg-white rounded-xl border border-gray-200 p-5">
            <p className="text-xs text-gray-500 mb-1">
              {methodIcons[method]} {method.replace('_', ' ')}
            </p>
            <p className="text-xl font-bold text-gray-900">{formatCurrency(amount as number)}</p>
          </div>
        ))}
      </div>

      {chartData.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Monthly Payments</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
              <Tooltip formatter={(v) => formatCurrency(v as number)} contentStyle={{ borderRadius: 8 }} />
              <Bar dataKey="amount" fill="#22c55e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 p-4 flex gap-2 flex-wrap">
        {['', 'BANK_TRANSFER', 'PAYPAL', 'STRIPE', 'CRYPTO', 'CASH', 'OTHER'].map((m) => (
          <button
            key={m}
            onClick={() => setMethodFilter(m)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              methodFilter === m
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {m === '' ? 'All' : `${methodIcons[m]} ${m.replace('_', ' ')}`}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {['Invoice', 'Client', 'Method', 'Reference', 'Date', 'Amount'].map((h) => (
                <th key={h} className="text-left px-5 py-3 text-gray-500 font-medium text-xs uppercase">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              Array(5).fill(0).map((_, i) => (
                <tr key={i}>
                  {Array(6).fill(0).map((_, j) => (
                    <td key={j} className="px-5 py-4">
                      <div className="h-4 bg-gray-100 rounded animate-pulse" />
                    </td>
                  ))}
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-12 text-gray-400">
                  No payments found
                </td>
              </tr>
            ) : (
              filtered.map((payment) => (
                <tr key={payment.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <Link
                      href={`/invoices/${payment.invoiceId}`}
                      className="text-indigo-600 hover:underline font-mono text-xs font-medium"
                    >
                      {payment.invoice?.invoiceNumber}
                    </Link>
                  </td>
                  <td className="px-5 py-4 text-gray-700">{payment.invoice?.client?.name}</td>
                  <td className="px-5 py-4">
                    <span className="flex items-center gap-1.5 text-gray-600">
                      {methodIcons[payment.method]}
                      <span>{payment.method.replace('_', ' ')}</span>
                    </span>
                  </td>
                  <td className="px-5 py-4 text-gray-500 font-mono text-xs">
                    {payment.reference || '—'}
                  </td>
                  <td className="px-5 py-4 text-gray-500">{formatDate(payment.paidAt)}</td>
                  <td className="px-5 py-4 font-bold text-green-600">
                    +{formatCurrency(Number(payment.amount))}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {filtered.length > 0 && (
          <div className="px-5 py-4 border-t border-gray-100 bg-gray-50 flex justify-between items-center">
            <span className="text-sm text-gray-500">{filtered.length} total payments</span>
            <span className="font-bold text-green-600 text-sm">
              Total: {formatCurrency(totalRevenue)}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}