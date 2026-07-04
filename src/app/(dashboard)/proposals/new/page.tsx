'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import toast, { Toaster } from 'react-hot-toast'

const RichTextEditor = dynamic(() => import('@/components/proposals/RichTextEditor'), {
  ssr: false,
  loading: () => (
    <div className="border border-gray-300 rounded-xl h-64 bg-gray-50 animate-pulse" />
  ),
})

const TEMPLATES = [
  {
    name: 'Web Development',
    content: `<h2>Project Overview</h2>
<p>Thank you for considering my services. I'm excited about the opportunity to work with you on this project.</p>

<h2>Scope of Work</h2>
<ul>
<li>Custom website design and development</li>
<li>Responsive design for all devices</li>
<li>SEO optimization</li>
<li>Performance optimization</li>
</ul>

<h2>Timeline</h2>
<p>Estimated delivery: <strong>2-3 weeks</strong></p>

<h2>What You'll Get</h2>
<ul>
<li>Complete source code</li>
<li>30 days of post-launch support</li>
<li>Documentation</li>
</ul>

<h2>Why Choose Me?</h2>
<p>With 5+ years of experience, I deliver high-quality work on time. Check my portfolio for examples of previous projects.</p>`,
  },
  {
    name: 'Logo Design',
    content: `<h2>Logo Design Proposal</h2>
<p>I'll create a unique, professional logo that represents your brand identity.</p>

<h2>Deliverables</h2>
<ul>
<li>3 initial concepts</li>
<li>Unlimited revisions</li>
<li>Final files: PNG, SVG, PDF</li>
<li>Brand guidelines (basic)</li>
</ul>

<h2>Process</h2>
<ol>
<li>Discovery call to understand your vision</li>
<li>Concept creation (3-5 days)</li>
<li>Revisions based on feedback</li>
<li>Final delivery</li>
</ol>`,
  },
  {
    name: 'SEO Service',
    content: `<h2>SEO Optimization Proposal</h2>
<p>I'll help improve your website's search engine rankings and drive organic traffic.</p>

<h2>Services Included</h2>
<ul>
<li>Technical SEO audit</li>
<li>Keyword research & strategy</li>
<li>On-page optimization</li>
<li>Content optimization</li>
<li>Monthly reporting</li>
</ul>

<h2>Expected Results</h2>
<p>Within 3-6 months, you can expect improved rankings for target keywords and increased organic traffic.</p>`,
  },
]

export default function NewProposalPage() {
  const router = useRouter()
  const [clients, setClients] = useState<any[]>([])
  const [content, setContent] = useState(TEMPLATES[0].content)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showTemplates, setShowTemplates] = useState(false)

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    defaultValues: {
      title: '',
      clientId: '',
      totalAmount: '',
      currency: 'USD',
      validUntil: '',
      notes: '',
    },
  })

  useEffect(() => {
    axios.get('/api/clients').then(({ data }) => setClients(data))
  }, [])

  const onSubmit = async (data: any) => {
    setIsSubmitting(true)
    try {
      const payload = {
        ...data,
        content,
        totalAmount: data.totalAmount ? parseFloat(data.totalAmount) : undefined,
      }
      const { data: proposal } = await axios.post('/api/proposals', payload)
      toast.success('Proposal created!')
      router.push(`/proposals/${proposal.id}`)
    } catch (err) {
      toast.error('Failed to create proposal')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Toaster position="bottom-right" />

      <div className="flex items-center gap-4">
        <Link href="/proposals" className="text-gray-400 hover:text-gray-600">← Back</Link>
        <h2 className="text-2xl font-bold text-gray-900">New Proposal</h2>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
          <h3 className="font-semibold text-gray-900">Proposal Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
              <input
                {...register('title', { required: 'Title is required' })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g. Website Redesign Proposal"
              />
              {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message as string}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Client *</label>
              <select
                {...register('clientId', { required: 'Client is required' })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select client</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.platform})</option>
                ))}
              </select>
              {errors.clientId && <p className="text-red-500 text-xs mt-1">{errors.clientId.message as string}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Valid Until</label>
              <input
                {...register('validUntil')}
                type="date"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Total Amount</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                <input
                  {...register('totalAmount')}
                  type="number"
                  step="0.01"
                  min="0"
                  className="w-full border border-gray-300 rounded-lg pl-7 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="0.00"
                />
              </div>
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

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Proposal Content</h3>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowTemplates(!showTemplates)}
                className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                📄 Use Template
              </button>
              {showTemplates && (
                <div className="absolute right-0 top-8 w-56 bg-white border border-gray-200 rounded-xl shadow-lg z-10 py-2">
                  {TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.name}
                      type="button"
                      onClick={() => {
                        setContent(tpl.content)
                        setShowTemplates(false)
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 text-gray-700"
                    >
                      {tpl.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <RichTextEditor
            value={content}
            onChange={setContent}
            placeholder="Write your proposal content here..."
          />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Internal Notes (not shown to client)</label>
          <textarea
            {...register('notes')}
            rows={3}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Private notes about this proposal..."
          />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            {isSubmitting ? 'Creating...' : 'Create Proposal'}
          </button>
          <Link
            href="/proposals"
            className="border border-gray-300 text-gray-700 px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}