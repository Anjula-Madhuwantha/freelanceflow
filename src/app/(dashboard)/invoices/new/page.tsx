'use client'

import { useState, useEffect } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import Link from 'next/link'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import { formatCurrency } from '@/lib/utils'

interface InvoiceForm {
  title: string
  clientId: string
  projectId?: string
  dueDate: string
  currency: string
  taxRate?: number
  discount?: number
  notes?: string
  terms?: string
  items: {
    description: string
    quantity: number
    unitPrice: number
    amount: number
  }[]
}

export default function NewInvoicePage() {
  const router = useRouter()
  const [clients, setClients] = useState<any[]>([])
  const [projects, setProjects] = useState<any[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { register, handleSubmit, watch, setValue, control, formState: { errors } } = useForm<InvoiceForm>({
    defaultValues: {
      currency: 'USD',
      items: [{ description: '', quantity: 1, unitPrice: 0, amount: 0 }],
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'items' })
  const watchItems = watch('items')
  const watchTaxRate = watch('taxRate')
  const watchDiscount = watch('discount')

  useEffect(() => {
    axios.get('/api/clients').then(({ data }) => setClients(data))
  }, [])

  const watchClientId = watch('clientId')
  useEffect(() => {
    if (watchClientId) {
      axios.get(`/api/projects?clientId=${watchClientId}`).then(({ data }) => setProjects(data))
    }
  }, [watchClientId])

  // Auto-calculate amount for each item
  useEffect(() => {
    watchItems?.forEach((item, index) => {
      const amount = (item.quantity || 0) * (item.unitPrice || 0)
      if (amount !== item.amount) {
        setValue(`items.${index}.amount`, amount)
      }
    })
  }, [watchItems, setValue])

  const subtotal = watchItems?.reduce((sum, item) => sum + (item.amount || 0), 0) || 0
  const taxAmount = watchTaxRate ? (subtotal * watchTaxRate) / 100 : 0
  const discount = watchDiscount || 0
  const total = subtotal + taxAmount - discount

  const onSubmit = async (data: InvoiceForm) => {
    setIsSubmitting(true)
    try {
      const { data: invoice } = await axios.post('/api/invoices', data)
      router.push(`/invoices/${invoice.id}`)
    } catch (error) {
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/invoices" className="text-gray-500 hover:text-gray-700">← Back</Link>
        <h2 className="text-2xl font-bold text-gray-900">New Invoice</h2>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
          <h3 className="font-semibold text-gray-900">Invoice Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
              <input
                {...register('title', { required: true })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Web Development Services"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Client *</label>
              <select
                {...register('clientId', { required: true })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select client</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Project (optional)</label>
              <select
                {...register('projectId')}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Date *</label>
              <input
                {...register('dueDate', { required: true })}
                type="date"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
              <select
                {...register('currency')}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="RUB">RUB</option>
              </select>
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
          <h3 className="font-semibold text-gray-900">Line Items</h3>
          <div className="space-y-3">
            {fields.map((field, index) => (
              <div key={field.id} className="grid grid-cols-12 gap-2 items-start">
                <div className="col-span-5">
                  {index === 0 && <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>}
                  <input
                    {...register(`items.${index}.description`, { required: true })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Service description"
                  />
                </div>
                <div className="col-span-2">
                  {index === 0 && <label className="block text-xs font-medium text-gray-600 mb-1">Qty</label>}
                  <input
                    {...register(`items.${index}.quantity`, { required: true, valueAsNumber: true })}
                    type="number"
                    min="0"
                    step="0.01"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="col-span-2">
                  {index === 0 && <label className="block text-xs font-medium text-gray-600 mb-1">Price</label>}
                  <input
                    {...register(`items.${index}.unitPrice`, { required: true, valueAsNumber: true })}
                    type="number"
                    min="0"
                    step="0.01"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="col-span-2">
                  {index === 0 && <label className="block text-xs font-medium text-gray-600 mb-1">Amount</label>}
                  <div className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-50 text-gray-700">
                    {formatCurrency(watchItems?.[index]?.amount || 0)}
                  </div>
                </div>
                <div className="col-span-1 flex items-end pb-0.5">
                  {index === 0 && <div className="h-5 mb-1" />}
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    disabled={fields.length === 1}
                    className="p-2 text-red-400 hover:text-red-600 disabled:opacity-30"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => append({ description: '', quantity: 1, unitPrice: 0, amount: 0 })}
            className="flex items-center gap-2 text-indigo-600 text-sm hover:text-indigo-700"
          >
            <PlusIcon className="w-4 h-4" />
            Add Line Item
          </button>

          {/* Totals */}
          <div className="border-t border-gray-200 pt-4 space-y-2 max-w-xs ml-auto">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-medium">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Tax (%)</span>
                <input
                  {...register('taxRate', { valueAsNumber: true })}
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  className="w-16 border border-gray-300 rounded px-2 py-1 text-sm"
                />
              </div>
              <span className="text-sm font-medium">{formatCurrency(taxAmount)}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Discount</span>
                <input
                  {...register('discount', { valueAsNumber: true })}
                  type="number"
                  min="0"
                  step="0.01"
                  className="w-20 border border-gray-300 rounded px-2 py-1 text-sm"
                />
              </div>
              <span className="text-sm font-medium text-red-600">-{formatCurrency(discount)}</span>
            </div>
            <div className="flex justify-between text-base font-bold border-t border-gray-200 pt-2">
              <span>Total</span>
              <span className="text-indigo-600">{formatCurrency(total)}</span>
            </div>
          </div>
        </div>

        {/* Notes & Terms */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea
                {...register('notes')}
                rows={3}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Thank you for your business!"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Terms & Conditions</label>
              <textarea
                {...register('terms')}
                rows={3}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Payment due within 30 days..."
              />
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            {isSubmitting ? 'Creating...' : 'Create Invoice'}
          </button>
          <Link href="/invoices" className="border border-gray-300 text-gray-700 px-6 py-2 rounded-lg text-sm font-medium hover:bg-gray-50">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}