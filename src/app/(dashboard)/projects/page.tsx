'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import axios from 'axios'
import { PlusIcon, FolderIcon } from '@heroicons/react/24/outline'
import { formatDate, formatCurrency } from '@/lib/utils'

const statusConfig: Record<string, { label: string; color: string }> = {
  NOT_STARTED: { label: 'Not Started', color: 'bg-gray-100 text-gray-700' },
  IN_PROGRESS: { label: 'In Progress', color: 'bg-blue-100 text-blue-700' },
  ON_HOLD: { label: 'On Hold', color: 'bg-yellow-100 text-yellow-700' },
  COMPLETED: { label: 'Completed', color: 'bg-green-100 text-green-700' },
  CANCELLED: { label: 'Cancelled', color: 'bg-red-100 text-red-700' },
}

const priorityConfig: Record<string, { label: string; color: string }> = {
  LOW: { label: 'Low', color: 'bg-gray-100 text-gray-600' },
  MEDIUM: { label: 'Medium', color: 'bg-blue-100 text-blue-600' },
  HIGH: { label: 'High', color: 'bg-orange-100 text-orange-600' },
  URGENT: { label: 'Urgent', color: 'bg-red-100 text-red-600' },
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [view, setView] = useState<'grid' | 'list'>('grid')

  useEffect(() => {
    fetchProjects()
  }, [statusFilter])

  const fetchProjects = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (statusFilter) params.set('status', statusFilter)
      const { data } = await axios.get(`/api/projects?${params}`)
      setProjects(data)
    } finally {
      setLoading(false)
    }
  }

  const deleteProject = async (id: string) => {
    if (!confirm('Delete this project?')) return
    await axios.delete(`/api/projects/${id}`)
    setProjects((prev) => prev.filter((p) => p.id !== id))
  }

  return (
    <div className="space-y-6">

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Projects</h2>
          <p className="text-gray-500 text-sm mt-1">{projects.length} total projects</p>
        </div>
        <Link
          href="/projects/new"
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700"
        >
          <PlusIcon className="w-4 h-4" />
          New Project
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex flex-wrap gap-3 items-center">
        <div className="flex gap-2">
          {['', 'NOT_STARTED', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED'].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                statusFilter === s
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {s === '' ? 'All' : statusConfig[s]?.label}
            </button>
          ))}
        </div>

        <div className="ml-auto flex gap-2">
          <button
            onClick={() => setView('grid')}
            className={`p-2 rounded-lg ${view === 'grid' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-400 hover:bg-gray-100'}`}
          >
            ▦
          </button>
          <button
            onClick={() => setView('list')}
            className={`p-2 rounded-lg ${view === 'list' ? 'bg-indigo-100 text-indigo-600' : 'text-gray-400 hover:bg-gray-100'}`}
          >
            ☰
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-3" />
              <div className="h-3 bg-gray-100 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <FolderIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No projects found</p>
          <Link href="/projects/new" className="text-indigo-600 text-sm hover:underline mt-1 block">
            Create your first project
          </Link>
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <div
              key={project.id}
              className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex gap-2">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusConfig[project.status]?.color}`}>
                    {statusConfig[project.status]?.label}
                  </span>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${priorityConfig[project.priority]?.color}`}>
                    {priorityConfig[project.priority]?.label}
                  </span>
                </div>
                <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded">
                  {project.platform}
                </span>
              </div>

              <Link href={`/projects/${project.id}`}>
                <h3 className="font-semibold text-gray-900 hover:text-indigo-600 transition-colors mb-1">
                  {project.title}
                </h3>
              </Link>
              <p className="text-sm text-gray-500 mb-3">{project.client?.name}</p>

              {project.description && (
                <p className="text-xs text-gray-400 mb-3 line-clamp-2">{project.description}</p>
              )}

              <div className="flex items-center justify-between text-xs text-gray-500 border-t border-gray-100 pt-3">
                <div className="flex gap-3">
                  <span>📋 {project._count?.tasks} tasks</span>
                  {project.budget && (
                    <span>💰 {formatCurrency(Number(project.budget))}</span>
                  )}
                </div>
                {project.endDate && (
                  <span>Due {formatDate(project.endDate)}</span>
                )}
              </div>

              <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                <Link
                  href={`/projects/${project.id}`}
                  className="flex-1 text-center text-xs text-indigo-600 font-medium hover:underline"
                >
                  Open Board
                </Link>
                <Link
                  href={`/projects/${project.id}/edit`}
                  className="flex-1 text-center text-xs text-gray-500 font-medium hover:underline"
                >
                  Edit
                </Link>
                <button
                  onClick={() => deleteProject(project.id)}
                  className="flex-1 text-center text-xs text-red-400 font-medium hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (

<div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                {['Project', 'Client', 'Status', 'Priority', 'Tasks', 'Budget', 'Due Date', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-5 py-3 text-gray-600 font-medium text-xs uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {projects.map((project) => (
                <tr key={project.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium text-gray-900">
                    <Link href={`/projects/${project.id}`} className="hover:text-indigo-600">
                      {project.title}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-gray-500">{project.client?.name}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusConfig[project.status]?.color}`}>
                      {statusConfig[project.status]?.label}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityConfig[project.priority]?.color}`}>
                      {project.priority}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-gray-500">{project._count?.tasks}</td>
                  <td className="px-5 py-3 text-gray-500">
                    {project.budget ? formatCurrency(Number(project.budget)) : '—'}
                  </td>
                  <td className="px-5 py-3 text-gray-500">
                    {project.endDate ? formatDate(project.endDate) : '—'}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex gap-2">
                      <Link href={`/projects/${project.id}`} className="text-indigo-600 text-xs hover:underline">View</Link>
                      <button onClick={() => deleteProject(project.id)} className="text-red-500 text-xs hover:underline">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}