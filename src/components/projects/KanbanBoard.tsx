'use client'

import { useState } from 'react'
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from '@hello-pangea/dnd'
import axios from 'axios'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import toast from 'react-hot-toast'

interface Task {
  id: string
  title: string
  description?: string | null
  status: 'TODO' | 'IN_PROGRESS' | 'DONE'
  dueDate?: string | null
}

interface Column {
  id: 'TODO' | 'IN_PROGRESS' | 'DONE'
  title: string
  color: string
  bgColor: string
}

const COLUMNS: Column[] = [
  { id: 'TODO', title: 'To Do', color: 'border-gray-300', bgColor: 'bg-gray-50' },
  { id: 'IN_PROGRESS', title: 'In Progress', color: 'border-blue-300', bgColor: 'bg-blue-50' },
  { id: 'DONE', title: 'Done', color: 'border-green-300', bgColor: 'bg-green-50' },
]

interface Props {
  tasks: Task[]
  projectId: string
  onTasksChange: (tasks: Task[]) => void
}

export default function KanbanBoard({ tasks, projectId, onTasksChange }: Props) {
  const [newTaskTitle, setNewTaskTitle] = useState<Record<string, string>>({})
  const [addingTo, setAddingTo] = useState<string | null>(null)

  const getColumnTasks = (status: string) =>
    tasks.filter((t) => t.status === status)

  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result
    if (!destination) return
    if (destination.droppableId === source.droppableId && destination.index === source.index) return

    const newStatus = destination.droppableId as Task['status']

    const updatedTasks = tasks.map((t) =>
      t.id === draggableId ? { ...t, status: newStatus } : t
    )
    onTasksChange(updatedTasks)

    try {
      await axios.put(`/api/tasks/${draggableId}`, { status: newStatus })
      toast.success('Task updated')
    } catch {
      onTasksChange(tasks) 
      toast.error('Failed to update task')
    }
  }

  const addTask = async (status: string) => {
    const title = newTaskTitle[status]?.trim()
    if (!title) return

    try {
      const { data } = await axios.post('/api/tasks', {
        title,
        projectId,
        status,
      })
      onTasksChange([...tasks, data])
      setNewTaskTitle((prev) => ({ ...prev, [status]: '' }))
      setAddingTo(null)
      toast.success('Task added')
    } catch {
      toast.error('Failed to add task')
    }
  }

  const deleteTask = async (taskId: string) => {
    try {
      await axios.delete(`/api/tasks/${taskId}`)
      onTasksChange(tasks.filter((t) => t.id !== taskId))
      toast.success('Task deleted')
    } catch {
      toast.error('Failed to delete task')
    }
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {COLUMNS.map((col) => (
          <div key={col.id} className={`rounded-xl border-2 ${col.color} ${col.bgColor} p-4 min-h-[400px]`}>

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-700 text-sm">{col.title}</h3>
                <span className="bg-white text-gray-500 text-xs px-2 py-0.5 rounded-full font-medium border">
                  {getColumnTasks(col.id).length}
                </span>
              </div>
              <button
                onClick={() => setAddingTo(col.id)}
                className="p-1 hover:bg-white rounded-lg transition-colors"
              >
                <PlusIcon className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            {addingTo === col.id && (
              <div className="mb-3 bg-white rounded-lg border border-gray-200 p-3 shadow-sm">
                <input
                  autoFocus
                  value={newTaskTitle[col.id] || ''}
                  onChange={(e) =>
                    setNewTaskTitle((prev) => ({ ...prev, [col.id]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') addTask(col.id)
                    if (e.key === 'Escape') setAddingTo(null)
                  }}
                  placeholder="Task title..."
                  className="w-full text-sm focus:outline-none text-gray-700"
                />
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => addTask(col.id)}
                    className="text-xs bg-indigo-600 text-white px-3 py-1 rounded-lg hover:bg-indigo-700"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => setAddingTo(null)}
                    className="text-xs text-gray-500 hover:text-gray-700"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <Droppable droppableId={col.id}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`space-y-2 min-h-[200px] rounded-lg transition-colors ${
                    snapshot.isDraggingOver ? 'bg-white/50' : ''
                  }`}
                >
                  {getColumnTasks(col.id).map((task, index) => (
                    <Draggable key={task.id} draggableId={task.id} index={index}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className={`bg-white rounded-lg border border-gray-200 p-3 shadow-sm group cursor-grab active:cursor-grabbing ${
                            snapshot.isDragging ? 'shadow-lg rotate-1 opacity-90' : 'hover:shadow-md'
                          } transition-all`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-800 break-words">
                                {task.title}
                              </p>
                              {task.description && (
                                <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                                  {task.description}
                                </p>
                              )}
                              {task.dueDate && (
                                <p className="text-xs text-gray-400 mt-1.5">
                                  📅 {new Date(task.dueDate).toLocaleDateString()}
                                </p>
                              )}
                            </div>
                            <button
                              onClick={() => deleteTask(task.id)}
                              className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all flex-shrink-0"
                            >
                              <TrashIcon className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  )
}