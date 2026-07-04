'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import axios from 'axios'
import { PlusIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { formatDate } from '@/lib/utils'

const platformBadges: Record<string, string> = {
  FIVERR: 'bg-green-100 text-green-700',
  KWORK: 'bg-blue-100 text-blue-700',
  UPWORK: 'bg-emerald-100 text-emerald-700',
  FREELANCER: 'bg-orange-100 text-orange-700',
  OTHER: 'bg-gray-100 text-gray-700',
}

export default function ClientsPage() {
  const [clients, setClients] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [platform, setPlatform] = useState('')

  useEffect(() => {
    fetchClients()
  }, [search, platform])

  const fetchClients = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (platform) params.set('platform', platform)

      const { data } = await axios.get(`/api/clients?${params}`)
      setClients(data)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const deleteClient = async (id: string) => {
    if (!confirm('Are you sure you want to delete this client?')) return
    try {
      await axios.delete(`/api/clients/${id}`)
      setClients(clients.filter((c) => c.id !== id))
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Clients</h2>
          <p className="text-gray-500 text-sm mt-1">{clients.length} total clients</p>
        </div>
        <Link
          href="/clients/new"
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700"
        >
          <PlusIcon className="w-4 h-4" />
          Add Client
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex gap-4 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <MagnifyingGlassIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search clients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <select
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All Platforms</option>
          <option value="FIVERR">Fiverr</option>
          <option value="KWORK">Kwork</option>
          <option value="UPWORK">Upwork</option>
          <option value="FREELANCER">Freelancer</option>
          <option value="OTHER">Other</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-6 py-3 text-gray-600 font-medium">Client</th>
              <th className="text-left px-6 py-3 text-gray-600 font-medium">Platform</th>
              <th className="text-left px-6 py-3 text-gray-600 font-medium">Projects</th>
              <th className="text-left px-6 py-3 text-gray-600 font-medium">Invoices</th>
              <th className="text-left px-6 py-3 text-gray-600 font-medium">Added</th>
              <th className="text-left px-6 py-3 text-gray-600 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              Array(3).fill(0).map((_, i) => (
                <tr key={i}>
                  {Array(6).fill(0).map((_, j) => (
                    <td key={j} className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded animate-pulse" />
                    </td>
                  ))}
                </tr>
              ))
            ) : clients.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-12 text-gray-500">
                  No clients found.{' '}
                  <Link href="/clients/new" className="text-indigo-600 hover:underline">
                    Add your first client
                  </Link>
                </td>
              </tr>
            ) : (
              clients.map((client) => (
                <tr key={client.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{client.name}</p>
                      <p className="text-gray-500 text-xs">{client.email}</p>
                      {client.company && (
                        <p className="text-gray-400 text-xs">{client.company}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${platformBadges[client.platform]}`}>
                      {client.platform}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{client._count?.projects}</td>
                  <td className="px-6 py-4 text-gray-600">{client._count?.invoices}</td>
                  <td className="px-6 py-4 text-gray-500">{formatDate(client.createdAt)}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <Link
                        href={`/clients/${client.id}`}
                        className="text-indigo-600 hover:text-indigo-700 text-xs font-medium"
                      >
                        View
                      </Link>
                      <Link
                        href={`/clients/${client.id}/edit`}
                        className="text-gray-600 hover:text-gray-700 text-xs font-medium"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => deleteClient(client.id)}
                        className="text-red-500 hover:text-red-600 text-xs font-medium"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}