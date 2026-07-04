'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import axios from 'axios'
import Link from 'next/link'
import KanbanBoard from '@/components/projects/KanbanBoard'
import { formatDate, formatCurrency } from '@/lib/utils'
import { Toaster } from 'react-hot-toast'

const statusColors: Record<string, string> = {
  NOT_STARTED: 'bg-gray-100 text-gray-700',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  ON_HOLD: 'bg-yellow-100 text-yellow-700',
  COMPLETED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
}

const priorityColors: Record<string, string> = {
  LOW: 'bg-gray-100 text-gray-600',
  MEDIUM: 'bg-blue-100 text-blue-600',
  HIGH: 'bg-orange-100 text-orange-600',
  URGENT: 'bg-red-100 text-red-600',
}

export default function ProjectDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [project, setProject] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProject()
  }, [params.id])

  const fetchProject = async () => {
    try {
      const { data } = await axios.get(`/api/projects/${params.id}`)
      setProject(data)
    } catch {
      router.push('/projects')
    } finally {
      setLoading(false)
    }
  }

  const handleTasksChange = (tasks: any[]) => {
    setProject((prev: any) => ({ ...prev, tasks }))
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-64" />
        <div className="h-48 bg-gray-100 rounded-xl" />
        <div className="h-96 bg-gray-100 rounded-xl" />
      </div>
    )
  }

  if (!project) return null

  const completedTasks = project.tasks?.filter((t: any) => t.status === 'DONE').length || 0
  const totalTasks = project.tasks?.length || 0
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  return (
    <div className="space-y-6">
      <Toaster position="bottom-right" />

      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Link href="/projects" className="text-gray-400 hover:text-gray-600 text-sm">
              ← Projects
            </Link>
          </div>
          <h2 className="text-2xl font-bold text-gray-900">{project.title}</h2>
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[project.status]}`}>
              {project.status.replace('_', ' ')}
            </span>
            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${priorityColors[project.priority]}`}>
              {project.priority}
            </span>
            <span className="text-sm text-gray-500">👤 {project.client?.name}</span>
            {project.platform && (
              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                {project.platform}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/invoices/new?projectId=${project.id}&clientId=${project.clientId}`}
            className="text-sm bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
          >
            + Invoice
          </Link>
          <Link
            href={`/projects/${project.id}/edit`}
            className="text-sm border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50"
          >
            Edit Project
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: 'Budget',
            value: project.budget ? formatCurrency(Number(project.budget)) : '—',
          },
          {
            label: 'Start Date',
            value: project.startDate ? formatDate(project.startDate) : '—',
          },
          {
            label: 'Due Date',
            value: project.endDate ? formatDate(project.endDate) : '—',
          },
          {
            label: 'Tasks Done',
            value: `${completedTasks} / ${totalTasks}`,
          },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs text-gray-500 mb-1">{stat.label}</p>
            <p className="text-lg font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {totalTasks > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Overall Progress</span>
            <span className="text-sm font-bold text-indigo-600">{progress}%</span>
          </div>
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {project.description && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Description</h3>
          <p className="text-sm text-gray-600">{project.description}</p>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="font-semibold text-gray-900 mb-5">Task Board</h3>
        <KanbanBoard
          tasks={project.tasks || []}
          projectId={project.id}
          onTasksChange={handleTasksChange}
        />
      </div>

      {project.invoices && project.invoices.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Related Invoices</h3>
          <div className="space-y-2">
            {project.invoices.map((inv: any) => (
              <Link
                key={inv.id}
                href={`/invoices/${inv.id}`}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
              >
                <div>
                  <p className="text-sm font-medium">{inv.invoiceNumber}</p>
                  <p className="text-xs text-gray-500">Due {formatDate(inv.dueDate)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">{formatCurrency(Number(inv.total))}</p>
                  <span className="text-xs text-gray-500">{inv.status}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}